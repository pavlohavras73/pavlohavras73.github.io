"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import s from "./spray.module.css";

/**
 * A real little spray tool on the Web hero: pick a cap colour, a nozzle (skinny / regular / fat),
 * hold the mouse button to paint, let it fade or keep it, buff the wall, snap your tag.
 * Paint builds up where you linger and runs down as a drip with a trail. Optional "pssh" sound.
 * Settings are remembered per browser. On phones the finger sprays and a ghost writer tags when idle.
 */

const CAPS = [
  { id: "red", c: "#ff2b2b", name: "Signal red" },
  { id: "blaze", c: "#ff6a00", name: "Blaze" },
  { id: "gold", c: "#ffc400", name: "Gold" },
  { id: "pink", c: "#ff2e88", name: "Hot pink" },
  { id: "blue", c: "#1f6bff", name: "Electric blue" },
  { id: "ice", c: "#29e7ff", name: "Ice" },
  { id: "chrome", c: "#f2f2ee", name: "Chrome" },
];
const NOZZLES = [
  { id: "skinny", r: 6, label: "Skinny" },
  { id: "regular", r: 15, label: "Regular" },
  { id: "fat", r: 32, label: "Fat" },
] as const;

type Settings = { cap: string; nozzle: (typeof NOZZLES)[number]["id"]; fade: boolean; drips: boolean; sound: boolean };
const DEFAULTS: Settings = { cap: "red", nozzle: "regular", fade: false, drips: true, sound: false };
const KEY = "spray.v4";

type Drip = { x: number; y: number; vy: number; r: number; life: number; c: string };

function load(): Settings {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return DEFAULTS; }
}

export function SprayWall({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [cfg, setCfg] = useState<Settings>(DEFAULTS);
  const [open, setOpen] = useState(false); // phones: only the caps until the kit is opened
  const cfgRef = useRef(cfg);
  const api = useRef<{ buff: () => void; snap: () => void } | null>(null);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- read persisted settings on the client only
  useEffect(() => { setCfg(load()); }, []);
  useEffect(() => { cfgRef.current = cfg; try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch {} }, [cfg]);
  const set = useCallback(<K extends keyof Settings>(k: K, v: Settings[K]) => setCfg((p) => ({ ...p, [k]: v })), []);

  useEffect(() => {
    const cv = canvasRef.current, cur = cursorRef.current;
    if (!cv || !cur) return;
    const ctx = cv.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0, H = 0;
    const resize = () => {
      // keep the paint on resize: copy, resize, paste back
      const old = W && H ? ctx.getImageData(0, 0, cv.width, cv.height) : null;
      W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (old) ctx.putImageData(old, 0, 0);
      grid = new Float32Array(Math.ceil(W / CELL) * Math.ceil(H / CELL));
    };
    const CELL = 14;
    let grid = new Float32Array(1);
    const ro = new ResizeObserver(resize); ro.observe(cv); resize();

    const FADE_AFTER = 300, FADE_FRAMES = 100; // ~5 s untouched, then a 1.5 s fade
    let quiet = 0;
    cv.style.transition = "opacity 1.5s ease";
    const wipe = () => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.restore(); grid.fill(0); drips.length = 0; };
    const drips: Drip[] = [];
    let last: { x: number; y: number; t: number } | null = null;
    let pressed = false, idle = 0, raf = 0, spraying = 0;
    let hold: { x: number; y: number } | null = null; // where the nozzle is while the button is held
    const capColor = () => (CAPS.find((c) => c.id === cfgRef.current.cap) ?? CAPS[0]).c;
    const radius = () => (NOZZLES.find((n) => n.id === cfgRef.current.nozzle) ?? NOZZLES[1]).r;

    // --- sound: band-passed noise whose gain follows the spray ---
    let audio: { ctx: AudioContext; gain: GainNode } | null = null;
    const ensureAudio = () => {
      if (audio || !cfgRef.current.sound) return;
      const ac = new AudioContext();
      const buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
      const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 5200; bp.Q.value = 0.7;
      const gain = ac.createGain(); gain.gain.value = 0;
      src.connect(bp).connect(gain).connect(ac.destination); src.start();
      audio = { ctx: ac, gain };
    };

    // one stamp: soft core + speckled mist, denser when slow (pressure)
    const stamp = (x: number, y: number, speed: number) => {
      const r = radius(), c = capColor();
      const pressure = Math.max(0.25, 1 - speed / 2.2);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, c); g.addColorStop(1, "transparent");
      ctx.globalAlpha = 0.12 + 0.26 * pressure; ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c;
      const dots = Math.round(r * 2 * (0.5 + pressure));
      for (let i = 0; i < dots; i++) {
        const a = Math.random() * Math.PI * 2, d = Math.pow(Math.random(), 1.6) * r * 1.35;
        ctx.globalAlpha = 0.25 + Math.random() * 0.6;
        const s = Math.random() * (r > 20 ? 2.2 : 1.4) + 0.3;
        ctx.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, s, s);
      }
      // paint builds up: a lingering nozzle makes a drip
      const gi = Math.floor(y / CELL) * Math.ceil(W / CELL) + Math.floor(x / CELL);
      if (gi >= 0 && gi < grid.length) {
        grid[gi] += 0.06 * pressure * (r / 15);
        if (cfgRef.current.drips && grid[gi] > 1.6 && drips.length < 40) {
          grid[gi] = 0.4;
          drips.push({ x: x + (Math.random() - 0.5) * r * 0.6, y: y + r * 0.4, vy: 0.5 + Math.random() * 0.7, r: Math.max(1.2, r / 9) + Math.random(), life: 110 + Math.random() * 140, c });
        }
      }
    };

    const stroke = (x: number, y: number) => {
      if (x < 0 || y < 0 || x > W || y > H) { last = null; return; }
      const now = performance.now();
      if (!last) { last = { x, y, t: now }; hold = { x, y }; stamp(x, y, 0); return; }
      const dist = Math.hypot(x - last.x, y - last.y), dt = Math.max(1, now - last.t);
      const speed = dist / dt; // px per ms
      const step = Math.max(2, radius() * 0.35);
      const n = Math.max(1, Math.ceil(dist / step));
      for (let i = 1; i <= n; i++) stamp(last.x + ((x - last.x) * i) / n, last.y + ((y - last.y) * i) / n, speed);
      last = { x, y, t: now }; idle = 0; spraying = 1; hold = { x, y };
    };

    const inPanel = (t: EventTarget | null) => !!(t instanceof Node && panelRef.current?.contains(t));
    const local = (cx: number, cy: number) => { const r = cv.getBoundingClientRect(); return { x: cx - r.left, y: cy - r.top, inside: cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom }; };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const p = local(e.clientX, e.clientY);
      const over = p.inside && !inPanel(e.target);
      cur.style.opacity = over ? "1" : "0";
      cur.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      if (!over) { last = null; hold = null; return; }
      if (!pressed) { last = null; return; }
      ensureAudio();
      stroke(p.x, p.y);
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || inPanel(e.target) || (e.target instanceof Element && e.target.closest("a,button,input,textarea"))) return;
      const p = local(e.clientX, e.clientY);
      if (!p.inside) return;
      pressed = true;
      if (e.pointerType === "mouse" || e.pointerType === "pen") e.preventDefault(); // no text selection while painting
      ensureAudio(); stroke(p.x, p.y);
    };
    const up = () => { pressed = false; last = null; hold = null; };
    const finger = (e: TouchEvent) => { if (inPanel(e.target)) return; const t = e.touches[0]; if (!t) return; const p = local(t.clientX, t.clientY); if (p.inside) stroke(p.x, p.y); };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: false });
    window.addEventListener("pointerup", up, { passive: true });
    window.addEventListener("touchstart", finger, { passive: true });
    window.addEventListener("touchmove", finger, { passive: true });
    window.addEventListener("touchend", up, { passive: true });

    const ghost = window.matchMedia("(hover: none)").matches;
    let frame = 0, ghostPrev = false;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      frame++;
      if (ghost && idle > 120) {
        const k = frame % 300, on = k < 80;
        if (on) { const t = frame / 60; stroke(W * (0.55 + 0.3 * Math.sin(t * 2.1)), H * (0.3 + 0.16 * Math.sin(t * 3.3 + 1))); idle = 121; }
        else if (ghostPrev) last = null;
        ghostPrev = on;
      }
      // holding still keeps spraying into one spot: paint builds up and runs
      if (pressed && hold && idle > 2 && frame % 2 === 0) { stamp(hold.x, hold.y, 0); spraying = 1; }
      else if (++idle > 30 && !(ghost && idle > 120)) { last = null; spraying = 0; }
      if (audio) audio.gain.gain.setTargetAtTime(spraying && cfgRef.current.sound ? 0.06 : 0, audio.ctx.currentTime, 0.04);
      // Fade the whole wall through CSS opacity, then wipe it. Erasing a little every frame would eat
      // the hue (8-bit rounding), which is why old paint used to turn grey.
      if (cfgRef.current.fade || ghost) {
        if (pressed || drips.length) quiet = 0; else quiet++;
        const out = quiet > FADE_AFTER;
        cv.style.opacity = out ? "0" : "1";
        if (quiet > FADE_AFTER + FADE_FRAMES) { wipe(); quiet = 0; }
      } else if (quiet) { quiet = 0; cv.style.opacity = "1"; }
      if (frame % 30 === 0) for (let i = 0; i < grid.length; i++) grid[i] *= 0.85;
      // drips run down, leave a thinning trail, end in a bead
      for (let i = drips.length - 1; i >= 0; i--) {
        const d = drips[i];
        const ny = d.y + d.vy;
        ctx.globalAlpha = Math.min(0.9, d.life / 80); ctx.strokeStyle = d.c; ctx.lineWidth = d.r * 1.6; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x, ny); ctx.stroke();
        d.y = ny; d.vy *= 0.993; d.r *= 0.9985; d.life--;
        if (d.life <= 0 || d.vy < 0.06 || d.y > H) {
          ctx.globalAlpha = 0.9; ctx.fillStyle = d.c; ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 1.25, 0, Math.PI * 2); ctx.fill();
          drips.splice(i, 1);
        }
      }
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(tick);

    api.current = {
      buff: wipe,
      snap: () => {
        const out = document.createElement("canvas"); out.width = cv.width; out.height = cv.height;
        const o = out.getContext("2d")!;
        o.fillStyle = "#0a0a0a"; o.fillRect(0, 0, out.width, out.height); o.drawImage(cv, 0, 0);
        o.font = `${14 * dpr}px monospace`; o.fillStyle = "rgba(242,242,238,.55)"; o.fillText("tagged on pavlohavras73.github.io", 16 * dpr, out.height - 16 * dpr);
        const a = document.createElement("a"); a.download = "my-tag.png"; a.href = out.toDataURL("image/png"); a.click();
      },
    };

    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerdown", down); window.removeEventListener("pointerup", up);
      window.removeEventListener("touchstart", finger); window.removeEventListener("touchmove", finger); window.removeEventListener("touchend", up);
      audio?.ctx.close();
    };
  }, []);

  const cap = CAPS.find((c) => c.id === cfg.cap) ?? CAPS[0];
  const noz = NOZZLES.find((n) => n.id === cfg.nozzle) ?? NOZZLES[1];

  return (
    <>
      <canvas ref={canvasRef} aria-hidden="true" className={className} />
      <div ref={cursorRef} className={s.nozzle} aria-hidden="true" style={{ ["--c" as string]: cap.c, ["--d" as string]: `${noz.r * 2}px` }} />
      <div ref={panelRef} className={s.panel} data-open={open ? "1" : "0"} role="toolbar" aria-label="Spray can">
        <button type="button" className={s.more} onClick={() => setOpen((o) => !o)} aria-expanded={open}>{open ? "close" : "kit ⋯"}</button>
        <div className={s.caps}>
          {CAPS.map((c) => (
            <button key={c.id} type="button" className={s.cap} data-on={cfg.cap === c.id ? "1" : ""} style={{ ["--c" as string]: c.c }} onClick={() => set("cap", c.id)} aria-label={c.name} aria-pressed={cfg.cap === c.id}>
              <i />
            </button>
          ))}
        </div>
        <div className={s.row} role="radiogroup" aria-label="Nozzle">
          {NOZZLES.map((n) => (
            <button key={n.id} type="button" className={s.tip} data-on={cfg.nozzle === n.id ? "1" : ""} onClick={() => set("nozzle", n.id)} role="radio" aria-checked={cfg.nozzle === n.id}>
              <span style={{ width: Math.max(4, n.r / 2.2), height: Math.max(4, n.r / 2.2) }} />{n.label}
            </button>
          ))}
        </div>
        <div className={s.row}>
          <button type="button" className={s.toggle} data-on={cfg.drips ? "1" : ""} onClick={() => set("drips", !cfg.drips)}>Drips</button>
          <button type="button" className={s.toggle} data-on={cfg.fade ? "" : "1"} onClick={() => set("fade", !cfg.fade)}>{cfg.fade ? "Fades" : "Stays"}</button>
          <button type="button" className={s.toggle} data-on={cfg.sound ? "1" : ""} onClick={() => set("sound", !cfg.sound)} aria-label="Spray sound">{cfg.sound ? "pssh ♪" : "mute"}</button>
        </div>
        <div className={s.row}>
          <button type="button" className={s.action} onClick={() => api.current?.buff()}>Buff the wall</button>
          <button type="button" className={s.action} data-tone="cap" style={{ ["--c" as string]: cap.c }} onClick={() => api.current?.snap()}>Snap my tag ↓</button>
        </div>
      </div>
    </>
  );
}
