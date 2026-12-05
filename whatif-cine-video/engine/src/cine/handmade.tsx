/* Hand-made animation toolkit for the "cine" style — use it in every scene so the video never looks "plastic" AND never breaks physics.
   SAFE BUILDING BLOCKS (use them instead of hand-placing things — they make the classic mistakes impossible):
   HMan         character, smooth 24 fps, optional pale wall shadow. No boil, no twos (they read as "shaking").
   SitMan       character that sits — ALWAYS with a seat under it (chair / stool / bench / sofa). Never put POSES.sit on a bare HMan.
   HeldProp     anything in a hand: positioned from the pose (handPos), rests ON the hand, follows it.
   BigPalm      an enlarged open palm for a giant: the wrist is exactly at the stick hand, so it is never detached.
   Floor        visible floor strip + contact shadows under every foot, when the background has parallax.
   Appear       organic entrance/exit for people, props and labels (pop / rise / drop / fade). Nothing pops in on a hard frame.
   handPos      world position of a hand for a pose.
   camShake     decaying hits only (real impacts); no constant jitter
   Flare        lens flare when a light crosses the lens
   Bokeh        out-of-focus lights over a blurred background
   CloudBand    soft drifting clouds / fog bands (parallax layers)
   EyeV2        giant eye: lid with overshoot, wet shading, window catch-light, pupil size
   Steam        steam curls over a mug / pot
   Reference: src/project/grow10/ (v3, after the client's review). Run tools/lint_scenes.py before every render. */
import React from "react";
import { random } from "remotion";
import { Birds } from "../fx/Fx";
import { clamp, vnoise } from "../lib/anim";
import { sease } from "../v3/kit";
import { CineMan } from "./CineTest";
export { Birds };
/** soft blurs and light-beam gradients used by CloudBand / Flare-style lights; put inside every <svg>/<Live> that uses them */
export const HMDefs: React.FC = () => (
  <defs>
    <filter id="gSoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18" /></filter>
    <filter id="gSoft6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
    <linearGradient id="gBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#eef4ff" stopOpacity={0.55} /><stop offset="1" stopColor="#eef4ff" stopOpacity={0} /></linearGradient>
    <linearGradient id="gWarmBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd9a0" stopOpacity={0.55} /><stop offset="1" stopColor="#ffd9a0" stopOpacity={0.02} /></linearGradient>
  </defs>
);

/** characters are drawn on twos (12 fps) while the camera stays smooth at 24 */
export const two = (f: number, t: number) => ({ f2: f, t2: t });
/** DISABLED: viewers read line boil as "characters shaking". Kept as a pass-through so old code using url(#boil) still renders. */
export const BoilDefs: React.FC<{ f: number; amt?: number }> = () => (
  <defs>
    <filter id="boil" x="-5%" y="-5%" width="110%" height="110%">
      <feOffset dx={0} dy={0} />
    </filter>
    <filter id="toShadow"><feColorMatrix type="matrix" values="0 0 0 0 0.02  0 0 0 0 0.02  0 0 0 0 0.06  0 0 0 0.55 0" /><feGaussianBlur stdDeviation="5" /></filter>
  </defs>
);
export const camShake = (t: number, hits: [number, number][]) => {
  let x = 0, y = 0;
  for (const [h, a] of hits) { const d = t - h; if (d >= 0 && d < 0.5) { const k = (1 - d / 0.5) ** 2 * a; x += Math.sin(d * 95) * k; y += Math.cos(d * 83) * k; } }
  return { x: x * 0.5, y: y * 0.5 }; // only real impacts shake the frame, at half strength; no constant handheld jitter
};
export const Flare: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => k <= 0.01 ? null : (
  <svg style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }} width={1920} height={1080}>
    <defs><radialGradient id="flr"><stop offset="0" stopColor="#fff" stopOpacity={1} /><stop offset="1" stopColor="#bcd6ff" stopOpacity={0} /></radialGradient></defs>
    <circle cx={x} cy={y} r={260 * k} fill="url(#flr)" opacity={0.8 * k} />
    <rect x={x - 900 * k} y={y - 2} width={1800 * k} height={4} fill="#cfe2ff" opacity={0.6 * k} />
    {[0.35, 0.6, 1.25, 1.6].map((s, i) => { const fx = x + (960 - x) * 2 * s, fy = y + (540 - y) * 2 * s; return <circle key={i} cx={fx} cy={fy} r={[40, 18, 70, 26][i] * k} fill={["#ffcf86", "#9fc4ff", "#ff9fc0", "#ffffff"][i]} opacity={0.18 * k} />; })}
  </svg>
);
export const Bokeh: React.FC<{ f: number; n?: number; seed?: string }> = ({ f, n = 26, seed = "bk" }) => (
  <svg style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }} width={1920} height={1080}>
    {Array.from({ length: n }, (_, i) => { const x = random(`${seed}x${i}`) * 1920 + Math.sin(f * 0.01 + i) * 20, y = random(`${seed}y${i}`) * 1080, r = 20 + random(`${seed}r${i}`) * 60;
      return <circle key={i} cx={x} cy={y} r={r} fill={random(`${seed}c${i}`) < 0.7 ? "#ffcf86" : "#9fc4ff"} opacity={0.08 + 0.08 * Math.sin(f * 0.05 + i)} />; })}
  </svg>
);
/** soft drifting cloud band */
export const CloudBand: React.FC<{ f: number; y: number; w?: number; speed?: number; o?: number; seed?: number; color?: string }> = ({ f, y, w = 2600, speed = 0.8, o = 0.35, seed = 1, color = "#b8c4e8" }) => (
  <g filter="url(#gSoft)">
    {Array.from({ length: 9 }, (_, i) => { const x = ((random(`cb${seed}${i}`) * w + f * speed * (0.7 + random(`cs${seed}${i}`) * 0.6)) % (w + 600)) - 600;
      return <ellipse key={i} cx={x} cy={y + (random(`cy${seed}${i}`) - 0.5) * 80} rx={180 + random(`cr${seed}${i}`) * 220} ry={40 + random(`ch${seed}${i}`) * 40} fill={color} opacity={o} />; })}
  </g>
);
/** the giant's eye, with lid, wet shading, window catch-light */
export const EyeV2: React.FC<{ x: number; y: number; r: number; lid: number; pupil: number; look: { x: number; y: number } }> = ({ x, y, r, lid, pupil, look }) => {
  const rx = r * 0.17, ry = r * 0.21;
  const eye = (cx: number, id: string) => (
    <g>
      <defs>
        <radialGradient id={`ew${id}`} cx="0.42" cy="0.38" r="0.7"><stop offset="0" stopColor="#fbf7ee" /><stop offset="0.75" stopColor="#e6dfd2" /><stop offset="1" stopColor="#b9b2a8" /></radialGradient>
        <clipPath id={`ec${id}`}><ellipse cx={cx} cy={y} rx={rx} ry={ry} /></clipPath>
      </defs>
      <ellipse cx={cx} cy={y} rx={rx} ry={ry} fill={`url(#ew${id})`} />
      <g clipPath={`url(#ec${id})`}>
        <circle cx={cx + look.x * rx * 0.45} cy={y + look.y * ry * 0.4} r={rx * 0.56 * pupil} fill="#141218" />
        {/* window catch-light: four tiny panes */}
        {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j], k) => <rect key={k} x={cx + look.x * rx * 0.45 - rx * 0.3 + i * rx * 0.13} y={y + look.y * ry * 0.4 - ry * 0.3 + j * rx * 0.13} width={rx * 0.11} height={rx * 0.11} fill="#ffe8bf" opacity={0.9} />)}
        <path d={`M ${cx - rx * 0.7} ${y + ry * 0.55} Q ${cx} ${y + ry * 0.8} ${cx + rx * 0.7} ${y + ry * 0.5}`} stroke="#fff" strokeWidth={rx * 0.05} fill="none" opacity={0.5} />
        {/* the lid comes down from above */}
        <rect x={cx - rx * 1.2} y={y - ry * 1.3} width={rx * 2.4} height={ry * 2.3 * clamp(lid, 0, 1.05)} fill="#121016" />
        <path d={`M ${cx - rx * 1.2} ${y - ry * 1.3 + ry * 2.3 * clamp(lid, 0, 1.05)} Q ${cx} ${y - ry * 1.3 + ry * 2.3 * clamp(lid, 0, 1.05) + ry * 0.25} ${cx + rx * 1.2} ${y - ry * 1.3 + ry * 2.3 * clamp(lid, 0, 1.05)}`} fill="#121016" />
      </g>
    </g>
  );
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#121016" />
      <circle cx={x} cy={y} r={r} fill="none" stroke="#9fc4ff" strokeWidth={r * 0.012} opacity={0.6} />
      {eye(x - r * 0.28, "l")}{eye(x + r * 0.28, "r")}
      <path d={`M ${x - r * 0.42} ${y - ry * 1.45 - (1 - lid) * ry * 0.15} q ${rx * 0.9} ${-ry * 0.25} ${rx * 1.8} 0`} stroke="#0a090c" strokeWidth={r * 0.02} fill="none" opacity={0.0} />
    </g>
  );
};


export const Steam: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g opacity={0.35}>{[0, 1, 2].map((i) => { const p = (t * 0.45 + i / 3) % 1; return <path key={i} d={`M ${x + i * 8} ${y - p * 120} q ${12 + Math.sin(t * 3 + i) * 10} -22 0 -44 q -12 -22 0 -44`} stroke="#e9eef8" strokeWidth={5} fill="none" opacity={1 - p} strokeLinecap="round" />; })}</g>
);

/* ---------------------------------------------------------------- default-on wrappers: use these instead of bare CineMan / Shell */
type CMProps = React.ComponentProps<typeof CineMan>;
/** CineMan drawn by hand: poses and blinks on twos, line boil, optional soft cast shadow on a wall.
    Pass the GLOBAL frame as `frame` and global seconds as `t`; the pose you pass should be computed from `two(f, t).t2`. */
export const HMan: React.FC<CMProps & { t?: number; boil?: number; shadow?: { dx: number; dy: number; skew: number; o?: number } }> = ({ boil = 0, shadow, t, ...p }) => {
  // line boil, cheap version: a sub-pixel wobble re-seeded every 2 frames (a displacement filter on big characters is ~4x slower to render)
  const f2 = p.frame, k = Math.floor(p.frame / 2) + p.id.length * 7;
  const j = (n: number) => (random(`hb${p.id}${k}${n}`) - 0.5) * 2;
  const wob = boil === 0 ? undefined : `translate(${j(1) * boil * 0.35} ${j(2) * boil * 0.35}) rotate(${j(3) * boil * 0.12} ${p.x} ${p.y - 300 * p.scale})`;
  return (
    <g>
      {shadow && <g opacity={(shadow.o ?? 1) * 0.26} transform={`translate(${p.x + shadow.dx} ${p.y + shadow.dy}) skewX(${shadow.skew}) translate(${-p.x} ${-p.y})`} style={{ filter: "brightness(0)" }}><CineMan {...p} id={`${p.id}sh`} frame={f2} rim="none" /></g>}
      <g transform={wob}><CineMan {...p} frame={f2} /></g>
    </g>
  );
};
/** time on twos for poses: poseAt(twoT(f, t), keys) */
export const twoT = (_f: number, t: number) => t; // smooth motion (twos looked like shaking)

/* ---------------------------------------------------------------- screen-space life overlays (put before <Grade>) */
/** glowing fireflies / sparks drifting (warm by default) */
export const Fireflies: React.FC<{ f: number; n?: number; color?: string; seed?: string; y0?: number; y1?: number }> = ({ f, n = 18, color = "#ffe08a", seed = "ff", y0 = 300, y1 = 1000 }) => (
  <svg style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }} width={1920} height={1080}>
    {Array.from({ length: n }, (_, i) => { const x = (random(`${seed}x${i}`) * 1920 + Math.sin(f * 0.02 + i) * 60 + f * 0.3) % 1920, y = y0 + random(`${seed}y${i}`) * (y1 - y0) + Math.cos(f * 0.025 + i * 2) * 30;
      const o = 0.3 + 0.7 * Math.max(0, Math.sin(f * 0.08 + i * 1.7));
      return <g key={i}><circle cx={x} cy={y} r={3} fill={color} opacity={o} /><circle cx={x} cy={y} r={14} fill={color} opacity={o * 0.18} /></g>; })}
  </svg>
);
/** embers rising (fire) */
export const Embers: React.FC<{ f: number; n?: number; x0?: number; x1?: number }> = ({ f, n = 40, x0 = 0, x1 = 1920 }) => (
  <svg style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }} width={1920} height={1080}>
    {Array.from({ length: n }, (_, i) => { const p = ((f * (0.004 + random(`em${i}`) * 0.006)) + random(`eo${i}`)) % 1; const x = x0 + random(`ex${i}`) * (x1 - x0) + Math.sin(f * 0.07 + i) * 30;
      return <circle key={i} cx={x} cy={1100 - p * 1150} r={1.5 + random(`er${i}`) * 3} fill={i % 3 ? "#ffb04a" : "#ff6a2a"} opacity={(1 - p) * 0.9} />; })}
  </svg>
);
/** a band of light sweeping across the frame (passing headlights, a searchlight) */
export const LightSweep: React.FC<{ t: number; at: number; dur?: number; color?: string; a?: number; angle?: number }> = ({ t, at, dur = 1.2, color = "255,240,200", a = 0.22, angle = 100 }) => {
  const k = (t - at) / dur; if (k < 0 || k > 1) return null;
  const p = -30 + k * 160;
  return <div style={{ position: "absolute", inset: 0, background: `linear-gradient(${angle}deg, rgba(${color},0) ${p - 18}%, rgba(${color},${a}) ${p}%, rgba(${color},0) ${p + 18}%)`, mixBlendMode: "screen" }} />;
};
/** flickering practical light: returns 0..1 darkness to overlay */
export const flicker = (t: number, at: number, len = 0.35) => (t > at && t < at + len ? (Math.floor((t - at) * 40) % 3 === 0 ? 0.55 : 0.15) : 0);
/** shooting star across the sky */
export const ShootingStar: React.FC<{ t: number; at: number; x?: number; y?: number }> = ({ t, at, x = 1500, y = 160 }) => {
  const k = (t - at) / 0.8; if (k < 0 || k > 1) return null;
  const px = x - k * 700, py = y + k * 260;
  return <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><line x1={px} y1={py} x2={px + 180} y2={py - 67} stroke="#fff" strokeWidth={3} opacity={1 - k} strokeLinecap="round" /><circle cx={px} cy={py} r={4} fill="#fff" opacity={1 - k} /></svg>;
};

/* ---------------------------------------------------------------- organic entrances (nothing pops in on a hard frame) */
import { sease as _sease, easeOutBack as _eob } from "../v3/kit";
/** 0→1 eased entrance progress */
export const ap = (t: number, at: number, d = 0.5) => _sease(clamp((t - at) / d));
/** wrap anything that appears mid-shot: "pop" = scale up with a soft overshoot, "rise" = slides up from below, "drop" = falls in from above, "fade" = opacity only.
    (x, y) is the pivot / ground point of the object. Before `at` nothing is drawn. Also supports an exit via `out`. */
export const Appear: React.FC<{ t: number; at: number; d?: number; x?: number; y?: number; mode?: "pop" | "rise" | "drop" | "fade"; out?: number; children: React.ReactNode }> = ({ t, at, d = 0.5, x = 0, y = 0, mode = "pop", out, children }) => {
  if (t < at) return null;
  const k = clamp((t - at) / d), o = _sease(clamp(k * 1.6)) * (out !== undefined ? 1 - _sease(clamp((t - out) / 0.4)) : 1);
  if (o <= 0.001) return null;
  let tr = "";
  if (mode === "pop") { const s = 0.55 + 0.45 * _eob(k, 1.6); tr = `translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`; }
  if (mode === "rise") tr = `translate(0 ${(1 - _sease(k)) * 60})`;
  if (mode === "drop") tr = `translate(0 ${-(1 - _sease(k)) * 60})`;
  return <g opacity={o} transform={tr || undefined}>{children}</g>;
};

/* ---------------------------------------------------------------- physics-safe building blocks */
const _rad = (d: number) => (d * Math.PI) / 180;
/** world position of a hand for a pose (same maths as the Stickman rig). Pass pose.drop as `drop` for sitting / kneeling poses. */
export const handPos = (x: number, y: number, s: number, arm: [number, number], side: "L" | "R", drop = 0) => {
  const sx = side === "L" ? -46 : 46, sy = -372 + drop;
  const ex = sx + Math.sin(_rad(arm[0])) * 84, ey = sy + Math.cos(_rad(arm[0])) * 84;
  const hx = ex + Math.sin(_rad(arm[0] + arm[1])) * 80, hy = ey + Math.cos(_rad(arm[0] + arm[1])) * 80;
  return { x: x + hx * s, y: y + hy * s };
};
/** a real seat under a character in POSES.sit(dir). Same x, y (ground) and scale as the character; drawn before it.
    kind: chair (with back), stool / bench (no back), sofa (wide, soft). */
export const SeatChair: React.FC<{ x: number; y: number; s: number; dir?: number; color?: string; back?: boolean; kind?: "chair" | "stool" | "bench" | "sofa" }> = ({ x, y, s, dir = 1, color = "#5a3a2a", back, kind = "chair" }) => {
  const seatY = y - 86 * s, cx = x + 34 * s * dir, w = (kind === "bench" ? 260 : kind === "sofa" ? 320 : 150) * s, bx = x - dir * 58 * s;
  const hasBack = back ?? (kind === "chair" || kind === "sofa");
  if (kind === "sofa") return (
    <g><rect x={cx - w / 2} y={y - 330 * s} width={w} height={250 * s} rx={30 * s} fill={color} /><rect x={cx - w / 2} y={seatY} width={w} height={86 * s} rx={18 * s} fill={color} /><rect x={cx - w / 2} y={seatY} width={w} height={14 * s} rx={7 * s} fill="#fff" opacity={0.1} /></g>
  );
  const leg = (lx: number) => <rect x={lx - 6 * s} y={seatY} width={12 * s} height={y - seatY} fill={color} />;
  return (
    <g>
      {hasBack && <rect x={bx - 9 * s} y={y - 330 * s} width={18 * s} height={254 * s} rx={6 * s} fill={color} />}
      {hasBack && <rect x={bx - (dir > 0 ? 9 : 40) * s} y={y - 330 * s} width={49 * s} height={70 * s} rx={10 * s} fill={color} />}
      {leg(cx - w / 2 + 12 * s)}{leg(cx + w / 2 - 12 * s)}
      <rect x={cx - w / 2} y={seatY} width={w} height={16 * s} rx={5 * s} fill={color} />
      <rect x={cx - w / 2} y={seatY} width={w} height={4 * s} fill="#fff" opacity={0.12} />
    </g>
  );
};
/** a sitting character that cannot be drawn without its seat. pose must be a POSES.sit(dir)-based pose. */
export const SitMan: React.FC<React.ComponentProps<typeof HMan> & { dir: number; seat?: "chair" | "stool" | "bench" | "sofa"; seatColor?: string }> = ({ dir, seat = "chair", seatColor, ...p }) => (
  <g><SeatChair x={p.x} y={p.y} s={p.scale} dir={dir} kind={seat} color={seatColor} /><HMan {...p} /></g>
);
/** a prop held in a hand: children are drawn with (0,0) = the hand. Use `lift` to make the object rest ON the palm (its bottom at the hand). */
export const HeldProp: React.FC<{ x: number; y: number; scale: number; pose: { armL: [number, number]; armR: [number, number]; drop?: number }; side?: "L" | "R"; rot?: number; lift?: number; children: React.ReactNode }> = ({ x, y, scale, pose, side = "R", rot = 0, lift = 0, children }) => {
  const arm = side === "L" ? pose.armL : pose.armR, h = handPos(x, y, scale, arm, side, pose.drop ?? 0);
  return <g transform={`translate(${h.x} ${h.y - lift}) rotate(${rot})`}>{children}</g>;
};
/** enlarged open palm for a giant (a raft for tiny people). Put it at handPos(...) of the SAME character: the wrist sits on the stick hand. */
export const BigPalm: React.FC<{ x: number; y: number; s?: number; flip?: boolean; rim?: string }> = ({ x, y, s = 1, flip, rim = "rimWarmR" }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} filter={`url(#${rim})`}>
    <circle cx={0} cy={2} r={11} fill="#121016" />
    <path d="M -6 10 Q -10 -6 14 -8 L 80 -8 Q 92 -8 92 4 L 86 14 Q 46 20 2 16 Z" fill="#121016" />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={78} y={-10 + i * 5} width={30} height={7} rx={3.5} fill="#121016" transform={`rotate(${-10 + i * 6} 78 0)`} />)}
    <rect x={10} y={-26} width={9} height={22} rx={4.5} fill="#121016" transform="rotate(-25 14 -6)" />
  </g>
);
/** visible ground for characters when the baked background moves with parallax: a floor strip from `y` down + contact shadows under feet. */
export const Floor: React.FC<{ y: number; x0?: number; x1?: number; color?: string; line?: string; feet?: { x: number; w?: number }[] }> = ({ y, x0 = -1000, x1 = 3000, color = "#15171e", line = "#3a3e4a", feet = [] }) => (
  <g><rect x={x0} y={y} width={x1 - x0} height={900} fill={color} /><rect x={x0} y={y} width={x1 - x0} height={4} fill={line} />
    {feet.map((f, i) => <ellipse key={i} cx={f.x} cy={y + 3} rx={f.w ?? 40} ry={(f.w ?? 40) * 0.17} fill="#000" opacity={0.42} />)}</g>
);
