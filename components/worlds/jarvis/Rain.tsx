"use client";
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion/useReducedMotion";
import { onFirstInteraction } from "@/lib/three/interaction";
import { isWeak } from "@/lib/three/support";
import { GLYPHS } from "@/lib/motion/Scramble";
import { onTheme, themeColor } from "@/lib/theme";

/**
 * Digital rain behind the Jarvis world: sparse columns of katakana and digits in the theme's
 * colours, bright heads with fading tails. ~24 fps on a 2D canvas, paused when the tab is hidden; slower and fainter for
 * reduced motion. A tap (or click) splashes a burst of code out of that spot. Decorative only.
 */
export function Rain() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    let head = "", tail = "";
    const offTheme = onTheme(() => { head = themeColor("fg").join(); tail = themeColor("accent").join(); });
    const glyphs = [...GLYPHS.matrix];
    const size = 16;
    let W = 0, H = 0, cols: { y: number; speed: number; len: number }[] = [];
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const resize = () => {
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.ceil(W / size);
      cols = Array.from({ length: n }, () => ({ y: Math.random() * -H, speed: 0.4 + Math.random() * 0.9, len: 8 + Math.random() * 22 }));
    };
    resize();
    addEventListener("resize", resize);

    const calm = prefersReducedMotion();
    // weak machines: a third of the columns and ~14 fps instead of two thirds at ~24
    const weak = isWeak();
    const rate = calm ? 0.45 : 1;
    const draw = (still = false) => {
      ctx.clearRect(0, 0, W, H);
      ctx.font = `${size - 2}px ui-monospace, monospace`;
      cols.forEach((c, i) => {
        if (weak ? i % 3 !== 0 : i % 3 === 1) return; // leave gaps between columns
        if (!still) { c.y += c.speed * size * 0.35 * rate; if (c.y - c.len * size > H) { c.y = Math.random() * -200; c.speed = 0.4 + Math.random() * 0.9; } }
        for (let k = 0; k < c.len; k++) {
          const y = c.y - k * size;
          if (y < -size || y > H + size) continue;
          const a = k === 0 ? 0.9 : (1 - k / c.len) * 0.42;
          ctx.fillStyle = k === 0 ? `rgba(${head},${a})` : `rgba(${tail},${a})`;
          ctx.fillText(glyphs[(Math.random() * glyphs.length) | 0], i * size, y);
        }
      });
    };

    const splash = (x: number, y: number) => {
      const ci = Math.round(x / size);
      for (let k = ci - 5; k <= ci + 5; k++) {
        const c = cols[k];
        if (!c) continue;
        c.y = y + Math.random() * 30 - Math.abs(k - ci) * 6;
        c.speed = 1.4 + Math.random() * 1.2;
        c.len = 5 + Math.random() * 12;
      }
    };
    const tap = (e: PointerEvent) => splash(e.clientX, e.clientY);
    addEventListener("pointerdown", tap, { passive: true });

    let raf = 0, last = 0, running = false;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden || t - last < (weak ? 70 : 42)) return;
      last = t;
      draw();
    };
    const start = () => { if (!running) { running = true; raf = requestAnimationFrame(loop); cv.style.opacity = calm ? "0.6" : "1"; } };
    const cancel = onFirstInteraction(start);
    return () => { offTheme(); cancel(); cancelAnimationFrame(raf); removeEventListener("resize", resize); removeEventListener("pointerdown", tap); };
  }, []);

  return <canvas ref={ref} aria-hidden="true" style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", opacity: 0, transition: "opacity 1.5s" }} />;
}
