/* Shared pieces for the grow-10cm project */
import React from "react";
import { AbsoluteFill, Img, staticFile, random } from "remotion";
import { BAKE } from "../../v2/core";
import { CharCfg, POSES, Pose } from "../../char/Stickman";
import { clamp, vnoise } from "../../lib/anim";
import { sease, easeOutBack } from "../../v3/kit";
import { MONT, GOLD } from "../../cine/CineTest";

export type SP = { f: number; t: number; mouth: Record<string, number[]> };

export const HERO: CharCfg = { body: "hoodie", color: "#E07B2E", pants: "#22263a", acc: [] };
export const MOM: CharCfg = { body: "coat", color: "#7A2E3A", pants: "#2a2630", acc: ["glasses"] };
export const MAX: CharCfg = { body: "hoodie", color: "#E4E1DA", pants: "#34466a", acc: ["cap"], accColor: { cap: "#6FA8DE" } };
export const DOC: CharCfg = { body: "coat", color: "#E6ECEE", pants: "#36404c", acc: [] };
export const DOCG: CharCfg = { ...DOC, acc: ["glasses"] };
export const ANCHOR: CharCfg = { body: "suit", color: "#4E5566", pants: "#262a34" };
export const GIRL: CharCfg = { body: "hoodie", color: "#5FA88A", pants: "#2b2533", acc: ["beanie"], accColor: { beanie: "#E58FA8" } };
export const MIL: CharCfg = { body: "suit", color: "#4A5A3E", pants: "#2c3426", acc: ["cap"], accColor: { cap: "#3E4C34" } };
export const BOSS: CharCfg = { body: "suit", color: "#2E3446", pants: "#1e222c" };
export const CROWD = ["#C2565E", "#5B8FD6", "#E8C45A", "#6CBF73", "#B47AD6", "#E4E1DA", "#8A5A3A"];
export const crowdCfg = (i: number): CharCfg => ({ body: (["hoodie", "coat", "suit"] as const)[i % 3], color: CROWD[i % CROWD.length], pants: "#24242e", acc: i % 5 === 2 ? ["cap"] : [], accColor: { ponytail: "#141218", cap: "#3a3a4a" } });

export const ST = POSES.stand();
/** sitting on the floor, knees up (dir: knees toward +x if 1) */
export const floorKnees = (dir = 1): Pose => ({ armL: [70 * dir, 70 * dir], armR: [80 * dir, 60 * dir], legL: [125 * dir, -145 * dir], legR: [135 * dir, -150 * dir], drop: 172, tilt: -6 * dir, headTilt: 0 });
/** sitting on the floor, legs straight forward */
export const floorLegs = (dir = 1): Pose => ({ armL: [-30 * dir, 20 * dir], armR: [60 * dir, 30 * dir], legL: [84 * dir, -4 * dir], legR: [90 * dir, -2 * dir], drop: 186, tilt: -8 * dir, headTilt: 0 });

/** mouth openness for a speaker at global time t */
export const mo = (mouth: Record<string, number[]>, sp: string, t: number) => ((mouth?.[sp] ?? [])[Math.round(t * 24)] ?? 0) / 100;
export const handheld = (t: number, amp = 3) => ({ x: vnoise(t * 0.9) * amp * 0.35, y: vnoise(t * 0.8 + 9) * amp * 0.35 }); // slow breathing camera, never a shake
export const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");

export const Shell: React.FC<{ bg?: string; children: React.ReactNode; shake?: { x: number; y: number } }> = ({ bg = "#0d0a10", children, shake }) => (
  <AbsoluteFill style={{ background: bg, overflow: "hidden" }}><AbsoluteFill style={{ transform: shake ? `translate(${shake.x}px, ${shake.y}px)` : undefined }}>{children}</AbsoluteFill></AbsoluteFill>
);
/** baked background, optionally pre-blurred (1 soft, 2 strong) */
export const Bgj: React.FC<{ name: string; blur?: 0 | 1 | 2 }> = ({ name, blur = 0 }) => (
  <Img src={staticFile(`bake/${name}${blur ? "_b" + blur : ""}.jpg`)} style={{ position: "absolute", left: BAKE.x, top: BAKE.y, width: BAKE.w, height: BAKE.h }} />
);
export const Bgp: React.FC<{ name: string }> = ({ name }) => (
  <Img src={staticFile(`bake/${name}.png`)} style={{ position: "absolute", left: BAKE.x, top: BAKE.y, width: BAKE.w, height: BAKE.h }} />
);
/** focus ring: thin orange circle + dashed orbit */
export const Ring: React.FC<{ x: number; y: number; r: number; t: number; tin: number; tout?: number; color?: string; w?: number }> = ({ x, y, r, t, tin, tout = 9999, color = "#F7A64A", w = 4 }) => {
  const k = clamp((t - tin) / 0.35) * (1 - clamp((t - tout) / 0.3)); if (k <= 0) return null;
  const rr = r * (1.6 - 0.6 * sease(clamp((t - tin) / 0.35)));
  return (
    <g opacity={sease(k)}>
      <circle cx={x} cy={y} r={rr} fill="none" stroke={color} strokeWidth={w} />
      <circle cx={x} cy={y} r={rr + r * 0.1 + 8} fill="none" stroke={color} strokeWidth={w * 0.4} opacity={0.55} strokeDasharray="6 10" transform={`rotate(${t * 40} ${x} ${y})`} />
    </g>
  );
};
export const Flash: React.FC<{ t: number; at: number[]; k?: number }> = ({ t, at, k = 0.55 }) => {
  const v = Math.max(0, ...at.map((a) => (t >= a && t < a + 0.12 ? 1 - (t - a) / 0.12 : 0)));
  return v > 0 ? <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: v * k }} /> : null;
};
export const Fade: React.FC<{ t: number; t0: number; t1: number; color?: string; out?: boolean }> = ({ t, t0, t1, color = "#000", out = true }) => {
  const k = sease((t - t0) / (t1 - t0)); const v = out ? k : 1 - k;
  return v > 0.001 ? <div style={{ position: "absolute", inset: 0, background: color, opacity: v }} /> : null;
};
export const Glow: React.FC<{ x: string; y: string; c: string; a: number; r?: number }> = ({ x, y, c, a, r = 45 }) => (
  <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at ${x} ${y}, rgba(${c},${a}), rgba(0,0,0,0) ${r}%)`, mixBlendMode: "screen" }} />
);
/** small world-anchored caption in the style's gold capsule */
export const WLabel: React.FC<{ t: number; tin: number; tout?: number; x: number; y: number; text: string; size?: number }> = ({ t, tin, tout = 9999, x, y, text, size = 26 }) => {
  const k = sease(clamp((t - tin) / 0.4)) * (1 - sease(clamp((t - tout) / 0.35))); if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y - (1 - k) * 12, transform: "translate(-50%,-100%)", opacity: k, fontFamily: MONT, fontWeight: 800, fontSize: size, letterSpacing: 1.2, color: GOLD,
      background: "rgba(18,14,22,0.66)", border: "2px solid rgba(242,193,78,0.45)", borderRadius: 999, padding: `${size * 0.3}px ${size * 0.8}px ${size * 0.25}px`, whiteSpace: "nowrap" }}>{text}</div>
  );
};

/* ----------------------------------------------------------------- props */
/** giant head seen up close: black disc with a white eye (local units = px of the head radius) */
export const GiantEye: React.FC<{ x: number; y: number; r: number; look?: { x: number; y: number }; pupil?: number; lid?: number; rim?: string }> = ({ x, y, r, look = { x: 0, y: 0 }, pupil = 1, lid = 0, rim = "#9fc4ff" }) => {
  const ex = x - r * 0.28, ey = y - r * 0.05, rx = r * 0.17, ry = r * 0.21;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#121016" />
      <circle cx={x} cy={y} r={r} fill="none" stroke={rim} strokeWidth={r * 0.012} opacity={0.6} />
      <ellipse cx={ex} cy={ey} rx={rx} ry={ry * (1 - lid)} fill="#F4EFE6" />
      {lid < 0.85 && <><circle cx={ex + look.x * rx * 0.45} cy={ey + look.y * ry * 0.4} r={rx * 0.55 * pupil} fill="#141218" /><circle cx={ex + look.x * rx * 0.45 - rx * 0.18} cy={ey + look.y * ry * 0.4 - rx * 0.2} r={rx * 0.14} fill="#fff" /></>}
      <ellipse cx={x + r * 0.28} cy={ey} rx={rx} ry={ry * (1 - lid)} fill="#F4EFE6" />
      {lid < 0.85 && <circle cx={x + r * 0.28 + look.x * rx * 0.45} cy={ey + look.y * ry * 0.4} r={rx * 0.55 * pupil} fill="#141218" />}
    </g>
  );
};
/** animated flames for a rect area (bottom at y) */
export const Flames: React.FC<{ f: number; x: number; y: number; w: number; h: number; seed?: number }> = ({ f, x, y, w, h, seed = 0 }) => {
  const n = Math.max(3, Math.round(w / 40));
  return (
    <g>
      <ellipse cx={x + w / 2} cy={y - h * 0.3} rx={w * 0.8} ry={h * 0.9} fill="#ff8a3a" opacity={0.28} filter="url(#gSoft)" />
      {Array.from({ length: n }, (_, i) => {
        const fx = x + (i + 0.5) * (w / n), ph = f * 0.35 + i * 1.7 + seed;
        const hh = h * (0.6 + 0.4 * Math.abs(Math.sin(ph)) + 0.2 * vnoise(ph * 0.5));
        const ww = w / n * 1.3, sway = Math.sin(ph * 0.8) * ww * 0.3;
        return <g key={i}>
          <path d={`M ${fx - ww / 2} ${y} Q ${fx - ww * 0.4 + sway} ${y - hh * 0.6} ${fx + sway * 1.6} ${y - hh} Q ${fx + ww * 0.4 + sway} ${y - hh * 0.5} ${fx + ww / 2} ${y} Z`} fill="#ff7a2a" opacity={0.9} />
          <path d={`M ${fx - ww / 4} ${y} Q ${fx - ww * 0.2 + sway} ${y - hh * 0.35} ${fx + sway} ${y - hh * 0.6} Q ${fx + ww * 0.2 + sway} ${y - hh * 0.3} ${fx + ww / 4} ${y} Z`} fill="#ffd36a" />
        </g>;
      })}
    </g>
  );
};
export const Smoke: React.FC<{ f: number; x: number; y: number; w: number; n?: number; color?: string; rise?: number }> = ({ f, x, y, w, n = 10, color = "#2a2430", rise = 600 }) => (
  <g filter="url(#gSoft)">
    {Array.from({ length: n }, (_, i) => {
      const p = ((f * 0.004 + i / n) % 1);
      return <circle key={i} cx={x + (random(`sm${i}`) - 0.5) * w + Math.sin(p * 6 + i) * 30 + p * 120} cy={y - p * rise} r={w * 0.25 * (0.5 + p)} fill={color} opacity={0.55 * (1 - p)} />;
    })}
  </g>
);
export const SoftDefs: React.FC = () => (
  <defs>
    <filter id="gSoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18" /></filter>
    <filter id="gSoft6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
    <linearGradient id="gBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#eef4ff" stopOpacity={0.55} /><stop offset="1" stopColor="#eef4ff" stopOpacity={0} /></linearGradient>
    <linearGradient id="gWarmBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd9a0" stopOpacity={0.55} /><stop offset="1" stopColor="#ffd9a0" stopOpacity={0.02} /></linearGradient>
  </defs>
);
export const Heli: React.FC<{ x: number; y: number; s: number; f: number; beamTo?: { x: number; y: number }; beamW?: number }> = ({ x, y, s, f, beamTo, beamW = 160 }) => (
  <g>
    {beamTo && <path d={`M ${x} ${y + 20 * s} L ${beamTo.x - beamW} ${beamTo.y} L ${beamTo.x + beamW} ${beamTo.y} Z`} fill="url(#gBeam)" opacity={0.7} />}
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={70} ry={34} fill="#14141c" />
      <rect x={50} y={-10} width={130} height={14} rx={6} fill="#14141c" /><rect x={170} y={-34} width={10} height={40} fill="#14141c" />
      <rect x={-6} y={-48} width={12} height={16} fill="#14141c" />
      <rect x={-150 + Math.sin(f * 2.1) * 30} y={-52} width={300 - Math.abs(Math.sin(f * 2.1)) * 60} height={6} rx={3} fill="#2a2a34" />
      <path d="M -40 -6 Q -30 -26 0 -26 L 10 -6 Z" fill="#7ab0d0" opacity={0.6} />
      <circle cx={-60} cy={20} r={6} fill={f % 24 < 3 ? "#ff4a4a" : "#401010"} />
      <rect x={-50} y={30} width={100} height={6} fill="#14141c" />
    </g>
  </g>
);
/** simple vehicle silhouettes */
export const Bus: React.FC<{ x: number; y: number; s: number; doorOpen: number; lit?: number }> = ({ x, y, s, doorOpen, lit = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={600} cy={6} rx={640} ry={22} fill="#000" opacity={0.35} />
    <rect x={0} y={-400} width={1200} height={370} rx={30} fill="#3f6fa0" />
    <rect x={0} y={-140} width={1200} height={30} fill="#2c5078" />
    {Array.from({ length: 6 }, (_, i) => <rect key={i} x={170 + i * 170} y={-360} width={150} height={150} rx={8} fill={lit ? "#ffe3a8" : "#1e2a3a"} opacity={0.92} />)}
    {Array.from({ length: 6 }, (_, i) => <rect key={"p" + i} x={190 + i * 170} y={-300} width={34} height={90} rx={16} fill="#2a2a34" opacity={i % 2 ? 0.7 : 0} />)}
    <rect x={20} y={-370} width={120} height={330} rx={6} fill="#22303e" />
    <rect x={20} y={-370} width={60 * (1 - doorOpen)} height={330} fill="#9fc2dc" opacity={0.8} /><rect x={140 - 60 * (1 - doorOpen)} y={-370} width={60 * (1 - doorOpen)} height={330} fill="#9fc2dc" opacity={0.8} />
    <rect x={1170} y={-260} width={30} height={40} rx={6} fill="#ffefb0" /><rect x={1060} y={-395} width={130} height={40} rx={6} fill="#1a1a22" /><text x={1125} y={-365} textAnchor="middle" fontFamily={MONT} fontWeight={800} fontSize={28} fill="#ffb84a">42</text>
    {[200, 960].map((wx) => <g key={wx}><circle cx={wx} cy={-30} r={60} fill="#16161c" /><circle cx={wx} cy={-30} r={26} fill="#8a8a96" /></g>)}
  </g>
);
export const Truck: React.FC<{ x: number; y: number; s: number; color?: string }> = ({ x, y, s, color = "#c9c2b0" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-300} y={-240} width={420} height={210} rx={10} fill={color} />
    <path d="M 130 -30 L 130 -190 L 240 -190 L 290 -110 L 290 -30 Z" fill="#b84a3a" /><path d="M 150 -170 L 225 -170 L 262 -110 L 150 -110 Z" fill="#9fc2dc" />
    <circle cx={292} cy={-60} r={10} fill="#fff3c4" />
    {[-220, -80, 210].map((wx) => <g key={wx}><circle cx={wx} cy={-28} r={34} fill="#16161c" /><circle cx={wx} cy={-28} r={14} fill="#8a8a96" /></g>)}
  </g>
);
export const Boat: React.FC<{ x: number; y: number; s: number; f: number; lamp?: boolean }> = ({ x, y, s, f, lamp = true }) => (
  <g transform={`translate(${x} ${y + Math.sin(f * 0.12) * 3}) rotate(${Math.sin(f * 0.09) * 2}) scale(${s})`}>
    <path d="M -110 0 L 110 0 L 80 40 L -90 40 Z" fill="#e9e1d4" /><rect x={-110} y={-6} width={220} height={10} fill="#b84a3a" />
    {lamp && <><rect x={60} y={-90} width={6} height={86} fill="#2a2a30" /><circle cx={63} cy={-92} r={9} fill="#fff1c8" /><circle cx={63} cy={-92} r={50} fill="#ffcf86" opacity={0.35} filter="url(#gSoft6)" /></>}
  </g>
);
/** hands of the hero holding something (screen space), orange sleeves */
export const HeroHand: React.FC<{ x: number; y: number; flip?: boolean; s?: number; rot?: number }> = ({ x, y, flip, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${(flip ? -1 : 1) * s} ${s})`} filter="url(#rimWarmR)">
    <path d="M -260 260 L -40 40 L 30 90 L -150 330 Z" fill="#E07B2E" /><path d="M -260 260 L -150 330 L -200 380 L -300 300 Z" fill="#b8601f" />
    <ellipse cx={0} cy={60} rx={70} ry={95} fill="#141218" transform="rotate(-30)" />
    {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={64} cy={-20 + i * 46} rx={34} ry={24} fill="#141218" />)}
  </g>
);
/** title line pieces */
export const titleIn = (t: number, t0: number) => ({ k: clamp((t - t0) / 0.3), pop: 0.82 + 0.18 * easeOutBack(clamp((t - t0) / 0.3), 2) });

export { SeatChair } from "../../cine/handmade";
