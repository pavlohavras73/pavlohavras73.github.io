"use client";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { prefersReducedMotion } from "@/lib/motion/useReducedMotion";
import { isWeak } from "@/lib/three/support";

const never = () => () => {};
/** Stills instead of video: reduced motion, data saver, or (for the two-video hero) a weak machine. */
export function useStills(alsoWeak = false) {
  return useSyncExternalStore(never, () => {
    const net = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    return prefersReducedMotion() || !!net?.saveData || (alsoWeak && isWeak());
  }, () => true);
}

/** One room: its still, and the clip on top once `load` is set. Plays only while `play` is on. */
export function Loop({ id, load, play, eager }: { id: string; load: boolean; play: boolean; eager?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (play) v.play().catch(() => { /* autoplay refused: the still stays */ }); else v.pause();
  }, [play, load]);
  const still = `/video/fpv/${id}.webp`;
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- first frame of the clip, sized for it */}
      <img src={still} alt="" width={1280} height={720} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} decoding="async" />
      {load ? <video ref={ref} src={`/video/fpv/${id}.mp4`} poster={still} muted loop playsInline preload="auto" aria-hidden="true" /> : null}
    </>
  );
}
