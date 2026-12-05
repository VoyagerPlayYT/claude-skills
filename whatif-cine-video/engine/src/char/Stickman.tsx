import React from "react";
import { Face, Expr } from "./Face";
import { blink as blinkF, breath, vnoise, glance } from "../lib/anim";

export const INK = "#141218";

export type Accessory =
  | "bowler" | "cap" | "beanie" | "ponytail" | "bun" | "curls" | "headphones" | "headset" | "spiral-glasses" | "scarf" | "glasses" | "bob";
export type CharCfg = {
  body: "hoodie" | "suit" | "coat";
  color: string;       // main clothing color
  pants: string;
  /** clothes that got too small: fraction of the leg / arm still covered (1 = full, 0.5 = to the knee / elbow). Bare part is drawn in INK. */
  pantsLen?: number; sleeveLen?: number;
  acc?: Accessory[];
  accColor?: Partial<Record<Accessory, string>>;
};
export type Pose = {
  armL: [number, number]; armR: [number, number]; // [shoulder abs deg, elbow rel deg]; 0 = down, + = toward +x
  legL: [number, number]; legR: [number, number]; // [hip abs, knee rel]
  drop: number;   // lower upper body (sitting)
  tilt: number;   // body lean deg
  headTilt: number;
};

export const POSES = {
  stand: (): Pose => ({ armL: [-7, 5], armR: [7, -5], legL: [-3, 0], legR: [3, 0], drop: 0, tilt: 0, headTilt: 0 }),
  /** sitting on a bench, thighs toward dir (+1 right, -1 left) */
  sit: (dir = 1): Pose => ({ armL: [28 * dir, 30 * dir], armR: [40 * dir, 18 * dir], legL: [86 * dir, -86 * dir], legR: [92 * dir, -92 * dir], drop: 100, tilt: -3 * dir, headTilt: 0 }),
  walk: (phase: number): Pose => {
    const s = Math.sin(phase), c = Math.cos(phase);
    return {
      armL: [-6 - s * 22, 8 + Math.max(0, s) * 16], armR: [6 + s * 22, -8 - Math.max(0, -s) * 16],
      legL: [s * 24, -Math.max(0, -s) * 32],
      legR: [-s * 24, -Math.max(0, s) * 32],
      drop: -Math.abs(c) * 6, tilt: 3, headTilt: 0,
    };
  },
  /** reach / point forward toward dir */
  reach: (dir = 1): Pose => ({ armL: [-7, 5], armR: [82 * dir, 4 * dir], legL: [-3, 0], legR: [3, 0], drop: 0, tilt: 2 * dir, headTilt: 0 }),
  wave: (f: number): Pose => ({ armL: [-7, 5], armR: [150, 28 + Math.sin(f * 0.2) * 16], legL: [-3, 0], legR: [3, 0], drop: 0, tilt: 0, headTilt: 0 }),
  shrug: (): Pose => ({ armL: [-48, -70], armR: [48, 70], legL: [-3, 0], legR: [3, 0], drop: 0, tilt: 0, headTilt: 6 }),
  holdUp: (): Pose => ({ armL: [-7, 5], armR: [38, -105], legL: [-3, 0], legR: [3, 0], drop: 0, tilt: 0, headTilt: 0 }),
};

/** blend two poses (k 0..1), for smooth, human transitions between gestures */
export const blendPose = (a: Pose, b: Pose, k: number): Pose => {
  const l = (x: number, y: number) => x + (y - x) * k;
  const l2 = (x: [number, number], y: [number, number]): [number, number] => [l(x[0], y[0]), l(x[1], y[1])];
  return { armL: l2(a.armL, b.armL), armR: l2(a.armR, b.armR), legL: l2(a.legL, b.legL), legR: l2(a.legR, b.legR), drop: l(a.drop, b.drop), tilt: l(a.tilt, b.tilt), headTilt: l(a.headTilt, b.headTilt) };
};
/** pose over time from keys [time, pose]; each change eases over `ease` seconds (default 0.55 s) with a soft overshoot-free curve */
export const poseAt = (t: number, keys: [number, Pose][], ease = 0.55): Pose => {
  let p = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [tk, pk] = keys[i];
    if (t <= tk) break;
    const k = Math.min(1, (t - tk) / ease); const e = k * k * (3 - 2 * k);
    p = blendPose(p, pk, e);
  }
  return p;
};

const rad = (d: number) => (d * Math.PI) / 180;
const seg = (x: number, y: number, a: number, len: number) => ({ x: x + Math.sin(rad(a)) * len, y: y + Math.cos(rad(a)) * len });

/** keep false: hair blobs behind a black head look like tumours (client feedback) */
export const ALLOW_HAIR_BLOBS = false;

const G = {
  headR: 95, neckBase: -388, headCy: -500, shoulderY: -372, shoulderX: 46, torsoTop: -392, torsoBot: -192,
  wTop: 116, wBot: 104, hipY: -198, hipX: 24, upper: 84, fore: 80, armW: 23, thigh: 100, shin: 100, legW: 21, handR: 15,
};

const torsoPath = (top: number, bot: number, wt: number, wb: number) => {
  const r = 30;
  return `M ${-wt / 2 + r} ${top} L ${wt / 2 - r} ${top} Q ${wt / 2} ${top} ${wt / 2} ${top + r}
  L ${wb / 2} ${bot - 10} Q ${wb / 2} ${bot} ${wb / 2 - 10} ${bot} L ${-wb / 2 + 10} ${bot} Q ${-wb / 2} ${bot} ${-wb / 2} ${bot - 10}
  L ${-wt / 2} ${top + r} Q ${-wt / 2} ${top} ${-wt / 2 + r} ${top} Z`;
};

const darken = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
  return `rgb(${r},${g},${b})`;
};

export type Prop = { kind: "cane" | "tablet" | "paper"; hand: "L" | "R" };

export type StickmanProps = {
  id: string; x: number; y: number; scale: number; frame: number;
  cfg: CharCfg; pose?: Pose; expr?: Expr; outline?: string;
  turn?: number; look?: { x: number; y: number }; talk?: number; seed?: number; props?: Prop[]; shadow?: boolean;
  /** idle life 0..1 (sway, fidget, glances) */ alive?: number;
  /** extra arm gestures 0..1 (talking hands) */ gesture?: number;
  /** anything drawn at a hand (flame, sparkles) — in character-local units */ handFx?: { L?: React.ReactNode; R?: React.ReactNode };
};

export const Stickman: React.FC<StickmanProps> = ({
  id, x, y, scale, frame, cfg, pose = POSES.stand(), expr = "neutral", outline = "#F2A65A",
  turn = 0, look, talk = 0, seed = 0, props = [], shadow = true, alive = 1, gesture, handFx,
}) => {
  // ---- life layer: nothing ever stands perfectly still
  {
    const f = frame, sd = seed * 13.7, A = alive;
    const g = gesture ?? Math.min(1, talk * 1.6);
    const standing = pose.drop < 40;
    const n = (k: number, sp: number) => vnoise(f * sp + sd + k * 31.3);
    pose = {
      ...pose,
      // talking hands: slow, smooth noise (~0.5–0.8 Hz), never fast sine flapping
      armL: [pose.armL[0] + A * n(1, 0.02) * 6 - g * (8 + n(11, 0.022) * 12), pose.armL[1] + A * n(2, 0.024) * 7 - g * (10 + Math.max(0, n(12, 0.026)) * 22)],
      armR: [pose.armR[0] + A * n(3, 0.02) * 6 + g * (8 + n(13, 0.02) * 12), pose.armR[1] + A * n(4, 0.024) * 7 + g * (10 + Math.max(0, n(14, 0.024)) * 22)],
      legL: standing ? [pose.legL[0] + A * n(5, 0.012) * 3, pose.legL[1]] : pose.legL,
      legR: standing ? [pose.legR[0] + A * n(5, 0.012) * 3, pose.legR[1]] : pose.legR,
      tilt: pose.tilt + A * n(6, 0.012) * 2.2 + g * n(15, 0.018) * 1.5,
      headTilt: pose.headTilt + A * n(7, 0.016) * 5 + g * n(16, 0.022) * 4,
    };
    if (!look) look = { x: turn + A * glance(f, seed) * 0.55, y: A * glance(f, seed + 5, 70) * 0.25 };
    x = x + A * n(8, 0.01) * 4 * scale;
  }
  const O = 9; // outline thickness (local units)
  const b = breath(frame, seed);
  const drop = pose.drop;
  const hip = { y: G.hipY + drop };
  // upper body transform: lean around hip, breathing scale
  const up = `rotate(${pose.tilt} 0 ${hip.y}) translate(0 ${drop}) translate(0 ${G.hipY}) scale(1 ${1 + b * 0.012}) translate(0 ${-G.hipY})`;

  // legs (not affected by drop except hip)
  const legs = (["L", "R"] as const).map((s) => {
    const [ha, kr] = s === "L" ? pose.legL : pose.legR;
    const hx = s === "L" ? -G.hipX : G.hipX;
    const k = seg(hx, hip.y, ha, G.thigh);
    const f = seg(k.x, k.y, ha + kr, G.shin);
    return { s, h: { x: hx, y: hip.y }, k, f };
  });
  // arms in upper-body local space
  const arms = (["L", "R"] as const).map((s) => {
    const [sa, er] = s === "L" ? pose.armL : pose.armR;
    const sx = s === "L" ? -G.shoulderX : G.shoulderX;
    const e = seg(sx, G.shoulderY, sa, G.upper);
    const h = seg(e.x, e.y, sa + er, G.fore);
    return { s, sh: { x: sx, y: G.shoulderY }, e, h };
  });
  const acc = new Set(cfg.acc ?? []);
  const bl = blinkF(frame, seed);
  const sleeve = cfg.color;

  const limb = (p: { x: number; y: number }[], w: number, color: string, ol: boolean, key: string) => (
    <polyline key={key} points={p.map((q) => `${q.x},${q.y}`).join(" ")} fill="none" stroke={ol ? outline : color}
      strokeWidth={ol ? w + O * 2 : w} strokeLinecap="round" strokeLinejoin="round" />
  );

  /** limb partly covered by clothing: bare INK underneath, cloth from the root up to fraction k of the path */
  const clothLimb = (p: { x: number; y: number }[], w: number, color: string, ol: boolean, key: string, k?: number) => {
    if (ol || k === undefined || k >= 0.999) return limb(p, w, color, ol, key);
    const L = (a: { x: number; y: number }, b: { x: number; y: number }, u: number) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });
    const part = k <= 0.5 ? [p[0], L(p[0], p[1], k * 2)] : [p[0], p[1], L(p[1], p[2], (k - 0.5) * 2)];
    return <g key={key}>{limb(p, w * 0.62, INK, false, key + "b")}{limb(part, w * 1.08, color, false, key + "c")}</g>;
  };

  const headG = (ol: boolean) => {
    const hc = G.headCy;
    const parts: React.ReactNode[] = [];
    const col = (a: Accessory, d: string) => cfg.accColor?.[a] ?? d;
    const fill = (c: string) => (ol ? outline : c);
    const sw = ol ? O * 2 : 0;
    const st = ol ? outline : "none";
    // behind-head hair: DISABLED for ink-silhouette characters — a ponytail / bun / curls reads as a black growth on the skull.
    // Distinguish characters by clothes colour, glasses, cap, beanie instead.
    if (!ALLOW_HAIR_BLOBS) { acc.delete("ponytail"); acc.delete("bun"); acc.delete("curls"); }
    if (acc.has("ponytail")) parts.push(<ellipse key="pt" cx={-88 - turn * 30} cy={hc + 20} rx={20} ry={44} transform={`rotate(18 ${-88 - turn * 30} ${hc + 20})`} fill={fill(col("ponytail", "#A3733F"))} stroke={st} strokeWidth={sw} />);
    if (acc.has("bun")) parts.push(<circle key="bun" cx={8 - turn * 20} cy={hc - 98} r={20} fill={fill(INK)} stroke={st} strokeWidth={sw} />);
    if (acc.has("curls")) for (let i = 0; i < 7; i++) {
      const a = rad(-150 + i * 20);
      parts.push(<circle key={"c" + i} cx={Math.cos(a) * 88 - turn * 8} cy={hc + Math.sin(a) * 88} r={24} fill={fill(col("curls", INK))} stroke={st} strokeWidth={sw} />);
    }
    // head
    parts.push(<circle key="head" cx={0} cy={hc} r={G.headR} fill={fill(INK)} stroke={st} strokeWidth={sw} />);
    if (!ol) parts.push(
      <g key="face" transform={`translate(0 ${hc})`}>
        <Face id={id} expr={expr} turn={turn} look={look ?? { x: turn, y: 0 }} blink={bl} talk={talk} spiral={acc.has("spiral-glasses")} />
      </g>,
    );
    // hats over head
    if (acc.has("bowler")) parts.push(
      <g key="bowler">
        <path d={`M -64 ${hc - 62} Q -60 ${hc - 140} 0 ${hc - 142} Q 60 ${hc - 140} 64 ${hc - 62} Z`} fill={fill(col("bowler", "#3B3A40"))} stroke={st} strokeWidth={sw} />
        <ellipse cx={0} cy={hc - 62} rx={96} ry={17} fill={fill(col("bowler", "#3B3A40"))} stroke={st} strokeWidth={sw} />
        {!ol && <path d={`M -62 ${hc - 76} Q 0 ${hc - 66} 62 ${hc - 76}`} stroke="#26252a" strokeWidth={9} fill="none" />}
        {!ol && <path d={`M -36 ${hc - 128} Q -10 ${hc - 138} 18 ${hc - 134}`} stroke="#55545b" strokeWidth={6} fill="none" strokeLinecap="round" />}
      </g>,
    );
    if (acc.has("cap")) parts.push(
      <g key="cap">
        <path d={`M -92 ${hc - 22} Q -96 ${hc - 112} 0 ${hc - 112} Q 96 ${hc - 112} 92 ${hc - 22} Q 0 ${hc - 46} -92 ${hc - 22} Z`} fill={fill(col("cap", "#D6453D"))} stroke={st} strokeWidth={sw} />
        <path d={`M ${30 + turn * 40} ${hc - 38} Q ${100 + turn * 60} ${hc - 44} ${128 + turn * 50} ${hc - 24} Q ${80} ${hc - 18} ${30 + turn * 40} ${hc - 28} Z`} fill={fill(darken(col("cap", "#D6453D"), 0.8))} stroke={st} strokeWidth={sw} />
      </g>,
    );
    if (acc.has("beanie")) parts.push(
      <g key="beanie">
        <path d={`M -90 ${hc - 30} Q -92 ${hc - 118} 0 ${hc - 118} Q 92 ${hc - 118} 90 ${hc - 30} Z`} fill={fill(col("beanie", "#EDE3CF"))} stroke={st} strokeWidth={sw} />
        <rect x={-94} y={hc - 46} width={188} height={24} rx={10} fill={fill(darken(col("beanie", "#EDE3CF"), 0.86))} stroke={st} strokeWidth={sw} />
        <circle cx={0} cy={hc - 126} r={18} fill={fill(col("beanie", "#EDE3CF"))} stroke={st} strokeWidth={sw} />
      </g>,
    );
    if (acc.has("headphones")) {
      const c = col("headphones", "#E0548A");
      parts.push(
        <g key="hp">
          <path d={`M -90 ${hc - 6} Q -92 ${hc - 112} 0 ${hc - 114} Q 92 ${hc - 112} 90 ${hc - 6}`} fill="none" stroke={ol ? outline : c} strokeWidth={ol ? 16 + O * 2 : 16} strokeLinecap="round" />
          <rect x={-112} y={hc - 30} width={34} height={66} rx={15} fill={fill(c)} stroke={st} strokeWidth={sw} />
          <rect x={78} y={hc - 30} width={34} height={66} rx={15} fill={fill(c)} stroke={st} strokeWidth={sw} />
        </g>,
      );
    }
    if (acc.has("headset")) {
      const c = col("headset", "#2E3240");
      parts.push(
        <g key="hs">
          <path d={`M -88 ${hc - 10} Q -90 ${hc - 112} 0 ${hc - 114} Q 90 ${hc - 112} 88 ${hc - 10}`} fill="none" stroke={ol ? outline : c} strokeWidth={ol ? 12 + O * 2 : 12} strokeLinecap="round" />
          <rect x={-108} y={hc - 28} width={30} height={56} rx={13} fill={fill(c)} stroke={st} strokeWidth={sw} />
          <rect x={78} y={hc - 28} width={30} height={56} rx={13} fill={fill(c)} stroke={st} strokeWidth={sw} />
          <path d={`M 96 ${hc + 20} Q 92 ${hc + 62} 40 ${hc + 66}`} fill="none" stroke={ol ? outline : c} strokeWidth={ol ? 7 + O * 2 : 7} strokeLinecap="round" />
          <circle cx={36} cy={hc + 66} r={ol ? 10 + O : 10} fill={ol ? outline : c} />
        </g>,
      );
    }
    if (acc.has("glasses") && !ol) parts.push(
      <g key="gl" stroke="#F4EFE6" strokeWidth={4} fill="none">
        <circle cx={-33 + turn * 24} cy={hc - 10} r={29} /><circle cx={33 + turn * 24} cy={hc - 10} r={29} />
        <line x1={-4 + turn * 24} y1={hc - 12} x2={4 + turn * 24} y2={hc - 12} />
      </g>,
    );
    if (acc.has("bob")) parts.unshift(
      <path key="bob" d={`M -104 ${hc + 40} Q -112 ${hc - 112} 0 ${hc - 112} Q 112 ${hc - 112} 104 ${hc + 40} L 70 ${hc + 40} Q 80 ${hc - 60} 0 ${hc - 70} Q -80 ${hc - 60} -70 ${hc + 40} Z`} fill={fill(col("bob", "#6B4A2F"))} stroke={st} strokeWidth={sw} />,
    );
    return <g transform={`rotate(${pose.headTilt} 0 ${G.neckBase})`}>{parts}</g>;
  };

  const torso = (ol: boolean) => {
    const p = torsoPath(G.torsoTop, G.torsoBot, G.wTop, G.wBot);
    if (ol) return <path d={p} fill={outline} stroke={outline} strokeWidth={O * 2} strokeLinejoin="round" />;
    const gid = `${id}-shade`;
    return (
      <g>
        <defs>
          <linearGradient id={gid} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity={0.07} />
            <stop offset="0.55" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.24} />
          </linearGradient>
        </defs>
        <path d={p} fill={cfg.color} />
        {cfg.body === "hoodie" && (
          <g>
            <path d={`M -34 ${G.torsoTop + 2} Q 0 ${G.torsoTop + 26} 34 ${G.torsoTop + 2}`} stroke={darken(cfg.color, 0.78)} strokeWidth={8} fill="none" strokeLinecap="round" />
            <line x1={0} y1={G.torsoTop + 22} x2={0} y2={G.torsoBot - 8} stroke={darken(cfg.color, 0.72)} strokeWidth={4} />
          </g>
        )}
        {cfg.body === "suit" && (
          <g>
            <rect x={-15} y={G.torsoTop} width={30} height={170} fill="#F2EEE6" />
            <polygon points={`-7,${G.torsoTop + 10} 7,${G.torsoTop + 10} 10,${G.torsoTop + 120} 0,${G.torsoTop + 140} -10,${G.torsoTop + 120}`} fill="#9E2A2B" />
            <rect x={-8} y={G.torsoTop + 2} width={16} height={12} rx={3} fill="#7d2122" />
            <line x1={-16} y1={G.torsoTop + 170} x2={-16} y2={G.torsoBot} stroke={darken(cfg.color, 0.78)} strokeWidth={3} />
          </g>
        )}
        {cfg.body === "coat" && (
          <g>
            <line x1={0} y1={G.torsoTop + 8} x2={0} y2={G.torsoBot - 4} stroke={darken(cfg.color, 0.72)} strokeWidth={4} />
            {[60, 110, 160].map((yy) => <circle key={yy} cx={10} cy={G.torsoTop + yy} r={5} fill={darken(cfg.color, 0.6)} />)}
          </g>
        )}
        {acc.has("scarf") && <path d={`M -44 ${G.torsoTop + 4} Q 0 ${G.torsoTop + 30} 44 ${G.torsoTop + 4} L 30 ${G.torsoTop + 90} L 14 ${G.torsoTop + 88} L 18 ${G.torsoTop + 24} Z`} fill={cfg.accColor?.scarf ?? "#C8423A"} />}
        <path d={p} fill={`url(#${gid})`} />
      </g>
    );
  };

  const layer = (ol: boolean) => (
    <g>
      {legs.map((l) => clothLimb([l.h, l.k, l.f], G.legW, cfg.pants, ol, `leg${l.s}${ol}`, cfg.pantsLen))}
      {legs.map((l) => <ellipse key={`foot${l.s}${ol}`} cx={l.f.x + (l.s === "L" ? -4 : 4)} cy={l.f.y} rx={18 + (ol ? O : 0)} ry={13 + (ol ? O : 0)} fill={ol ? outline : INK} />)}
      <g transform={up}>
        {limb([{ x: 0, y: G.neckBase + 6 }, { x: 0, y: G.headCy + 40 }], 12, INK, ol, `neck${ol}`)}
        {torso(ol)}
        {headG(ol)}
        {arms.map((a) => clothLimb([a.sh, a.e, a.h], G.armW, sleeve, ol, `arm${a.s}${ol}`, cfg.sleeveLen))}
        {arms.map((a) => <circle key={`hand${a.s}${ol}`} cx={a.h.x} cy={a.h.y} r={G.handR + (ol ? O : 0)} fill={ol ? outline : INK} />)}
        {props.map((p, i) => {
          const a = arms.find((q) => q.s === p.hand)!;
          if (p.kind === "cane") {
            // hand-local -> straight down to floor (floor is at y=-drop in this space)
            const fx = a.h.x + 46, fy = -drop + 0;
            return (
              <g key={`prop${i}${ol}`}>
                <line x1={a.h.x - 4} y1={a.h.y - 18} x2={fx} y2={fy} stroke={ol ? outline : "#5A3B22"} strokeWidth={ol ? 10 + O * 2 : 10} strokeLinecap="round" />
                <path d={`M ${a.h.x - 4} ${a.h.y - 18} q -6 -30 -34 -22`} stroke={ol ? outline : "#5A3B22"} strokeWidth={ol ? 10 + O * 2 : 10} fill="none" strokeLinecap="round" />
              </g>
            );
          }
          const w = p.kind === "tablet" ? 92 : 80, h = p.kind === "tablet" ? 124 : 104;
          return (
            <g key={`prop${i}${ol}`} transform={`rotate(-12 ${a.h.x} ${a.h.y})`}>
              <rect x={a.h.x - w / 2} y={a.h.y - h + 18} width={w} height={h} rx={p.kind === "tablet" ? 12 : 4}
                fill={ol ? outline : p.kind === "tablet" ? "#2A2D3A" : "#F6F1E4"} stroke={ol ? outline : "none"} strokeWidth={ol ? O * 2 : 0} />
              {!ol && <rect x={a.h.x - w / 2 + 8} y={a.h.y - h + 26} width={w - 16} height={h - 16} rx={6} fill={p.kind === "tablet" ? "#8CC3EA" : "#ffffff"} />}
              {!ol && p.kind === "paper" && [0, 1, 2, 3, 4].map((r) => <line key={r} x1={a.h.x - 24} x2={a.h.x + 24} y1={a.h.y - h + 44 + r * 14} y2={a.h.y - h + 44 + r * 14} stroke="#9aa0ad" strokeWidth={3} />)}
              <circle cx={a.h.x} cy={a.h.y} r={G.handR + (ol ? O : 0)} fill={ol ? outline : INK} />
            </g>
          );
        })}
      </g>
    </g>
  );

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {shadow && <ellipse cx={0} cy={4} rx={pose.drop > 50 ? 120 : 80} ry={16} fill="#1a1022" opacity={0.32} />}
      {layer(true)}
      {layer(false)}
      {handFx && (
        <g transform={up}>
          {arms.map((a) => (handFx as any)[a.s] ? <g key={"fx" + a.s} transform={`translate(${a.h.x} ${a.h.y})`}>{(handFx as any)[a.s]}</g> : null)}
        </g>
      )}
    </g>
  );
};

/** head top in local units, for placing tags */
export const headTop = (pose: Pose = POSES.stand()) => G.headCy - G.headR + pose.drop;
