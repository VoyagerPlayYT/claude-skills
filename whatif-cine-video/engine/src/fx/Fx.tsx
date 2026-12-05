import React from "react";
import { vnoise } from "../lib/anim";

const rnd = (i: number, k = 0) => { const s = Math.sin(i * 91.7 + k * 47.3 + 13.1) * 43758.5453; return s - Math.floor(s); };

/** Drifting soft clouds. y range, speed in px/frame. Wraps across [x0, x1]. */
export const Clouds: React.FC<{ f: number; n?: number; y0?: number; y1?: number; x0?: number; x1?: number; speed?: number; top?: string; under?: string; opacity?: number; seed?: number }> = ({ f, n = 6, y0 = 80, y1 = 380, x0 = -400, x1 = 2400, speed = 0.35, top = "#6d6490", under = "#e9a9aa", opacity = 0.65, seed = 1 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const w = 380 + rnd(i, seed) * 620, h = 16 + rnd(i, seed + 1) * 30;
      const span = x1 - x0 + w;
      const sp = speed * (0.6 + rnd(i, seed + 2) * 0.8);
      const x = x0 + ((rnd(i, seed + 3) * span + f * sp) % span) - w;
      const y = y0 + rnd(i, seed + 4) * (y1 - y0);
      const o = opacity * (0.6 + rnd(i, seed + 5) * 0.4);
      return (
        <g key={i} opacity={o}>
          <path d={`M ${x} ${y + h} Q ${x + w * 0.18} ${y - h * 0.6} ${x + w * 0.42} ${y + h * 0.2} Q ${x + w * 0.62} ${y - h * 0.9} ${x + w * 0.8} ${y + h * 0.3} Q ${x + w * 0.92} ${y} ${x + w} ${y + h} Z`} fill={top} />
          <path d={`M ${x + w * 0.06} ${y + h} L ${x + w * 0.96} ${y + h} L ${x + w * 0.9} ${y + h + 5} L ${x + w * 0.1} ${y + h + 5} Z`} fill={under} />
        </g>
      );
    })}
  </g>
);

export const Stars: React.FC<{ f: number; n?: number; w?: number; h?: number; seed?: number; color?: string }> = ({ f, n = 90, w = 1920, h = 700, seed = 2, color = "#fff" }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(f * (0.05 + rnd(i, seed) * 0.12) + i));
      return <circle key={i} cx={rnd(i, seed + 1) * w} cy={rnd(i, seed + 2) * h} r={0.8 + rnd(i, seed + 3) * 1.8} fill={color} opacity={tw * 0.9} />;
    })}
  </g>
);

/** Floating dust motes inside a light beam region */
export const Dust: React.FC<{ f: number; x: number; y: number; w: number; h: number; n?: number; color?: string }> = ({ f, x, y, w, h, n = 40, color = "#ffe9c4" }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const px = x + ((rnd(i, 1) * w + f * (0.15 + rnd(i, 2) * 0.3) + vnoise(f * 0.01 + i) * 30) % w);
      const py = y + ((rnd(i, 3) * h - f * (0.1 + rnd(i, 4) * 0.2)) % h + h) % h;
      return <circle key={i} cx={px} cy={py} r={1 + rnd(i, 5) * 2.2} fill={color} opacity={0.25 + 0.5 * (0.5 + 0.5 * Math.sin(f * 0.07 + i))} />;
    })}
  </g>
);

/** Slanted light rays from a window, gently breathing */
export const Rays: React.FC<{ f: number; from: { x: number; y: number; w: number }; to: { x: number; y: number; w: number }; n?: number; color?: string; opacity?: number }> = ({ f, from, to, n = 4, color = "#ffe2b0", opacity = 0.18 }) => (
  <g style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: n }, (_, i) => {
      const a = i / n, b = (i + 0.55) / n;
      const o = opacity * (0.7 + 0.3 * Math.sin(f * 0.03 + i * 1.7));
      return <polygon key={i} fill={color} opacity={o}
        points={`${from.x + from.w * a},${from.y} ${from.x + from.w * b},${from.y} ${to.x + to.w * b},${to.y} ${to.x + to.w * a},${to.y}`} />;
    })}
  </g>
);

export const Rain: React.FC<{ f: number; x?: number; y?: number; w?: number; h?: number; n?: number; slant?: number; opacity?: number }> = ({ f, x = -100, y = -100, w = 2120, h = 1300, n = 160, slant = 0.22, opacity = 0.45 }) => (
  <g opacity={opacity}>
    {Array.from({ length: n }, (_, i) => {
      const sp = 26 + rnd(i, 7) * 14, len = 26 + rnd(i, 8) * 24;
      const py = y + ((rnd(i, 9) * h + f * sp) % h);
      const px = x + ((rnd(i, 10) * w + py * slant) % w);
      return <line key={i} x1={px} y1={py} x2={px - len * slant} y2={py - len} stroke="#cfd8ff" strokeWidth={2} strokeLinecap="round" />;
    })}
  </g>
);

/** Grass tuft that sways in wind */
export const Tuft: React.FC<{ f: number; x: number; y: number; s?: number; color?: string; seed?: number; wind?: number }> = ({ f, x, y, s = 1, color = "#3d4a37", seed = 0, wind = 1 }) => {
  const k = (vnoise(f * 0.03 + seed * 3.1 + x * 0.002) * 0.6 + Math.sin(f * 0.07 + x * 0.01) * 0.4) * 9 * wind;
  return <path transform={`translate(${x} ${y}) scale(${s}) skewX(${k})`} d="M -16 0 L -10 -22 L -4 -4 L 0 -30 L 5 -5 L 12 -24 L 16 0 Z" fill={color} />;
};

/** Round tree with swaying crown and fluttering leaf dots */
export const Tree: React.FC<{ f: number; x: number; y: number; s?: number; c1?: string; c2?: string; trunk?: string; seed?: number; wind?: number }> = ({ f, x, y, s = 1, c1 = "#5f7a4c", c2 = "#7f9a5e", trunk = "#4a3830", seed = 0, wind = 1 }) => {
  const sway = (vnoise(f * 0.02 + seed) * 0.6 + Math.sin(f * 0.05 + seed) * 0.4) * 3 * wind;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -10 0 L -6 -120 L 6 -120 L 10 0 Z" fill={trunk} />
      <g transform={`rotate(${sway} 0 -110)`}>
        <circle cx={0} cy={-190} r={95} fill={c1} />
        <circle cx={-60} cy={-150} r={60} fill={c1} />
        <circle cx={62} cy={-150} r={58} fill={c1} />
        <circle cx={-20} cy={-225} r={58} fill={c2} opacity={0.85} />
        <circle cx={40} cy={-200} r={40} fill={c2} opacity={0.7} />
        {Array.from({ length: 10 }, (_, i) => (
          <ellipse key={i} cx={-70 + rnd(i, seed) * 140 + Math.sin(f * 0.15 + i) * 3} cy={-260 + rnd(i, seed + 1) * 140} rx={7} ry={4}
            transform={`rotate(${Math.sin(f * 0.2 + i * 2) * 30} ${-70 + rnd(i, seed) * 140} ${-260 + rnd(i, seed + 1) * 140})`} fill={c2} />
        ))}
      </g>
    </g>
  );
};

/** Flock of birds crossing */
export const Birds: React.FC<{ f: number; start: number; y: number; n?: number; dir?: number; speed?: number; scale?: number; color?: string }> = ({ f, start, y, n = 5, dir = 1, speed = 4, scale = 1, color = "#2b2436" }) => {
  if (f < start) return null;
  const t = f - start;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const bx = dir > 0 ? -120 + t * speed - i * 46 : 2040 - t * speed + i * 46;
        const by = y + (i % 2) * 26 + Math.sin(t * 0.08 + i) * 8;
        const wing = Math.sin(t * 0.5 + i) * 9;
        return <path key={i} transform={`translate(${bx} ${by}) scale(${scale})`} d={`M -14 ${-wing} Q -6 -2 0 2 Q 6 -2 14 ${-wing}`} stroke={color} strokeWidth={3.5} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Animated flame (for palms, fires). Size = height. */
export const Flame: React.FC<{ f: number; x: number; y: number; size?: number; seed?: number }> = ({ f, x, y, size = 60, seed = 0 }) => {
  const k = (i: number) => 1 + Math.sin(f * 0.6 + i + seed) * 0.12 + vnoise(f * 0.2 + i * 3 + seed) * 0.1;
  const w = size * 0.55;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={-size * 0.35} rx={w * 1.4} ry={size * 0.8} fill="#ff9a3c" opacity={0.18} />
      <path d={`M ${-w / 2} 0 Q ${-w * 0.7} ${-size * 0.5 * k(1)} ${-w * 0.05} ${-size * k(2)} Q ${w * 0.15} ${-size * 0.6} ${w * 0.25} ${-size * 0.75 * k(3)} Q ${w * 0.75} ${-size * 0.35} ${w / 2} 0 Z`} fill="#F2702A" />
      <path d={`M ${-w * 0.3} 0 Q ${-w * 0.4} ${-size * 0.35 * k(4)} ${0} ${-size * 0.65 * k(5)} Q ${w * 0.4} ${-size * 0.3} ${w * 0.3} 0 Z`} fill="#FFC23C" />
      <path d={`M ${-w * 0.14} 0 Q ${-w * 0.16} ${-size * 0.2} ${0} ${-size * 0.35 * k(6)} Q ${w * 0.16} ${-size * 0.18} ${w * 0.14} 0 Z`} fill="#FFF1B8" />
    </g>
  );
};

export const Sparkles: React.FC<{ f: number; x: number; y: number; r?: number; n?: number; color?: string }> = ({ f, x, y, r = 60, n = 8, color = "#BFE8FF" }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const a = i * 2.4 + f * 0.04, rr = r * (0.4 + 0.6 * ((f * 0.02 + rnd(i, 3)) % 1));
      const s = 0.5 + 0.5 * Math.sin(f * 0.25 + i * 1.3);
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.7;
      return <path key={i} transform={`translate(${px} ${py}) scale(${s * 1.2})`} d="M 0 -8 L 2 -2 L 8 0 L 2 2 L 0 8 L -2 2 L -8 0 L -2 -2 Z" fill={color} />;
    })}
  </g>
);
