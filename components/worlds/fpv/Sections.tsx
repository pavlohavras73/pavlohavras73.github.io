"use client";
import { fpv, worlds } from "@/content";
import { Reveal } from "@/lib/motion/Reveal";
import { Title } from "./Kit";
import s from "./fpv.module.css";

// ───────────────────────── Flight-model pipeline ─────────────────────────
export function Pipeline() {
  return (
    <section aria-labelledby="pipe-h" className={s.section}>
      <Title id="pipe-h" text="Physics first. Proven, then ported." />
      <ol className={s.steps}>
        {fpv.pipeline.map((p) => <li key={p.id}><h3>{p.step}</h3><p>{p.body}</p></li>)}
      </ol>
      <p className={s.aside}>{fpv.tuner}</p>
    </section>
  );
}

// ───────────────────────── Instruments ─────────────────────────
const W = 300, H = 150;

function stepPath(z: number) {
  const wn = 9, pts: string[] = [];
  for (let k = 0; k <= 120; k++) {
    const t = (k / 120) * 1.2;
    const wd = wn * Math.sqrt(1 - z * z);
    const y = 1 - Math.exp(-z * wn * t) * (Math.cos(wd * t) + (z / Math.sqrt(1 - z * z)) * Math.sin(wd * t));
    pts.push(`${(16 + (t / 1.2) * (W - 24)).toFixed(1)},${(H - 20 - y * (H - 60)).toFixed(1)}`);
  }
  return "M" + pts.join(" L");
}

function Pid() {
  const zs = [0.12, 0.28, 0.48, 0.72];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={s.inst} aria-hidden="true">
      <path d={`M16 ${H - 20} H 30 V ${H - 20 - (H - 60)} H ${W - 8}`} className={s.instTarget} />
      {zs.map((z, k) => <path key={z} d={stepPath(z)} className={s.instTrace} style={{ ["--k" as string]: k }} />)}
      <text x={W - 10} y="18" textAnchor="end" className={s.instLabel}>target step vs response</text>
    </svg>
  );
}

function Rates() {
  const { rcRate, superRate } = fpv.rates;
  const rate = (x: number) => (200 * rcRate * x) / Math.max(0.01, 1 - x * superRate);
  const max = rate(1);
  const pts = Array.from({ length: 61 }, (_, k) => { const x = k / 60; return `${(20 + x * (W - 36)).toFixed(1)},${(H - 22 - (rate(x) / max) * (H - 50)).toFixed(1)}`; });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={s.inst} aria-hidden="true">
      <path d={`M20 ${H - 22} H ${W - 12} M20 ${H - 22} V 18`} className={s.instAxis} />
      <path d={"M" + pts.join(" L")} id="rateCurve" className={s.instTraceOn} />
      <circle r="5" className={s.instDot}><animateMotion dur="3s" repeatCount="indefinite" keyPoints="0;1;0" keyTimes="0;0.5;1" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1"><mpath href="#rateCurve" /></animateMotion></circle>
      <text x="24" y="20" className={s.instLabel}>turn rate</text>
      <text x={W - 12} y={H - 6} textAnchor="end" className={s.instLabel}>stick →</text>
    </svg>
  );
}

function Sag() {
  // Illustration: a 6S pack under throttle punches.
  const pts: string[] = [];
  for (let k = 0; k <= 150; k++) {
    const t = k / 150;
    const punch = Math.max(0, Math.sin(t * Math.PI * 5)) ** 3;
    const v = 25.2 - t * 1.6 - punch * 2.4;
    pts.push(`${(16 + t * (W - 28)).toFixed(1)},${(18 + ((25.2 - v) / 5) * (H - 40)).toFixed(1)}`);
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={s.inst} aria-hidden="true">
      <path d={`M16 18 H ${W - 12}`} className={s.instAxis} />
      <path d={"M" + pts.join(" L")} className={s.instTraceAmber} />
      <text x={W - 12} y="14" textAnchor="end" className={s.instLabel}>volts under load (illustration)</text>
    </svg>
  );
}

function Vrs() {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={s.inst} aria-hidden="true">
      <g className={s.vrsDrone}>
        <rect x={W / 2 - 22} y="40" width="44" height="8" rx="2" />
        <rect x={W / 2 - 34} y="36" width="18" height="3" rx="1.5" /><rect x={W / 2 + 16} y="36" width="18" height="3" rx="1.5" />
      </g>
      {[0, 1, 2].map((k) => (
        <g key={k} className={s.vrsRing} style={{ ["--k" as string]: k }}>
          <ellipse cx={W / 2 - 26} cy="70" rx="14" ry="8" /><ellipse cx={W / 2 + 26} cy="70" rx="14" ry="8" />
        </g>
      ))}
      <text x={W / 2} y={H - 8} textAnchor="middle" className={s.instLabel}>descending into its own downwash</text>
    </svg>
  );
}

const instruments = { pid: Pid, rates: Rates, sag: Sag, vrs: Vrs } as const;

export function Features() {
  return (
    <section aria-labelledby="feat-h" className={s.section}>
      <Title id="feat-h" text="The effects that matter in real flying" />
      <div className={s.cluster}>
        {fpv.features.map((f, k) => {
          const Inst = instruments[f.id as keyof typeof instruments];
          return (
            <Reveal as="article" key={f.id} className={s.panel} variant="scan" delay={k * 120}>
              <h3>{f.title}</h3>
              <Inst />
              <p>{f.body}</p>
            </Reveal>
          );
        })}
      </div>
      <p className={s.aside}>{fpv.hardware}</p>
    </section>
  );
}

// ───────────────────────── Status / CTA ─────────────────────────
export function Status() {
  const cta = worlds.fpv.cta;
  return (
    <section aria-labelledby="status-h" className={s.status}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, already sized */}
      <img src="/video/fpv/well.webp" alt="" width={1280} height={720} loading="lazy" decoding="async" />
      <div>
        <h2 id="status-h">Still building.</h2>
        <p>{fpv.sourceNote} {fpv.stack}</p>
        <a href={cta.href} target="_blank" rel="noopener noreferrer" className={s.cta}>{cta.label} <span aria-hidden="true">↗</span></a>
      </div>
    </section>
  );
}
