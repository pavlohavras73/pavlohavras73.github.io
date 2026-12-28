"use client";
import { useEffect, useRef } from "react";
import { jarvis } from "@/content";
import { prefersReducedMotion } from "@/lib/motion/useReducedMotion";
import { mixRgb, onTheme, themeColor } from "@/lib/theme";
import { focusPoint, installSense } from "@/lib/motion/sense";

const fmt = (n: number) => n.toLocaleString("en-US");

/** Eight folder colours out of the theme, then one quiet colour for every other folder. */
function groupColors() {
  const [a, f, y, r, m] = [themeColor("accent"), themeColor("fg"), themeColor("accent-2"), themeColor("red"), themeColor("muted")];
  return [a, f, y, mixRgb(a, f), mixRgb(y, f), r, mixRgb(a, m), mixRgb(r, f), m].map((c) => `rgb(${c.join()})`);
}

function useInView(ref: React.RefObject<Element | null>, fn: () => void | (() => void), threshold = 0.35) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cleanup: void | (() => void);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); cleanup = fn(); } }, { threshold });
    io.observe(el);
    return () => { io.disconnect(); if (cleanup) cleanup(); };
    // fn is stable per call site
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, threshold]);
}


/** The live knowledge graph (real notes and links, no titles). Also used by the Jarvis OS window. */
export function BrainGraph({ className, onCounts }: { className?: string; onCounts?: (c: { n: number; e: number }) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const setCounts = (c: { n: number; e: number }) => onCounts?.(c);

  useInView(box, () => {
    const el = box.current!;
    let stop = false, raf = 0;
    const cv = document.createElement("canvas");
    el.appendChild(cv);
    const ctx = cv.getContext("2d")!;
    const reduce = prefersReducedMotion();
    let W = 0, H = 0, colors: string[] = [], line = "";
    const offTheme = onTheme(() => { colors = groupColors(); line = `rgba(${themeColor("fg").join()},0.14)`; });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => { W = el.clientWidth; H = el.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px"; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const ro = new ResizeObserver(resize); ro.observe(el); resize();
    let mx = -1e9, my = -1e9; // mouse, finger or tilt (see lib/motion/sense)
    installSense();

    (async () => {
      const [{ forceSimulation, forceLink, forceManyBody, forceX, forceY, forceCollide }, data] = await Promise.all([
        import("d3-force"),
        fetch("/data/brain.json").then((r) => r.json() as Promise<{ g: number[]; e: [number, number][] }>),
      ]);
      if (stop) return;
      setCounts({ n: data.g.length, e: data.e.length });
      const deg = new Array(data.g.length).fill(0);
      data.e.forEach(([a, b]) => { deg[a]++; deg[b]++; });
      type N = { i: number; g: number; d: number; r: number; x?: number; y?: number };
      const nodes: N[] = data.g.map((g, i) => ({ i, g, d: deg[i], r: 1.4 + Math.sqrt(deg[i]) * 1.3 }));
      const links = data.e.map(([s0, t]) => ({ source: s0, target: t }));
      forceSimulation(nodes as never)
        .force("link", forceLink(links).distance(16).strength(0.55))
        .force("charge", forceManyBody().strength(-7).distanceMax(150))
        .force("x", forceX(0).strength(0.05)).force("y", forceY(0).strength(0.07))
        .force("collide", forceCollide((d: N) => d.r + 0.6))
        .alphaDecay(0.012);
      let scale = 1, t = 0;
      const draw = () => {
        if (stop) return;
        raf = requestAnimationFrame(draw);
        t += reduce ? 0.0008 : 0.0025; // calm: a slow turn instead of none
        const fp = focusPoint();
        if (fp && fp.w > 0.2) { const r = el.getBoundingClientRect(); mx = fp.x - r.left; my = fp.y - r.top; } else { mx = my = -1e9; }
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        for (const n of nodes) { x0 = Math.min(x0, n.x!); x1 = Math.max(x1, n.x!); y0 = Math.min(y0, n.y!); y1 = Math.max(y1, n.y!); }
        scale += (Math.min(W / (x1 - x0 + 40), H / (y1 - y0 + 40)) - scale) * 0.05;
        const cs = Math.cos(t), sn = Math.sin(t);
        const P = (n: N) => [W / 2 + (n.x! * cs - n.y! * sn) * scale, H / 2 + (n.x! * sn + n.y! * cs) * scale];
        ctx.clearRect(0, 0, W, H);
        ctx.lineWidth = 0.6; ctx.strokeStyle = line; ctx.beginPath();
        for (const l of links as unknown as { source: N; target: N }[]) { const [a, b] = P(l.source), [c, d] = P(l.target); ctx.moveTo(a, b); ctx.lineTo(c, d); }
        ctx.stroke();
        for (const n of nodes) {
          const [x, y] = P(n);
          const near = Math.hypot(x - mx, y - my) < 50;
          ctx.globalAlpha = n.d ? 0.95 : 0.35;
          ctx.fillStyle = colors[n.g] ?? colors[8];
          ctx.beginPath(); ctx.arc(x, y, n.r * Math.max(0.7, scale) * (near ? 1.9 : 1), 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      };
      draw();
    })();

    return () => { stop = true; offTheme(); cancelAnimationFrame(raf); ro.disconnect(); cv.remove(); };
  }, 0.1);

  const [notes, links] = [jarvis.stats[1], jarvis.stats[2]];
  return <div ref={box} className={className} role="img" aria-label={`Knowledge graph of ${fmt(notes.value)} notes and ${fmt(links.value)} links`} />;
}
