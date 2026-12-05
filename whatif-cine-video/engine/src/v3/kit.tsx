/* v3 toolkit: smooth camera keys, world-anchored tags with proper in/out animation, title words, wheel, props */
import React from "react";
import { Cam, FONT } from "../v2/core";
import { TAG, TagColor } from "../hud/Hud";
import { clamp } from "../lib/anim";

/** sine ease: gentle start and stop, peak speed only ~1.57x average (no snappy middle) */
export const sease = (k: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(k));
export const easeOutBack = (k: number, o = 1.25) => { const c = o + 1; const x = clamp(k) - 1; return 1 + c * x * x * x + o * x * x; };
export const smooth = (t: number, t0: number, t1: number) => sease((t - t0) / Math.max(1e-6, t1 - t0));
/** value that eases a->b between t0..t1 */
export const ramp = (t: number, t0: number, t1: number, a: number, b: number) => a + (b - a) * smooth(t, t0, t1);

/** camera from keys [time, cam]; every segment eases in and out, so the camera never jerks */
export const camKeys = (t: number, keys: [number, Cam][]): Cam => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, a] = keys[i], [t1, b] = keys[i + 1];
    if (t <= t1) {
      const e = sease((t - t0) / Math.max(1e-6, t1 - t0));
      return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, z: a.z + (b.z - a.z) * e, r: (a.r ?? 0) + ((b.r ?? 0) - (a.r ?? 0)) * e };
    }
  }
  return keys[keys.length - 1][1];
};

/* ---------------------------------------------------------------- tags */
/** lifecycle of a tag: grows in with a soft overshoot, letters reveal one by one, leaves upward with a fade */
export const tagState = (t: number, tin: number, tout: number) => {
  if (t < tin || t > tout + 0.4) return null;
  const ki = clamp((t - tin) / 0.42), ko = clamp((t - tout) / 0.32);
  return { scale: (0.55 + 0.45 * easeOutBack(ki)) * (1 - 0.12 * sease(ko)), op: clamp(ki * 2.5) * (1 - sease(ko)), dy: -26 * sease(ko) + (1 - sease(ki)) * 22, k: t - tin };
};
const Letters: React.FC<{ text: string; k: number }> = ({ text, k }) => (
  <>{Array.from(text).map((ch, i) => {
    const a = clamp((k - 0.02 - i * 0.026) / 0.14);
    return <span key={i} style={{ display: "inline-block", opacity: a, transform: `translateY(${(1 - sease(a)) * 0.35}em)`, whiteSpace: "pre" }}>{ch}</span>;
  })}</>
);
const TagBox: React.FC<{ text: string; color: TagColor; size: number; k: number; arrow?: boolean }> = ({ text, color, size: s, k, arrow = true }) => {
  const c = TAG[color];
  return (
    <>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: s, color: c.fg, letterSpacing: s * 0.02, lineHeight: 1, whiteSpace: "nowrap",
        padding: `${s * 0.24}px ${s * 0.46}px ${s * 0.18}px`, borderRadius: s * 0.32, background: "rgba(20,22,30,0.9)", border: `${Math.max(3, s * 0.09)}px solid ${c.fg}`,
        boxShadow: `0 0 ${s * 0.6}px ${c.glow}, 0 ${s * 0.14}px ${s * 0.32}px rgba(0,0,0,0.45)`, textShadow: `0 0 ${s * 0.35}px ${c.glow}` }}>
        <Letters text={text} k={k} />
      </div>
      {arrow && <div style={{ width: 0, height: 0, margin: "0 auto", borderLeft: `${s * 0.22}px solid transparent`, borderRight: `${s * 0.22}px solid transparent`, borderTop: `${s * 0.24}px solid ${c.fg}` }} />}
    </>
  );
};
/** tag in WORLD units — put it inside a <Layer p={1}>; it moves with the scene and stays over its owner */
export const WTag: React.FC<{ t: number; x: number; y: number; text: string; color: TagColor; tin: number; tout: number; size?: number; tilt?: number }> = ({ t, x, y, text, color, tin, tout, size = 34, tilt = 0 }) => {
  const st = tagState(t, tin, tout); if (!st) return null;
  const bob = Math.sin((t - tin) * 2.2) * 3;
  return (
    <div style={{ position: "absolute", left: x, top: y + st.dy + bob, transform: `translate(-50%, -100%) rotate(${tilt}deg) scale(${st.scale})`, transformOrigin: "50% 100%", opacity: st.op }}>
      <TagBox text={text} color={color} size={size} k={st.k} />
    </div>
  );
};
/** screen-space tag (titles, clocks) */
export const STag: React.FC<{ t: number; x: number; y: number; text: string; color: TagColor; tin: number; tout: number; size?: number; tilt?: number; arrow?: boolean }> = ({ t, x, y, text, color, tin, tout, size = 60, tilt = 0, arrow = false }) => {
  const st = tagState(t, tin, tout); if (!st) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y + st.dy, transform: `translate(-50%, -50%) rotate(${tilt}deg) scale(${st.scale})`, opacity: st.op }}>
      <TagBox text={text} color={color} size={size} k={st.k} arrow={arrow} />
    </div>
  );
};

/* ---------------------------------------------------------------- title words: each word drops in on its spoken beat */
export const TitleWord: React.FC<{ t: number; tin: number; text: string; size: number; color?: string; y: number; stroke?: string; tout?: number }> = ({ t, tin, text, size, color = "#fff", y, stroke = "rgba(40,16,60,0.85)", tout = 999 }) => {
  if (t < tin) return null;
  const k = clamp((t - tin) / 0.5), ko = clamp((t - tout) / 0.4);
  const sc = 0.4 + 0.6 * easeOutBack(k, 1.6);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y - (1 - sease(k)) * 60, textAlign: "center", opacity: clamp(k * 3) * (1 - ko), transform: `scale(${sc})`, transformOrigin: "50% 60%" }}>
      <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, color, letterSpacing: size * 0.01, WebkitTextStroke: `${size * 0.06}px ${stroke}`, paintOrder: "stroke",
        textShadow: `0 ${size * 0.08}px 0 rgba(30,10,40,0.55), 0 0 ${size * 0.5}px rgba(255,200,90,0.35)` }}>{text}</span>
    </div>
  );
};

/* ---------------------------------------------------------------- wheel of powers */
export const POWERS: [string, string][] = [["ОГОНЬ", "#F2702A"], ["ЛЁД", "#7CC4F2"], ["ПОЛЁТ", "#5CC48A"], ["СИЛА", "#E8454F"], ["ВОДА", "#4F86D9"], ["ВЕТЕР", "#9ED0C2"], ["ТОК", "#F2C14E"], ["ВРЕМЯ", "#B07AD9"]];
/** angle where segment i sits under the top pointer */
export const wheelAngle = (t: number, t0: number, t1: number, finalIdx: number, turns = 4) => {
  const seg = 360 / POWERS.length, target = turns * 360 + (360 - finalIdx * seg);
  if (t < t0) return 0;
  const k = clamp((t - t0) / (t1 - t0));
  return target * (1 - Math.pow(1 - k, 3)); // fast start, long gentle slow-down to a full stop
};
export const Wheel: React.FC<{ x: number; y: number; r: number; angle: number; glow: number; f: number }> = ({ x, y, r, angle, glow, f }) => {
  const n = POWERS.length, seg = (2 * Math.PI) / n;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r * 1.18} fill="#ffe7a6" opacity={0.12 + glow * 0.25} filter="url(#soft30)" />
      <circle r={r + 26} fill="#2a2140" stroke="#f2c14e" strokeWidth={10} />
      {Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; const on = (Math.floor(f / 4) + i) % 2 === 0;
        return <circle key={i} cx={Math.cos(a) * (r + 13)} cy={Math.sin(a) * (r + 13)} r={6} fill={on ? "#fff4c4" : "#8a6a3a"} />; })}
      <g transform={`rotate(${angle})`}>
        {POWERS.map(([name, col], i) => {
          const a0 = -Math.PI / 2 - seg / 2 + i * seg, a1 = a0 + seg;
          const p = `M 0 0 L ${Math.cos(a0) * r} ${Math.sin(a0) * r} A ${r} ${r} 0 0 1 ${Math.cos(a1) * r} ${Math.sin(a1) * r} Z`;
          const am = (a0 + a1) / 2, deg = (am * 180) / Math.PI + 90;
          return (
            <g key={i}>
              <path d={p} fill={col} stroke="#fff6e0" strokeWidth={5} />
              <path d={p} fill="url(#wheelShine)" opacity={0.35} />
              <text transform={`translate(${Math.cos(am) * r * 0.66} ${Math.sin(am) * r * 0.66}) rotate(${deg})`} textAnchor="middle" dominantBaseline="middle"
                fontFamily={FONT} fontWeight={900} fontSize={r * 0.13} fill="#fff" stroke="rgba(20,14,30,0.55)" strokeWidth={r * 0.02} paintOrder="stroke">{name}</text>
            </g>
          );
        })}
      </g>
      <circle r={r * 0.17} fill="#f2c14e" stroke="#fff6e0" strokeWidth={6} /><circle r={r * 0.07} fill="#8a5a1a" />
      {/* pointer */}
      <path d={`M 0 ${-r + 30} L ${-30} ${-r - 40} L 30 ${-r - 40} Z`} fill="#fff" stroke="#2a2140" strokeWidth={6} strokeLinejoin="round" />
      <defs><radialGradient id="wheelShine" cx="0.5" cy="0.2" r="0.9"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity={0} /></radialGradient></defs>
    </g>
  );
};

/** thought bubble with a ticking clock face */
export const ClockBubble: React.FC<{ x: number; y: number; p: number; t: number; h: number; m: number; s: number }> = ({ x, y, p, t, h, m, s }) => {
  if (p <= 0.001) return null;
  const sa = (s / 60) * 360, ma = ((m + s / 60) / 60) * 360, ha = (((h % 12) + m / 60) / 12) * 360;
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`} opacity={clamp(p * 2)}>
      <circle cx={-70} cy={150} r={14} fill="#fff" opacity={0.95} /><circle cx={-40} cy={110} r={22} fill="#fff" opacity={0.95} />
      <g transform={`translate(0 ${Math.sin(t * 2) * 6})`}>
        <ellipse rx={150} ry={118} fill="#fff" stroke="#e8dcc6" strokeWidth={6} />
        <circle r={86} fill="#fdf6e7" stroke="#2a2140" strokeWidth={10} />
        {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={Math.sin(a) * 68} y1={-Math.cos(a) * 68} x2={Math.sin(a) * 78} y2={-Math.cos(a) * 78} stroke="#2a2140" strokeWidth={i % 3 ? 4 : 8} strokeLinecap="round" />; })}
        <line x1={0} y1={0} x2={0} y2={-40} stroke="#2a2140" strokeWidth={10} strokeLinecap="round" transform={`rotate(${ha})`} />
        <line x1={0} y1={0} x2={0} y2={-60} stroke="#2a2140" strokeWidth={7} strokeLinecap="round" transform={`rotate(${ma})`} />
        <line x1={0} y1={12} x2={0} y2={-70} stroke="#E8454F" strokeWidth={4} strokeLinecap="round" transform={`rotate(${sa})`} />
        <circle r={8} fill="#E8454F" />
      </g>
    </g>
  );
};

/** framed baby portrait with coloured eyes (for "random, like eye colour") */
export const Portrait: React.FC<{ x: number; y: number; p: number; eye: string; t: number; seed: number; blanket: string }> = ({ x, y, p, eye, t, seed, blanket }) => {
  if (p <= 0.001) return null;
  const blink = (Math.floor(t * 0.7 + seed) % 5 === 0) && ((t * 0.7 + seed) % 1) < 0.08;
  const look = Math.sin(t * 0.9 + seed) * 6;
  return (
    <g transform={`translate(${x} ${y}) rotate(${Math.sin(seed) * 3}) scale(${p})`} opacity={clamp(p * 2)}>
      <rect x={-130} y={-150} width={260} height={300} rx={8} fill="#7a5235" />
      <rect x={-112} y={-132} width={224} height={264} fill="#f3ead6" />
      <rect x={-112} y={-132} width={224} height={264} fill={blanket} opacity={0.25} />
      <rect x={-70} y={60} width={140} height={70} rx={30} fill={blanket} stroke="#F2A65A" strokeWidth={6} />
      <circle cx={0} cy={-10} r={80} fill="#141218" stroke="#F2A65A" strokeWidth={7} />
      {[-30, 30].map((ex) => (
        <g key={ex} transform={`translate(${ex} -18)`}>
          <ellipse rx={22} ry={blink ? 3 : 24} fill="#fff" />
          {!blink && <><circle cx={look * 0.6} cy={2} r={14} fill={eye} /><circle cx={look * 0.6} cy={2} r={6} fill="#141218" /><circle cx={look * 0.6 - 5} cy={-4} r={3.5} fill="#fff" /></>}
        </g>
      ))}
      <path d="M -22 30 Q 0 46 22 30" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  );
};
