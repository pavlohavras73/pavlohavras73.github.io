"use client";
import dynamic from "next/dynamic";
import { ViewTransition, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { jarvis, site } from "@/content";
import { Stage } from "@/lib/three/Stage";
import { TLink } from "@/components/shell/TLink";
import { ContactForm } from "@/components/shell/ContactForm";
import { useLenis } from "@/lib/motion/LenisProvider";
import { prefersReducedMotion } from "@/lib/motion/useReducedMotion";
import { GLYPHS, Scramble } from "@/lib/motion/Scramble";
import { portalName } from "@/lib/portal";
import { BrainGraph } from "./BrainGraph";
import { ThemePicker } from "./ThemePicker";
import { pulse } from "../pulse";
import s from "./os.module.css";

/**
 * Jarvis as an operating system: a boot log, a top bar with workspaces, and tiling windows.
 * Each workspace is one screen of the page (scroll moves through them, 1–6 / ← → jump).
 * All content is real (content/jarvis.ts); the guard log and the chat are labelled examples.
 */

const OrbScene = dynamic(() => import("../three/OrbScene"), { ssr: false });
const fmt = (n: number) => n.toLocaleString("en-US");
const names = portalName("jarvis");

/** Every piece of Jarvis text decodes out of katakana, like a terminal cracking its own output. */
function K({ text, ms = 700, trigger }: { text: string; ms?: number; trigger?: unknown }) {
  return <Scramble text={text} glyphs={GLYPHS.matrix} duration={ms} trigger={trigger} />;
}
const [AUTOMATIONS, NOTES, LINKS] = jarvis.stats;

const WS = [
  { id: "status", label: "status" },
  { id: "pipeline", label: "pipeline" },
  { id: "guard", label: "guard" },
  { id: "day", label: "day" },
  { id: "memory", label: "memory" },
  { id: "hire", label: "hire" },
] as const;

// ───────────────────────── small hooks ─────────────────────────
function useInView<T extends Element>(threshold = 0.3) {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, on] as const;
}

function useClock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = new Intl.DateTimeFormat("en-GB", { timeZone: site.location.timeZone, weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false });
    const tick = () => setT(f.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);
  return t;
}

// ───────────────────────── boot ─────────────────────────
const BOOT = [
  "Starting jarvis.target",
  "Started telegram channel (text · voice · photos)",
  "Started brain — Claude Code, always on",
  "Started guard — every tool call checked first",
  "Started key gateway — secrets never reach the model",
  `Started automations — ${AUTOMATIONS.value} workflows`,
  `Mounted memory — ${fmt(NOTES.value)} notes`,
  "Reached target jarvis.target",
];

// Runs while the HTML is parsed, before the first paint, so the desktop never flashes before the
// boot screen. It plays on every visit (owner's call) unless the visitor asked for reduced motion.
const BOOT_GATE = `try{document.documentElement.dataset.jboot=matchMedia('(prefers-reduced-motion: reduce)').matches?'0':'1'}catch(e){}`;

function Boot() {
  const [lines, setLines] = useState(0);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    // arriving through a client-side transition: the inline gate did not run, so decide here
    document.documentElement.dataset.jboot = prefersReducedMotion() ? "0" : "1";
    if (document.documentElement.dataset.jboot !== "1") { setGone(true); return; } // eslint-disable-line react-hooks/set-state-in-effect
    const done = () => setGone(true);
    let i = 0;
    const id = window.setInterval(() => {
      i++; setLines(i);
      if (i >= BOOT.length) { clearInterval(id); window.setTimeout(done, 650); }
    }, 170);
    const skip = () => { clearInterval(id); done(); };
    window.addEventListener("keydown", skip, { once: true });
    window.addEventListener("pointerdown", skip, { once: true });
    return () => { clearInterval(id); window.removeEventListener("keydown", skip); window.removeEventListener("pointerdown", skip); };
  }, []);
  return (
    <>
    <script dangerouslySetInnerHTML={{ __html: BOOT_GATE }} />
    <div className={s.boot} data-gone={gone ? "1" : ""} aria-hidden="true">
      <div className={s.bootLog}>
        {BOOT.slice(0, lines).map((l, i) => (
          <p key={i}><span className={s.ok}>[  OK  ]</span> <K text={l} ms={420} /></p>
        ))}
        {lines >= BOOT.length ? <p className={s.login}>jarvis login: <b>pavlo</b><i className={s.caret} /></p> : null}
      </div>
      <span className={s.skip}>press any key to skip</span>
    </div>
    </>
  );
}

// ───────────────────────── bar ─────────────────────────
function Bar({ active, go }: { active: number; go: (i: number) => void }) {
  const clock = useClock();
  return (
    <header className={s.bar}>
      <nav aria-label="Main" className={s.barLeft}>
        <TLink href="/" className={s.logo} aria-label={`${site.name}, home`}>{site.shortName}<span>.</span></TLink>
        <TLink href="/#projects" className={s.back}>← hangar</TLink>
      </nav>
      <div className={s.workspaces} role="tablist" aria-label="Workspaces">
        {WS.map((w, i) => (
          <button key={w.id} type="button" role="tab" aria-selected={active === i} className={s.wsBtn} data-on={active === i ? "1" : ""} onClick={() => go(i)} title={`${i + 1} · ${w.label}`}>
            <span>{i + 1}</span><em>{w.label}</em>
          </button>
        ))}
      </div>
      <div className={s.clock}>{clock}</div>
      <div className={s.tray}>
        <span className={s.trayItem}><i data-tone="ok" />n8n {AUTOMATIONS.value}</span>
        <span className={s.trayItem}><i data-tone="ok" />guard on</span>
        <button type="button" className={s.trayLink} onClick={() => go(WS.length - 1)}>contact</button>
      </div>
    </header>
  );
}

// ───────────────────────── window ─────────────────────────
function Win({ title, area, i = 0, children, className, tone }: { title: string; area: string; i?: number; children: ReactNode; className?: string; tone?: "flat" }) {
  return (
    <div className={`${s.win} ${className ?? ""}`} style={{ gridArea: area, ["--i" as string]: i } as CSSProperties} data-tone={tone}>
      <div className={s.tb}><b><K text={title} ms={600} /></b></div>
      <div className={s.body}>{children}</div>
    </div>
  );
}

function Space({ id, idx, layout, children, label }: { id: string; idx: number; layout: string; children: ReactNode; label: string }) {
  const [ref, on] = useInView<HTMLElement>(0.2);
  return (
    <section ref={ref} id={`ws-${id}`} data-ws={idx} className={s.space} aria-label={label}>
      <div className={s.grid} data-layout={layout} data-in={on ? "1" : ""}>{children}</div>
    </section>
  );
}

// ───────────────────────── 1 · status ─────────────────────────
const STATUS = [
  ["$ ", "jarvis status"],
  ["", "● jarvis.service — personal AI agent      active (running) · 24/7"],
  ["", `  brain      Claude Code on my own server`],
  ["", `  channel    Telegram · text, voice notes, photos`],
  ["", `  memory     Obsidian · ${fmt(NOTES.value)} notes · ${fmt(LINKS.value)} links`],
  ["", `  automate   n8n · ${AUTOMATIONS.value} live workflows`],
  ["", `  guard      on — destructive actions wait for my tap`],
  ["$ ", ""],
];

function Terminal() {
  const [ref, on] = useInView<HTMLPreElement>(0.3);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!on) return;
    if (prefersReducedMotion()) { setN(STATUS.length); return; } // eslint-disable-line react-hooks/set-state-in-effect
    let i = 0;
    const id = window.setInterval(() => { i++; setN(i); if (i === 2) pulse.energy = 1; if (i >= STATUS.length) clearInterval(id); }, 260);
    return () => clearInterval(id);
  }, [on]);
  return (
    <pre ref={ref} className={s.term}>
      {STATUS.slice(0, n).map(([p, t], i) => (
        <span key={i} className={i === 1 ? s.service : undefined}>{p ? <b className={s.prompt}>{p}</b> : null}{t}{i === n - 1 && i === STATUS.length - 1 ? <i className={s.caret} /> : null}{"\n"}</span>
      ))}
    </pre>
  );
}

function StatusSpace() {
  return (
    <Space id="status" idx={0} layout="status" label="Status">
      <Win title="~ — jarvis" area="term" i={0}>
        <ViewTransition name={names.title} share="morph" default="none"><h1 className={s.hTitle}><K text="Jarvis" ms={1100} /></h1></ViewTransition>
        <p className={s.lead}><K text={jarvis.hero.lead} ms={1300} /></p>
        <Terminal />
      </Win>
      <Win title="orb — voice & presence" area="orb" i={1} tone="flat">
        <Stage className={s.orb} Scene={OrbScene} camera={{ position: [0, 0, 4.2], fov: 38 }} poster={<div className={s.orbPoster} />} />
      </Win>
      <Win title="omarchy — pick a theme" area="look" i={2}>
        <ThemePicker />
      </Win>
      <Win title="btop — numbers" area="stats" i={3}>
        <dl className={s.stats}>
          {jarvis.stats.map((st) => (
            <div key={st.label}><dd><K text={fmt(st.value)} ms={1000} /></dd><dt><K text={st.label} /></dt></div>
          ))}
        </dl>
        <p className={s.measured}>measured {AUTOMATIONS.measuredAt}</p>
      </Win>
    </Space>
  );
}

// ───────────────────────── 2 · pipeline ─────────────────────────
function PipelineSpace() {
  const [ref, on] = useInView<HTMLDivElement>(0.3);
  const [cur, setCur] = useState(0);
  const [hold, setHold] = useState(false);
  const steps = jarvis.architecture;
  useEffect(() => {
    if (!on || hold) return;
    const id = window.setInterval(() => setCur((c) => { const n = (c + 1) % steps.length; pulse.energy = 0.6; return n; }), 1700);
    return () => clearInterval(id);
  }, [on, hold, steps.length]);
  const st = steps[cur];
  return (
    <Space id="pipeline" idx={1} layout="pipeline" label="Pipeline">
      <Win title="flow — one message, all the way down" area="flow" i={0}>
        <div ref={ref} className={s.flow} onMouseLeave={() => setHold(false)}>
          {steps.map((x, i) => (
            <button key={x.id} type="button" className={s.node} data-on={i === cur ? "1" : ""} data-past={i < cur ? "1" : ""}
              onMouseEnter={() => { setHold(true); setCur(i); }} onFocus={() => { setHold(true); setCur(i); }} onClick={() => { setHold(true); setCur(i); }}>
              <span className={s.nodeIdx}>{String(i + 1).padStart(2, "0")}</span>
              <span className={s.nodeName}><K text={x.title} /></span>
            </button>
          ))}
          <div className={s.wire} aria-hidden="true"><i style={{ ["--p" as string]: `${(cur / (steps.length - 1)) * 100}%` } as CSSProperties} /></div>
        </div>
      </Win>
      <Win title={`inspector — ${st.id}`} area="insp" i={1}>
        <p className={s.inspIdx}>{String(cur + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}</p>
        <p className={s.inspTitle}><K text={st.title} ms={450} trigger={cur} /></p>
        <p className={s.inspBody}><K text={st.body} ms={650} trigger={cur} /></p>
      </Win>
      <Win title="pitch.md" area="pitch" i={2}>
        <p className={s.pitch}><K text={jarvis.pitch} ms={1400} /></p>
      </Win>
    </Space>
  );
}

// ───────────────────────── 3 · guard ─────────────────────────
const GUARD: { t: string; kind: string; what: string; verdict: "allow" | "ask" | "block" | "ok"; note?: string }[] = [
  { t: "09:09:02", kind: "send", what: "telegram · morning briefing", verdict: "allow" },
  { t: "09:11:40", kind: "read", what: "vault/inbox.md", verdict: "allow" },
  { t: "09:12:05", kind: "exec", what: "rm -r logs/2026-09", verdict: "ask", note: "waiting for a tap" },
  { t: "09:12:11", kind: "user", what: "allow", verdict: "ok" },
  { t: "09:13:30", kind: "read", what: "~/.env", verdict: "block", note: "secret" },
  { t: "09:14:02", kind: "exec", what: "restart automation service", verdict: "ask", note: "waiting for a tap" },
  { t: "09:14:09", kind: "user", what: "allow", verdict: "ok" },
  { t: "09:20:44", kind: "exec", what: "curl … | sh", verdict: "block", note: "pipe to shell" },
];

function GuardSpace() {
  const [ref, on] = useInView<HTMLDivElement>(0.3);
  const [n, setN] = useState(0);
  const [chat, setChat] = useState(0);
  useEffect(() => {
    if (!on) return;
    if (prefersReducedMotion()) { setN(GUARD.length); setChat(jarvis.example.length); return; } // eslint-disable-line react-hooks/set-state-in-effect
    let i = 0;
    const id = window.setInterval(() => { i = i + 1; setN(i % (GUARD.length + 3)); }, 900);
    let c = 0;
    const cid = window.setInterval(() => { c = c + 1; if (c > jarvis.example.length + 2) c = 0; setChat(c); if (c) pulse.energy = 0.5; }, 1500);
    return () => { clearInterval(id); clearInterval(cid); };
  }, [on]);
  return (
    <Space id="guard" idx={2} layout="guard" label="Guard">
      <Win title="guard.log — every tool call, checked by code first" area="log" i={0}>
        <div ref={ref} className={s.log}>
          {GUARD.slice(0, Math.min(n, GUARD.length)).map((g, i) => (
            <p key={i} data-v={g.verdict}>
              <time>{g.t}</time><span className={s.kind}>{g.kind}</span><span className={s.what}><K text={g.what} ms={800} /></span>
              <b className={s.verdict}>{g.verdict.toUpperCase()}</b>{g.note ? <em>{g.note}</em> : null}
            </p>
          ))}
        </div>
        <p className={s.measured}>example log · the rules are real</p>
      </Win>
      <Win title="telegram — jarvis" area="phone" i={1}>
        <ol className={s.chat}>
          {jarvis.example.slice(0, chat).map((m, i) => (
            <li key={i} data-from={m.from} data-tap={"tap" in m && m.tap ? "1" : ""}>
              {"voice" in m && m.voice ? <span className={s.voice}>▶ ▮▮▮▯▮▮▯▮</span> : null}
              <span><K text={m.text} ms={900} /></span>
              {"sub" in m && m.sub ? <small>{m.sub}</small> : null}
              {"guard" in m && m.guard ? <code>{m.guard}</code> : null}
            </li>
          ))}
        </ol>
        <p className={s.measured}>{jarvis.exampleNote}</p>
      </Win>
      <Win title="why.md" area="why" i={2}>
        <p className={s.whyTitle}><K text="It does the work." ms={900} /><br /><K text="You keep the keys." ms={1200} /></p>
        <p className={s.whyBody}><K text={"Harmless things happen on their own. Anything that deletes, restarts or sends in my name stops and asks for a tap. Secrets never reach the model."} ms={1200} /></p>
      </Win>
    </Space>
  );
}

// ───────────────────────── 4 · day ─────────────────────────
function DaySpace() {
  const clock = useClock();
  return (
    <Space id="day" idx={3} layout="day" label="A day of Jarvis">
      <Win title="cron — what runs while I sleep" area="themes" i={0}>
        <div className={s.themes}>
          {jarvis.automationThemes.map((g, gi) => (
            <div key={g.when}>
              <p className={s.themeWhen}><K text={g.when} /></p>
              <ul>{g.items.map((t, i) => <li key={t} style={{ ["--d" as string]: `${(gi * 3 + i) * 0.35}s` } as CSSProperties}><i aria-hidden="true" /><K text={t} ms={800} /></li>)}</ul>
            </div>
          ))}
        </div>
      </Win>
      <Win title="count" area="count" i={1}>
        <p className={s.bigNum}><K text={String(AUTOMATIONS.value)} ms={1200} /></p>
        <p className={s.whyBody}><K text={"automations live right now. Names and schedules stay private; these are the themes."} ms={1200} /></p>
      </Win>
      <Win title="clock — duisburg" area="clock" i={2}>
        <p className={s.bigClock}>{clock.split(" ").pop()}</p>
        <p className={s.measured}>my local time, right now</p>
      </Win>
    </Space>
  );
}

// ───────────────────────── 5 · memory ─────────────────────────
function MemorySpace() {
  const [counts, setCounts] = useState<{ n: number; e: number } | null>(null);
  return (
    <Space id="memory" idx={4} layout="memory" label="Memory">
      <Win title="obsidian — graph view" area="graph" i={0} tone="flat">
        <BrainGraph className={s.graph} onCounts={setCounts} />
      </Win>
      <Win title="memory.md" area="note" i={1}>
        <p className={s.whyTitle}><K text="A second brain it can read." ms={1000} /></p>
        <p className={s.whyBody}><K text={`My Obsidian vault is its long-term memory: ${fmt(NOTES.value)} notes, ${fmt(LINKS.value)} links between them. It looks things up there before it answers and writes down what it learns.`} ms={1200} /></p>
        <p className={s.measured}>Every dot is a real note, every line a real link; titles left out.{counts ? ` Graph snapshot: ${fmt(counts.n)} notes, ${fmt(counts.e)} links.` : ""}</p>
      </Win>
    </Space>
  );
}

// ───────────────────────── 6 · hire ─────────────────────────
function HireSpace() {
  return (
    <Space id="hire" idx={5} layout="hire" label="Work with me">
      <Win title="launcher — what I can build for you" area="apps" i={0}>
        <ul className={s.apps}>
          {jarvis.offer.map((o, i) => (
            <li key={o.title}><span className={s.appIcon}>{["◈", "⌁", "⟳", "⛨"][i]}</span><b><K text={o.title} /></b><small><K text={o.body} ms={1000} /></small></li>
          ))}
        </ul>
      </Win>
      <Win title="new message — to pavlo" area="form" i={1}>
        <p className={s.whyTitle}><K text="Want one that works for you?" ms={1000} /></p>
        <p className={s.whyBody}><K text={"Tell me what your week looks like. I'll tell you what an agent could take off it."} ms={1200} /></p>
        <ContactForm kind="agent" className={s.form} />
      </Win>
    </Space>
  );
}

// ───────────────────────── the OS ─────────────────────────
export function JarvisOS() {
  const [active, setActive] = useState(0);
  const lenis = useLenis();

  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("[data-ws]")];
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.ws));
    }, { rootMargin: "-45% 0px -45% 0px" });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const go = useCallback((i: number) => {
    const el = document.getElementById(`ws-${WS[Math.max(0, Math.min(WS.length - 1, i))].id}`);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.1 });
    else el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [lenis]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      // a focused theme icon keeps its own arrow keys, but 1–6 still switch workspaces
      const icon = t.matches('input[name="theme"]');
      if ((!icon && t.closest("input,textarea,select,[contenteditable]")) || (icon && e.key.startsWith("Arrow")) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key >= "1" && e.key <= String(WS.length)) go(Number(e.key) - 1);
      else if (e.key === "ArrowRight") go(active + 1);
      else if (e.key === "ArrowLeft") go(active - 1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [active, go]);

  return (
    <>
      <Boot />
      <Bar active={active} go={go} />
      <div className={s.desk}>
        <ViewTransition name={names.frame} share="morph" default="none"><div><StatusSpace /></div></ViewTransition>
        <PipelineSpace />
        <GuardSpace />
        <DaySpace />
        <MemorySpace />
        <HireSpace />
      </div>
      <p className={s.hint} aria-hidden="true"><kbd>1</kbd>–<kbd>6</kbd> workspaces · <kbd>←</kbd> <kbd>→</kbd></p>
    </>
  );
}
