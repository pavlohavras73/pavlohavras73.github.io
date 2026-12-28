"use client";
import { useEffect, useRef, useState } from "react";
import { fpv } from "@/content";
import { useLenis } from "@/lib/motion/LenisProvider";
import { prefersReducedMotion } from "@/lib/motion/useReducedMotion";
import { Loop, useStills } from "./Loop";
import s from "./climb.module.css";

const { rooms } = fpv;
const last = rooms.length - 1;
const topDown = rooms.map((r, i) => ({ ...r, i })).reverse();

/** Each room holds for most of its stretch of scroll, then the lift moves on. */
const ease = (p: number) => {
  const i = Math.min(last, Math.floor(p)), f = Math.min(1, Math.max(0, (p - i - 0.34) / 0.52));
  return Math.min(last, i + f * f * (3 - 2 * f));
};

/**
 * The building: rooms stacked bottom to top behind a pinned window. Scrolling down moves the lift UP.
 * Only the room in view plays; its neighbours are preloaded. Reduced motion: a plain list of stills.
 */
export function Climb() {
  const track = useRef<HTMLDivElement>(null);
  const shaft = useRef<HTMLDivElement>(null);
  const cab = useRef<HTMLElement>(null);
  const alt = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);
  const stills = useStills();
  const lenis = useLenis();

  useEffect(() => {
    const el = track.current;
    if (!el || prefersReducedMotion()) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))) * last;
      const pos = ease(p);
      shaft.current!.style.transform = `translate3d(0, ${((pos - last) * 100) / rooms.length}%, 0)`;
      cab.current!.style.transform = `translate3d(0, ${(last - pos) * 100}%, 0)`;
      const i = Math.floor(pos), up = rooms[Math.min(last, i + 1)].floor;
      alt.current!.textContent = (rooms[i].floor + (up - rooms[i].floor) * (pos - i)).toFixed(1);
      setActive(Math.round(pos));
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(update); };
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    const pre = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); pre.disconnect(); } }, { rootMargin: "800px 0px" });
    io.observe(el); pre.observe(el);
    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", kick);
    kick();
    return () => { cancelAnimationFrame(raf); io.disconnect(); pre.disconnect(); removeEventListener("scroll", kick); removeEventListener("resize", kick); };
  }, []);

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const y = scrollY + el.getBoundingClientRect().top + ((el.offsetHeight - innerHeight) * i) / last;
    if (lenis) lenis.scrollTo(y, { duration: 1.4 }); else scrollTo({ top: y });
  };

  return (
    <section aria-labelledby="climb-h" className={s.climb}>
      <div className={s.head}>
        <h2 id="climb-h">{fpv.climb.title}</h2>
        <p>{fpv.climb.lead}</p>
      </div>
      <div ref={track} className={s.track} style={{ ["--n" as string]: rooms.length }}>
        <div className={s.pin}>
          <div ref={shaft} className={s.shaft}>
            {topDown.map((r) => (
              <article key={r.id} className={s.room} data-side={r.world} data-on={r.i === active ? "1" : ""}>
                <Loop id={r.id} load={near && !stills && Math.abs(r.i - active) <= 1} play={seen && r.i === active} />
                <div className={s.name}>
                  <h3>{r.name}</h3>
                  <p>{r.line}</p>
                </div>
                <i className={s.slab} aria-hidden="true" />
              </article>
            ))}
          </div>
          <p className={s.alt} aria-hidden="true">Alt <span ref={alt}>{rooms[0].floor.toFixed(1)}</span> m</p>
          <nav className={s.lift} aria-label="Rooms">
            <i ref={cab} className={s.cab} aria-hidden="true">&gt;</i>
            {topDown.map((r) => (
              <button key={r.id} type="button" onClick={() => go(r.i)} aria-current={r.i === active ? "true" : undefined}>
                <span>{r.name}</span><b>{r.floor}</b>
              </button>
            ))}
          </nav>
        </div>
      </div>
      <p className={s.note}>{fpv.captureNote}</p>
    </section>
  );
}
