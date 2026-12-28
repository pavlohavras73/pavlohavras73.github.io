export const THEME_KEY = "jarvis.theme";
export const THEME_EVENT = "jarvis-theme";

/** Inline in <body>, before the first paint: a returning visitor never sees the default theme flash. */
export const THEME_GATE = `try{var t=localStorage.getItem('${THEME_KEY}');if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export type RGB = [number, number, number];
type Token = "bg" | "fg" | "muted" | "accent" | "accent-2" | "red";

/** A colour of the current theme as 0..255 RGB, for canvas and WebGL (styles/themes.css). */
export function themeColor(token: Token): RGB {
  // the CSS minifier shortens #ffffff to #fff
  const hex = getComputedStyle(document.documentElement).getPropertyValue(`--t-${token}`).trim().slice(1);
  const n = parseInt(hex.length === 3 ? hex.replace(/./g, "$&$&") : hex, 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
export const mixRgb = (a: RGB, b: RGB, t = 0.5) => a.map((v, i) => Math.round(v + (b[i] - v) * t)) as RGB;

/** Runs `fn` now and after every theme change; returns the unsubscribe. */
export function onTheme(fn: () => void) {
  fn();
  addEventListener(THEME_EVENT, fn);
  return () => removeEventListener(THEME_EVENT, fn);
}
