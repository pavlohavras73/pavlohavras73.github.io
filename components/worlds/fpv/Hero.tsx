"use client";
import { ViewTransition, useEffect, useRef, useState } from "react";
import { fpv, worlds } from "@/content";
import { portalName } from "@/lib/portal";
import { prefersReducedMotion } from "@/lib/motion/useReducedMotion";
import { Loop, useStills } from "./Loop";
import s from "./hero.module.css";

const names = portalName("fpv");

/** The goggle flight timer: it really counts, from the moment the page opens. */
function FlightTime() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const t0 = Date.now();
    const id = window.setInterval(() => {
      const t = Math.floor((Date.now() - t0) / 1000);
      if (ref.current) ref.current.textContent = `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return <span ref={ref} aria-hidden="true">00:00</span>;
}

/**
 * Two worlds in one frame, cut by a diagonal: neon on the left, gothic on the right. The cut follows
 * the pointer and sways by itself when nobody touches it. The title exists in both, in each world's own
 * typeface, so the cut slices through the letters too.
 */
export function Hero() {
  const box = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(true);
  const stills = useStills(true);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let raf = 0, on = true, x = 50, target = 50, touched = -1e9;
    const move = (e: PointerEvent) => { target = Math.min(96, Math.max(4, (e.clientX / innerWidth) * 100)); touched = performance.now(); };
    const tick = (t: number) => {
      raf = on ? requestAnimationFrame(tick) : 0;
      if (t - touched > 2600) target = 50 + Math.sin(t / 2600) * 17;
      const next = x + (target - x) * 0.07;
      if (Math.abs(next - x) > 0.01) { x = next; el.style.setProperty("--x", x.toFixed(2)); }
    };
    const calm = prefersReducedMotion();
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting; setVisible(on);
      if (on && !raf && !calm) raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    if (!calm) el.addEventListener("pointermove", move, { passive: true });
    return () => { cancelAnimationFrame(raf); io.disconnect(); el.removeEventListener("pointermove", move); };
  }, []);

  return (
    <section ref={box} className={s.hero} aria-labelledby="fpv-h">
      <h1 id="fpv-h" className="sr-only">{worlds.fpv.title}</h1>
      <ViewTransition name={names.frame} share="morph" default="none">
        <div className={s.frame}>
          <div className={`${s.side} ${s.gothic}`}>
            <Loop id="nave" load={!stills} play={visible} eager />
            <p className={s.title} aria-hidden="true">FPV-Sim</p>
          </div>
          <div className={`${s.side} ${s.neon}`}>
            <Loop id="slums" load={!stills} play={visible} eager />
            <p className={s.title} aria-hidden="true">FPV-Sim</p>
          </div>
        </div>
      </ViewTransition>
      <div className={s.copy}>
        <p className={s.lead}>{fpv.hero.lead}</p>
        <p className={s.warning}><b>{fpv.status}</b>{fpv.since}</p>
        <p className={s.corner}><FlightTime /><br />{fpv.hero.kicker}</p>
      </div>
    </section>
  );
}
