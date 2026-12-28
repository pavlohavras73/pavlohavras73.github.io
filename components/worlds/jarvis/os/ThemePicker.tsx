"use client";
import { useState, useSyncExternalStore } from "react";
import { defaultTheme, themes } from "@/content/themes";
import { prefersReducedMotion } from "@/lib/motion/useReducedMotion";
import { THEME_EVENT, THEME_KEY } from "@/lib/theme";
import s from "./themes.module.css";

const current = () => document.documentElement.dataset.theme || defaultTheme;
const subscribe = (cb: () => void) => {
  addEventListener(THEME_EVENT, cb);
  return () => removeEventListener(THEME_EVENT, cb);
};

function apply(id: string) {
  document.documentElement.dataset.theme = id;
  try { localStorage.setItem(THEME_KEY, id); } catch { /* private mode: the theme lasts for this page */ }
  dispatchEvent(new Event(THEME_EVENT));
}

let run = 0;
/** The new theme opens as a circle from the icon that was pressed. */
function wipe(id: string, from: Element) {
  const root = document.documentElement;
  if (!("startViewTransition" in document) || prefersReducedMotion()) { apply(id); return; }
  const mine = ++run;
  const r = from.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add("theme-wipe");
  const vt = document.startViewTransition(() => apply(id));
  vt.ready.then(() => {
    root.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 520, easing: "cubic-bezier(0.7, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
    );
  }).catch(() => { /* skipped by a faster second click */ });
  // While the circle opens, the browser's overlay takes every click. Remember the icon that was pressed
  // and switch to it once the circle is done. (Calling skipTransition() here crashed Chromium.)
  let next: HTMLInputElement | null = null;
  const press = (e: PointerEvent) => {
    for (const el of document.querySelectorAll<HTMLInputElement>('input[name="theme"]')) {
      const b = el.getBoundingClientRect();
      if (e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom) next = el;
    }
  };
  addEventListener("pointerdown", press, { capture: true });
  vt.finished.finally(() => {
    removeEventListener("pointerdown", press, { capture: true });
    if (mine !== run) return;
    root.classList.remove("theme-wipe");
    if (next && !next.checked) { const el = next; setTimeout(() => { el.focus({ preventScroll: true }); el.click(); }); }
  });
}

export function ThemePicker() {
  const active = useSyncExternalStore(subscribe, current, () => defaultTheme);
  const [hover, setHover] = useState<string | null>(null);
  const shown = themes.find((t) => t.id === (hover ?? active)) ?? themes[0];

  return (
    <fieldset className={s.picker}>
      <legend className="sr-only">Colour theme</legend>
      <div className={s.head}>
        <p className={s.label} aria-hidden="true">theme = <b>&quot;{shown.name}&quot;</b></p>
        <a className={s.credit} href="https://github.com/omacom/omarchy" target="_blank" rel="noopener noreferrer">palettes from Omarchy ↗</a>
      </div>
      <div className={s.row} onPointerLeave={() => setHover(null)}>
        {themes.map((t) => (
          <label
            key={t.id}
            className={s.icon}
            title={t.name}
            style={{ background: t.bg, color: t.fg }}
            onPointerEnter={(e) => { if (e.pointerType === "mouse") setHover(t.id); }}
          >
            <input
              type="radio" name="theme" value={t.id} checked={active === t.id} aria-label={t.name}
              onChange={(e) => wipe(t.id, e.currentTarget.parentElement!)}
            />
            <i />
            <span>{t.dots.map((c, n) => <b key={n} style={{ background: c }} />)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
