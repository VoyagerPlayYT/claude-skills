import { spring } from "remotion";
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
/** value between f0..f1 mapped to v0..v1 with easing, clamped */
export const tween = (f: number, f0: number, f1: number, v0: number, v1: number, e = easeInOut) =>
  lerp(v0, v1, e(clamp((f - f0) / (f1 - f0))));
/** springy pop 0 -> 1 with overshoot */
export const pop = (f: number, start: number, fps = 30) =>
  f < start ? 0 : spring({ frame: f - start, fps, config: { damping: 11, stiffness: 190, mass: 0.7 } });
/** deterministic blink: 0 open .. 1 closed */
export const blink = (f: number, seed = 0) => {
  const period = 96 + ((seed * 53) % 40);
  const t = (f + seed * 37) % period;
  return t < 6 ? Math.sin((t / 6) * Math.PI) : 0;
};
export const breath = (f: number, seed = 0) => Math.sin((f / 30) * Math.PI * 2 * 0.33 + seed);
/** pseudo speech: mouth openness 0..1 */
export const talk = (f: number, seed = 0) => {
  const a = Math.abs(Math.sin(f * 0.55 + seed)) * 0.7 + Math.abs(Math.sin(f * 0.23 + seed * 2)) * 0.3;
  const gap = Math.sin(f * 0.09 + seed) > 0.75 ? 0 : 1; // short pauses between words
  return a * gap;
};

/** smooth 1D value noise in [-1,1] */
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const vnoise = (x: number) => {
  const i = Math.floor(x), f = x - i;
  const u = f * f * (3 - 2 * f);
  return (hash(i) * (1 - u) + hash(i + 1) * u) * 2 - 1;
};
/** stepped value that holds then eases to a new random value (for glances) */
export const glance = (f: number, seed = 0, every = 45) => {
  const i = Math.floor((f + seed * 17) / every), p = ((f + seed * 17) % every) / every;
  const a = hash(i * 3.1 + seed) * 2 - 1, b = hash((i + 1) * 3.1 + seed) * 2 - 1;
  return p < 0.85 ? a : a + (b - a) * ((p - 0.85) / 0.15);
};
