"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { lobby } from "@/content";
import { useLenis } from "@/lib/motion/LenisProvider";
import { prefersReducedMotion, useReducedMotion } from "@/lib/motion/useReducedMotion";
import s from "./lobby.module.css";

const { hours } = lobby.pursuit;
const TRANSITIONS = hours.length - 1; // 3 transitions across 4 hours
const SLANT = 7; // diagonal cut tilt in %

function clipForFraction(f: number): string {
  const clamped = Math.min(1, Math.max(0, f));
  if (clamped <= 0) return "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)";
  if (clamped >= 1) return "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";
  const x = (1 - clamped) * (100 + SLANT * 2) - SLANT;
  const topX = Math.min(100, Math.max(0, x + SLANT));
  const botX = Math.min(100, Math.max(0, x - SLANT));
  return `polygon(${topX.toFixed(2)}% 0%, 100% 0%, 100% 100%, ${botX.toFixed(2)}% 100%)`;
}

/**
 * Pursuit: "Same street, four hours."
 * Full-screen edge-to-edge pinned stage. Scrolling drags a diagonal cut across the entire
 * viewport from dawn to day to sunset to night, with a huge corner clock and one-sentence facts.
 */
export function PursuitTime() {
  const trackRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bladeRef = useRef<SVGLineElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const reduced = useReducedMotion();
  const lenis = useLenis();

  const applyProgress = useCallback((t: number) => {
    const clamped = Math.min(TRANSITIONS, Math.max(0, t));
    let bladeVisible = false;
    let bladeTop = 100;
    let bladeBot = 100;

    for (let i = 1; i < hours.length; i++) {
      const layer = layerRefs.current[i];
      if (!layer) continue;
      const frac = Math.min(1, Math.max(0, clamped - (i - 1)));
      layer.style.clipPath = clipForFraction(frac);
      if (frac > 0.008 && frac < 0.992) {
        bladeVisible = true;
        const x = (1 - frac) * (100 + SLANT * 2) - SLANT;
        bladeTop = Math.min(100, Math.max(0, x + SLANT));
        bladeBot = Math.min(100, Math.max(0, x - SLANT));
      }
    }

    const blade = bladeRef.current;
    if (blade) {
      blade.style.opacity = bladeVisible ? "1" : "0";
      if (bladeVisible) {
        blade.setAttribute("x1", `${bladeTop.toFixed(2)}%`);
        blade.setAttribute("x2", `${bladeBot.toFixed(2)}%`);
      }
    }

    const idx = Math.min(hours.length - 1, Math.round(clamped));
    if (clockRef.current) {
      clockRef.current.textContent = hours[idx].clock;
    }
    setActiveIdx((prev) => (prev === idx ? prev : idx));
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || prefersReducedMotion()) return;

    let visible = false;
    let raf = 0;

    const update = () => {
      raf = 0;
      const r = track.getBoundingClientRect();
      const span = Math.max(1, r.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / span));
      applyProgress(p * TRANSITIONS);
    };

    const kick = () => {
      if (visible && !raf) raf = requestAnimationFrame(update);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) kick();
      },
      { rootMargin: "200px 0px" },
    );

    io.observe(track);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick, { passive: true });
    update();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
    };
  }, [applyProgress]);

  const jumpToHour = (idx: number) => {
    if (reduced) {
      applyProgress(idx);
      return;
    }
    const track = trackRef.current;
    if (!track) return;
    const span = Math.max(0, track.offsetHeight - window.innerHeight);
    const y = window.scrollY + track.getBoundingClientRect().top + (span * idx) / TRANSITIONS;
    if (lenis) lenis.scrollTo(y, { duration: 0.9 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <section className={s.pursuitSection} aria-labelledby="pursuit-h">
      <div ref={trackRef} className={s.pursuitTrack}>
        <div className={s.pursuitPin}>
          {/* Full-screen fixed-camera street frames */}
          {hours.map((h, i) => (
            <div
              key={h.id}
              ref={(el) => {
                layerRefs.current[i] = el;
              }}
              className={s.pursuitLayer}
              style={
                i === 0
                  ? undefined
                  : {
                      clipPath: reduced
                        ? i <= activeIdx
                          ? "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)"
                          : "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)"
                        : clipForFraction(0),
                    }
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- static export full-bleed street frame */}
              <img
                src={h.src}
                alt={`Pursuit street at ${h.label.toLowerCase()} (${h.clock})`}
                width={1600}
                height={900}
                loading={i === 0 ? "eager" : "lazy"}
                decoding="async"
                className={s.pursuitImg}
              />
            </div>
          ))}

          {/* Full-screen diagonal cut line */}
          <svg className={s.pursuitBlade} aria-hidden="true">
            <line
              ref={bladeRef}
              x1="100%"
              y1="0%"
              x2="100%"
              y2="100%"
              className={s.pursuitBladeLine}
              style={{ opacity: 0 }}
            />
          </svg>

          {/* Grounded dark scrim for >=7:1 text legibility over dawn/day/sunset/night */}
          <div className={s.pursuitScrim} aria-hidden="true" />

          {/* Edge-to-edge overlay: huge corner clock + title & one-sentence facts */}
          <div className={s.pursuitOverlay}>
            <div className={s.pursuitClockCorner} aria-live="polite">
              <span className={s.pursuitHourLabel}>{hours[activeIdx].label}</span>
              <span ref={clockRef} className={s.pursuitClock}>
                {hours[activeIdx].clock}
              </span>
            </div>

            <div className={s.pursuitFoot}>
              <div className={s.pursuitText}>
                <h2 id="pursuit-h" className={s.pursuitTitle}>
                  {lobby.pursuit.title}
                </h2>
                <p className={s.pursuitSentence}>{lobby.pursuit.sentence}</p>
              </div>

              <div className={s.hourBar} role="group" aria-label="Time of day">
                {hours.map((h, i) => (
                  <button
                    key={h.id}
                    type="button"
                    className={s.hourWord}
                    aria-pressed={activeIdx === i}
                    onClick={() => jumpToHour(i)}
                  >
                    {h.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
