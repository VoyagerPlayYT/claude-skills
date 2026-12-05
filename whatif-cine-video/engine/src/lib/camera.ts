import { easeInOut, lerp, clamp } from "./anim";
export type Cam = { x: number; y: number; z: number };
export type CamKey = Cam & { f: number };
export const camAt = (f: number, keys: CamKey[], shake?: { f: number; amp: number }[]): Cam => {
  let c: Cam = keys[0];
  if (f >= keys[keys.length - 1].f) c = keys[keys.length - 1];
  else for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (f >= a.f && f < b.f) {
      const t = easeInOut((f - a.f) / (b.f - a.f));
      c = { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(a.z, b.z, t) };
    }
  }
  let sx = 0, sy = 0;
  for (const s of shake ?? []) {
    const d = f - s.f;
    if (d >= 0 && d < 12) { const k = (1 - d / 12) * s.amp; sx += Math.sin(d * 2.7) * k; sy += Math.cos(d * 3.3) * k; }
  }
  return { x: c.x + sx, y: c.y + sy, z: c.z };
};
export const worldTransform = (c: Cam) => `translate(960 540) scale(${c.z}) translate(${-c.x} ${-c.y})`;
export const project = (c: Cam, wx: number, wy: number) => ({ x: (wx - c.x) * c.z + 960, y: (wy - c.y) * c.z + 540 });
export { clamp };
