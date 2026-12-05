import React from "react";
/* painterly primitives for baked backgrounds. All coordinates in world units. */
export const rnd = (i: number, k = 0) => { const s = Math.sin(i * 91.7 + k * 47.3 + 13.1) * 43758.5453; return s - Math.floor(s); };
export const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16); const f = (v: number) => Math.max(0, Math.min(255, Math.round(k >= 1 ? v + (255 - v) * (k - 1) : v * k)));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

/** filters used by every bake: organic edges + paper/brush texture + fine grain */
export const PaintDefs: React.FC<{ wobble?: number }> = ({ wobble = 4 }) => (
  <defs>
    <filter id="paint" x="-2%" y="-2%" width="104%" height="104%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="4" result="wob" />
      <feDisplacementMap in="SourceGraphic" in2="wob" scale={wobble} xChannelSelector="R" yChannelSelector="G" result="d" />
      <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="4" seed="9" result="big" />
      <feColorMatrix in="big" type="matrix" values="1.2 0 0 0 -0.1  1.2 0 0 0 -0.1  1.2 0 0 0 -0.1  0 0 0 0 0.22" result="bigA" />
      <feComposite in="bigA" in2="d" operator="in" result="bigIn" />
      <feBlend in="bigIn" in2="d" mode="soft-light" result="m1" />
      <feTurbulence type="fractalNoise" baseFrequency="0.45" numOctaves="2" seed="2" result="fine" />
      <feColorMatrix in="fine" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 0.18" result="fineA" />
      <feComposite in="fineA" in2="m1" operator="in" result="fineIn" />
      <feBlend in="fineIn" in2="m1" mode="soft-light" />
    </filter>
    <filter id="cineTex" x="-2%" y="-2%" width="104%" height="104%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.004" numOctaves="3" seed="5" result="big" />
      <feColorMatrix in="big" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 0.12" result="bigA" />
      <feComposite in="bigA" in2="SourceGraphic" operator="in" result="bigIn" />
      <feBlend in="bigIn" in2="SourceGraphic" mode="soft-light" result="m1" />
      <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="1" seed="3" result="fine" />
      <feColorMatrix in="fine" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 0.08" result="fineA" />
      <feComposite in="fineA" in2="m1" operator="in" result="fineIn" />
      <feBlend in="fineIn" in2="m1" mode="soft-light" />
    </filter>
    <filter id="soft6"><feGaussianBlur stdDeviation="6" /></filter>
    <filter id="soft14"><feGaussianBlur stdDeviation="14" /></filter>
    <filter id="soft30"><feGaussianBlur stdDeviation="30" /></filter>
    <filter id="soft60"><feGaussianBlur stdDeviation="60" /></filter>
  </defs>
);

export const Grad: React.FC<{ id: string; stops: [number, string, number?][]; x2?: number; y2?: number; x1?: number; y1?: number }> = ({ id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1 }) => (
  <linearGradient id={id} x1={x1} y1={y1} x2={x2} y2={y2}>{stops.map(([o, c, a], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />)}</linearGradient>
);
export const RGrad: React.FC<{ id: string; stops: [number, string, number?][]; cx?: number; cy?: number; r?: number }> = ({ id, stops, cx = 0.5, cy = 0.5, r = 0.5 }) => (
  <radialGradient id={id} cx={cx} cy={cy} r={r}>{stops.map(([o, c, a], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />)}</radialGradient>
);

/** soft painterly cloud: clustered blobs, lit top, warm underside */
export const Cloud: React.FC<{ x: number; y: number; w: number; seed?: number; top: string; body: string; under: string; o?: number }> = ({ x, y, w, seed = 1, top, body, under, o = 0.9 }) => {
  const blobs = Array.from({ length: 16 }, (_, i) => {
    const u = rnd(i, seed), v = rnd(i, seed + 7);
    const bx = x + u * w, hump = Math.sin(u * Math.PI);
    return { cx: bx, cy: y - hump * w * 0.09 * (0.4 + v * 0.8), r: w * (0.05 + hump * 0.07 + v * 0.03) };
  });
  return (
    <g opacity={o}>
      <g filter="url(#soft6)">
        <ellipse cx={x + w / 2} cy={y + w * 0.015} rx={w * 0.52} ry={w * 0.045} fill={under} />
        {blobs.map((b, i) => <circle key={i} cx={b.cx} cy={b.cy} r={b.r} fill={body} />)}
      </g>
      <g filter="url(#soft14)" opacity={0.75}>{blobs.map((b, i) => <circle key={i} cx={b.cx - b.r * 0.2} cy={b.cy - b.r * 0.35} r={b.r * 0.6} fill={top} />)}</g>
      <ellipse cx={x + w / 2} cy={y + w * 0.03} rx={w * 0.45} ry={w * 0.02} fill={under} opacity={0.6} filter="url(#soft6)" />
    </g>
  );
};

/** window with frame, glass reflection and optional warm light */
export const Win: React.FC<{ x: number; y: number; w: number; h: number; lit?: boolean; frame?: string; glass?: string; cross?: boolean; sill?: boolean; curtain?: string }> = ({ x, y, w, h, lit, frame = "#efe4cf", glass = "#7f94b8", cross = true, sill = true, curtain }) => (
  <g>
    <rect x={x - 4} y={y - 4} width={w + 8} height={h + 8} fill="#000" opacity={0.18} />
    <rect x={x} y={y} width={w} height={h} fill={lit ? "#ffd892" : glass} />
    {lit && <rect x={x} y={y} width={w} height={h} fill="url(#litWin)" />}
    {!lit && <polygon points={`${x + w * 0.1},${y} ${x + w * 0.45},${y} ${x + w * 0.1},${y + h * 0.7} ${x},${y + h * 0.7} ${x},${y}`} fill="#fff" opacity={0.18} />}
    {curtain && <><path d={`M ${x} ${y} L ${x + w * 0.28} ${y} Q ${x + w * 0.18} ${y + h * 0.5} ${x + w * 0.24} ${y + h} L ${x} ${y + h} Z`} fill={curtain} /><path d={`M ${x + w} ${y} L ${x + w * 0.72} ${y} Q ${x + w * 0.82} ${y + h * 0.5} ${x + w * 0.76} ${y + h} L ${x + w} ${y + h} Z`} fill={curtain} /></>}
    <rect x={x} y={y} width={w} height={h} fill="none" stroke={frame} strokeWidth={Math.max(4, w * 0.06)} />
    {cross && <><rect x={x + w / 2 - w * 0.025} y={y} width={w * 0.05} height={h} fill={frame} /><rect x={x} y={y + h * 0.42} width={w} height={w * 0.05} fill={frame} /></>}
    {sill && <rect x={x - w * 0.08} y={y + h} width={w * 1.16} height={Math.max(6, w * 0.08)} fill={shade(frame.length === 7 ? frame : "#efe4cf", 0.85)} />}
  </g>
);

/** building facade with windows, cornice, shading from left light */
export const Building: React.FC<{ x: number; y: number; w: number; h: number; color: string; seed?: number; cols?: number; rows?: number; litP?: number; roof?: string; glass?: string; awning?: { color: string; text?: string } }> = ({ x, y, w, h, color, seed = 1, cols = 4, rows = 5, litP = 0.15, roof, glass = "#7d90b3", awning }) => {
  const cw = w / cols, rh = (h - (awning ? 170 : 40)) / rows;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={color} />
      <rect x={x + w * 0.72} y={y} width={w * 0.28} height={h} fill="#000" opacity={0.12} />
      <rect x={x - 8} y={y - 18} width={w + 16} height={22} fill={shade(color, 0.8)} />
      {roof && <polygon points={`${x - 10},${y - 18} ${x + w / 2},${y - 18 - w * 0.25} ${x + w + 10},${y - 18}`} fill={roof} />}
      {Array.from({ length: cols * rows }, (_, k) => {
        const c = k % cols, r = Math.floor(k / cols);
        return <Win key={k} x={x + c * cw + cw * 0.2} y={y + 30 + r * rh} w={cw * 0.6} h={rh * 0.62} lit={rnd(k, seed) < litP} glass={glass} frame={shade(color, 1.35)} />;
      })}
      {awning && (
        <g>
          <rect x={x + 20} y={y + h - 150} width={w - 40} height={130} fill="#3a3348" />
          <rect x={x + 30} y={y + h - 140} width={w - 60} height={110} fill="#ffdca0" opacity={0.85} />
          <path d={`M ${x + 10} ${y + h - 175} L ${x + w - 10} ${y + h - 175} L ${x + w - 30} ${y + h - 130} L ${x + 30} ${y + h - 130} Z`} fill={awning.color} />
          {Array.from({ length: Math.floor(w / 40) }, (_, i) => <rect key={i} x={x + 30 + i * 40} y={y + h - 175} width={20} height={45} fill="#fff" opacity={0.25} />)}
          {awning.text && <text x={x + w / 2} y={y + h - 190} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={42} fill="#fff4dc" stroke="#3a2a20" strokeWidth={3} paintOrder="stroke">{awning.text}</text>}
        </g>
      )}
    </g>
  );
};

export const Plant: React.FC<{ x: number; y: number; s?: number; pot?: string; leaf?: string; seed?: number }> = ({ x, y, s = 1, pot = "#b5653f", leaf = "#5c8a4a", seed = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({ length: 9 }, (_, i) => {
      const a = -150 + i * 15 + rnd(i, seed) * 10, L = 80 + rnd(i, seed + 1) * 60;
      const ex = Math.cos((a * Math.PI) / 180) * L, ey = Math.sin((a * Math.PI) / 180) * L - 40;
      return <path key={i} d={`M 0 -40 Q ${ex * 0.4} ${ey - 30} ${ex} ${ey} Q ${ex * 0.6} ${ey + 14} 0 -40`} fill={i % 2 ? leaf : shade(leaf, 1.2)} />;
    })}
    <path d="M -38 -46 L 38 -46 L 30 0 L -30 0 Z" fill={pot} />
    <rect x={-42} y={-52} width={84} height={12} rx={4} fill={shade(pot, 0.85)} />
  </g>
);

export const Shelf: React.FC<{ x: number; y: number; w: number; wood?: string; seed?: number; items?: "toys" | "books" | "mixed" }> = ({ x, y, w, wood = "#9a6b45", seed = 1, items = "mixed" }) => {
  const cols = ["#d9534f", "#5b8fd6", "#f2c14e", "#6cbf73", "#b47ad6", "#ef8f5a", "#e8e0cf"];
  let cx = x + 14; const els: React.ReactNode[] = [];
  let k = 0;
  while (cx < x + w - 30) {
    const kind = items === "books" ? 0 : items === "toys" ? 1 + (k % 3) : k % 4;
    const c = cols[Math.floor(rnd(k, seed) * cols.length)];
    if (kind === 0) { const bw = 14 + rnd(k, seed + 1) * 12, bh = 60 + rnd(k, seed + 2) * 30; els.push(<rect key={k} x={cx} y={y - bh} width={bw} height={bh} fill={c} />); els.push(<rect key={"t" + k} x={cx + 3} y={y - bh + 8} width={bw - 6} height={4} fill="#fff" opacity={0.35} />); cx += bw + 2; }
    else if (kind === 1) { els.push(<rect key={k} x={cx} y={y - 40} width={40} height={40} rx={4} fill={c} />); els.push(<text key={"l" + k} x={cx + 20} y={y - 10} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={28} fill="#fff">{"АБВГ"[k % 4]}</text>); cx += 46; }
    else if (kind === 2) { els.push(<g key={k}><circle cx={cx + 30} cy={y - 34} r={30} fill="#b07a4a" /><circle cx={cx + 8} cy={y - 62} r={12} fill="#b07a4a" /><circle cx={cx + 52} cy={y - 62} r={12} fill="#b07a4a" /><circle cx={cx + 30} cy={y - 66} r={22} fill="#c08a58" /></g>); cx += 66; }
    else { els.push(<g key={k}><circle cx={cx + 26} cy={y - 26} r={26} fill={c} /><path d={`M ${cx} ${y - 26} Q ${cx + 26} ${y - 46} ${cx + 52} ${y - 26}`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.6} /></g>); cx += 60; }
    k++;
  }
  return (
    <g>
      <rect x={x + 6} y={y + 4} width={w} height={16} fill="#000" opacity={0.2} filter="url(#soft6)" />
      {els}
      <rect x={x} y={y} width={w} height={14} rx={3} fill={wood} />
      <rect x={x} y={y + 10} width={w} height={4} fill="#000" opacity={0.2} />
    </g>
  );
};

export const Frame: React.FC<{ x: number; y: number; w: number; h: number; wood?: string; children: React.ReactNode }> = ({ x, y, w, h, wood = "#7a5235", children }) => (
  <g>
    <rect x={x + 8} y={y + 10} width={w} height={h} fill="#000" opacity={0.22} filter="url(#soft6)" />
    <rect x={x - 10} y={y - 10} width={w + 20} height={h + 20} fill={wood} />
    <svg x={x} y={y} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>{children}</svg>
  </g>
);

export const Lamp: React.FC<{ x: number; y: number; h: number; color?: string; glow?: string }> = ({ x, y, h, color = "#2c2836", glow = "#ffe2a6" }) => (
  <g>
    <rect x={x - 5} y={y - h} width={10} height={h} fill={color} />
    <path d={`M ${x} ${y - h} q 0 -26 -40 -26 l -24 0`} stroke={color} strokeWidth={8} fill="none" />
    <path d={`M ${x - 86} ${y - h - 26} l 40 0 l -8 18 l -24 0 Z`} fill={color} />
    <ellipse cx={x - 64} cy={y - h - 6} rx={60} ry={40} fill={glow} opacity={0.35} filter="url(#soft14)" />
  </g>
);
export const Bush: React.FC<{ x: number; y: number; w: number; c?: string; seed?: number }> = ({ x, y, w, c = "#4f7244", seed = 1 }) => (
  <g>
    {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={x + (i / 6) * w} cy={y - w * (0.12 + 0.12 * Math.sin((i / 6) * Math.PI)) + rnd(i, seed) * 10} r={w * (0.12 + rnd(i, seed + 1) * 0.06)} fill={i % 2 ? c : shade(c, 1.15)} />)}
    <rect x={x - w * 0.05} y={y - w * 0.12} width={w * 1.1} height={w * 0.12} fill={shade(c, 0.8)} />
  </g>
);
export const Car: React.FC<{ x: number; y: number; s?: number; color?: string; flip?: boolean }> = ({ x, y, s = 1, color = "#c94f45", flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cx={0} cy={6} rx={190} ry={18} fill="#000" opacity={0.3} filter="url(#soft6)" />
    <path d="M -180 -30 Q -180 -80 -130 -86 L -80 -88 Q -50 -150 20 -150 L 80 -150 Q 120 -148 150 -95 L 170 -88 Q 190 -80 190 -40 L 190 -10 L -180 -10 Z" fill={color} />
    <path d="M -60 -92 Q -40 -138 10 -138 L 40 -138 L 40 -92 Z" fill="#9fc2dc" /><path d="M 52 -92 L 52 -138 L 80 -138 Q 112 -136 132 -92 Z" fill="#9fc2dc" />
    <rect x={-180} y={-56} width={370} height={8} fill="#fff" opacity={0.25} />
    <rect x={176} y={-60} width={16} height={14} rx={4} fill="#ffe39a" /><rect x={-182} y={-60} width={12} height={14} rx={4} fill="#ff6b5a" />
    {[-110, 120].map((wx) => <g key={wx}><circle cx={wx} cy={-10} r={36} fill="#1c1a22" /><circle cx={wx} cy={-10} r={16} fill="#9a98a6" /></g>)}
  </g>
);
