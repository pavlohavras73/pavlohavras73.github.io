"use client";
import { ViewTransition, useEffect, useRef, useState } from "react";
import { webPage, webProjects, type WebProject } from "@/content";
import { TLink } from "@/components/shell/TLink";
import { prefersReducedMotion } from "@/lib/motion/useReducedMotion";
import w from "./web.module.css";
import s from "./drops.module.css";

/**
 * The drops as a wall of live little browser windows: scroll and see every site, no hovering.
 * Clips are 960x600 / 24 fps (3 MB for all seven), fetched when a window gets close, played only
 * while it is on screen. Reduced motion or data saver: still frames.
 */
function LiveWindow({ p, stills }: { p: WebProject; stills: boolean }) {
  const box = useRef<HTMLSpanElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || stills) return;
    const load = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); load.disconnect(); } }, { rootMargin: "500px 0px" });
    const play = new IntersectionObserver(([e]) => {
      const v = vid.current;
      if (!v) return;
      if (e.isIntersecting) v.play().catch(() => {}); else v.pause();
    }, { threshold: 0.3 });
    load.observe(el); play.observe(el);
    return () => { load.disconnect(); play.disconnect(); };
  }, [stills, near]);

  const still = `/video/web/mini/${p.slug}.webp`;
  return (
    <span ref={box} className={s.frame}>
      <span className={s.chrome} aria-hidden="true"><i /><i /><i /><b>{p.slug}</b></span>
      <span className={s.screen}>
        {/* eslint-disable-next-line @next/next/no-img-element -- first frame of the clip, sized for it */}
        <img src={still} alt="" loading="lazy" decoding="async" width={960} height={600} />
        {near && !stills ? <video ref={vid} src={`/video/web/mini/${p.slug}.mp4`} poster={still} muted loop playsInline preload="auto" aria-hidden="true" /> : null}
        <span className={s.open} aria-hidden="true">open ↗</span>
      </span>
    </span>
  );
}

export function Drops() {
  const [stills, setStills] = useState(false);
  useEffect(() => {
    const net = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only capability check
    setStills(prefersReducedMotion() || !!net?.saveData);
  }, []);

  return (
    <section aria-labelledby="drops-h" className={s.wall}>
      <div className={s.head}>
        <h2 id="drops-h" className={w.h2}>{webPage.indexTitle}</h2>
        <p className={w.hint}>{webPage.indexHint}</p>
      </div>
      <ol className={s.grid}>
        {webProjects.map((p, i) => (
          <li key={p.slug} className={s.cell}>
            <TLink href={`/web/${p.slug}/`} className={s.drop}>
              <LiveWindow p={p} stills={stills} />
              <span className={s.caption}>
                <span className={s.num}>{String(i + 1).padStart(2, "0")}</span>
                <ViewTransition name={`web-${p.slug}`} share="morph" default="none">
                  <span className={s.name}>{p.name}</span>
                </ViewTransition>
                <span className={s.line}>{p.line}</span>
                <span className={s.tags}>{p.tags.map((t) => <i key={t}>{t}</i>)}</span>
              </span>
            </TLink>
          </li>
        ))}
        <li className={s.cell}>
          <a href="#contact" className={`${s.drop} ${s.yours}`}>
            <span className={s.yoursNum}>{String(webProjects.length + 1).padStart(2, "0")}</span>
            <span className={s.yoursText}>{webPage.nextDrop}</span>
            <span className={s.yoursGo}>{webPage.nextDropCta} ↓</span>
          </a>
        </li>
      </ol>
    </section>
  );
}
