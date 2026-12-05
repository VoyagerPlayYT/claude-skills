/* 20-second look test for the "cine" style (24 fps, letterbox, rim-lit silhouettes, practical light, DOF) */
import React, { useEffect, useState } from "react";
import { AbsoluteFill, useCurrentFrame, delayRender, continueRender, random, staticFile, Img } from "remotion";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { Cam, Layer, Live, BAKE } from "../v2/core";
import { Stickman, POSES, poseAt, CharCfg } from "../char/Stickman";
import { Dust } from "../fx/Fx";
import { Car } from "../v2/bake/kit";
import { clamp } from "../lib/anim";
import { camKeys, sease, smooth, ramp } from "../v3/kit";

export const CFPS = 24;
export const MONT = "'Montserrat', 'Arial Black', sans-serif";
export const GOLD = "#F2C14E";
export const BAR = 62;
const ST = POSES.stand();

export const useMont = () => {
  const [h] = useState(() => delayRender("mont"));
  useEffect(() => { Promise.all([document.fonts.load("800 40px Montserrat"), document.fonts.load("900 40px Montserrat")]).then(() => continueRender(h)); }, [h]);
};

/* ---------------------------------------------------------------- rim-lit character */
export const RimDefs: React.FC = () => (
  <defs>
    {([["rimWarmL", "#ffb36b", -5, -2], ["rimWarmR", "#ffb36b", 5, -2], ["rimCoolL", "#9fc4ff", -5, -2], ["rimCoolR", "#9fc4ff", 5, -2], ["rimPinkR", "#ff9fc0", 5, -2], ["rimWarmCloseR", "#ffb36b", 2.5, -1.2]] as [string, string, number, number][]).map(([id, c, dx, dy]) => (
      <filter key={id} id={id} x="-30%" y="-30%" width="160%" height="160%">
        <feOffset in="SourceAlpha" dx={dx} dy={dy} result="o" />
        <feGaussianBlur in="o" stdDeviation={0.7} result="ob" />
        <feFlood floodColor={c} result="c" />
        <feComposite in="c" in2="ob" operator="in" result="rim" />
        <feComposite in="rim" in2="SourceAlpha" operator="out" result="edge" />
        <feGaussianBlur in="edge" stdDeviation={2.5} result="glow" />
        <feComponentTransfer in="glow" result="glowA"><feFuncA type="linear" slope={0.35} /></feComponentTransfer>
        <feMerge><feMergeNode in="glowA" /><feMergeNode in="edge" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
    ))}
    <filter id="clothShade" x="-10%" y="-10%" width="120%" height="120%"><feComponentTransfer><feFuncR type="linear" slope={0.82} /><feFuncG type="linear" slope={0.82} /><feFuncB type="linear" slope={0.88} /></feComponentTransfer></filter>
  </defs>
);
type CM = React.ComponentProps<typeof Stickman> & { rim: string };
export const CineMan: React.FC<CM> = ({ rim, ...p }) => <g filter={`url(#${rim})`}><Stickman {...p} outline="rgba(0,0,0,0)" shadow={false} /></g>;

export const HERO: CharCfg = { body: "hoodie", color: "#D8423A", pants: "#1d1a22", acc: [] };
export const MOM: CharCfg = { body: "coat", color: "#4E7F5E", pants: "#2a2630", acc: ["bun"], accColor: { bun: "#141218" } };

/* ---------------------------------------------------------------- on-screen text */
export const Hud: React.FC<{ t: number; text: string; tin: number }> = ({ t, text, tin }) => {
  const k = sease(clamp((t - tin) / 0.6));
  return (
    <div style={{ position: "absolute", left: 46, top: BAR + 24, opacity: k, transform: `translateX(${(1 - k) * -16}px)`, fontFamily: MONT, fontWeight: 800, fontSize: 25, letterSpacing: 1.5,
      color: GOLD, background: "rgba(18,14,22,0.62)", border: "2px solid rgba(242,193,78,0.45)", borderRadius: 999, padding: "8px 22px 7px", whiteSpace: "nowrap" }}>{text}</div>
  );
};
export const Letterbox: React.FC = () => (<><div style={{ position: "absolute", left: 0, right: 0, top: 0, height: BAR, background: "#000" }} /><div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: BAR, background: "#000" }} /></>);
export const Grade: React.FC<{ f: number; vig?: number; warm?: number }> = ({ f, vig = 0.55, warm = 0 }) => {
  const ox = Math.floor(random(`cgx${f}`) * 512), oy = Math.floor(random(`cgy${f}`) * 512);
  return (
    <>
      {warm > 0 && <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 60% 35%, rgba(255,180,110,${warm}), rgba(255,180,110,0) 60%)`, mixBlendMode: "screen" }} />}
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(8,4,14,${vig}) 100%)` }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${staticFile("fx/grain.png")})`, backgroundPosition: `${ox}px ${oy}px`, opacity: 0.06, mixBlendMode: "overlay" }} />
    </>
  );
};
export const Bg: React.FC<{ name: string }> = ({ name }) => <Img src={staticFile(`bake/${name}`)} style={{ position: "absolute", left: BAKE.x, top: BAKE.y, width: BAKE.w, height: BAKE.h }} />;

/* ---------------------------------------------------------------- kitchen */
export const Pendant: React.FC<{ x: number; y: number; f: number; on?: number }> = ({ x, y, f, on = 1 }) => {
  const sw = Math.sin(f * 0.05) * 1.2;
  return (
    <g transform={`rotate(${sw} ${x} -300)`}>
      <line x1={x} y1={-300} x2={x} y2={y - 40} stroke="#1a1414" strokeWidth={5} />
      <path d={`M ${x - 520} 1000 L ${x - 70} ${y + 10} L ${x + 70} ${y + 10} L ${x + 520} 1000 Z`} fill="url(#cone)" opacity={0.38 * on} />
      <path d={`M ${x - 80} ${y} Q ${x} ${y - 90} ${x + 80} ${y} Z`} fill="#2b2420" />
      <ellipse cx={x} cy={y + 2} rx={80} ry={12} fill="#ffe6b0" opacity={on} />
      <circle cx={x} cy={y + 14} r={90} fill="#ffd08a" opacity={0.35 * on} style={{ filter: "blur(24px)" }} />
    </g>
  );
};
export const KitchenDefs: React.FC = () => (
  <defs><linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd9a0" stopOpacity={0.55} /><stop offset="1" stopColor="#ffd9a0" stopOpacity={0} /></linearGradient></defs>
);
export const Phone: React.FC<{ x: number; y: number; s: number; rot?: number; views: string; glow?: number }> = ({ x, y, s, rot = 0, views, glow = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-130} y={-230} width={260} height={460} rx={34} fill="#101016" stroke="#2c2c36" strokeWidth={6} />
    <rect x={-114} y={-206} width={228} height={412} rx={20} fill="#1b1a26" />
    <defs><linearGradient id="thumb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a4f8a" /><stop offset="0.6" stopColor="#e39a86" /><stop offset="1" stopColor="#f6c58e" /></linearGradient></defs>
    <rect x={-104} y={-194} width={208} height={150} rx={10} fill="url(#thumb)" />
    <rect x={-104} y={-80} width={208} height={36} fill="#3c2f4a" opacity={0.6} />
    <g transform="translate(20 -78) scale(0.07)"><Stickman id="thumbMan" x={0} y={0} scale={1} frame={0} cfg={HERO} pose={POSES.walk(1)} alive={0} shadow={false} /></g>
    <rect x={-104} y={-36} width={208} height={8} rx={4} fill="#3a384a" /><rect x={-104} y={-36} width={90} height={8} rx={4} fill={GOLD} />
    <rect x={-104} y={-14} width={160} height={14} rx={7} fill="#3a384a" /><rect x={-104} y={10} width={110} height={12} rx={6} fill="#2e2d3c" />
    <text x={0} y={78} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={Math.min(58, 330 / Math.max(1, views.length))} fill="#fff">{views}</text>
    <text x={0} y={116} textAnchor="middle" fontFamily={MONT} fontWeight={800} fontSize={24} fill="#fff" opacity={0.92}>ПРОСМОТРОВ</text>
    <rect x={-114} y={-206} width={228} height={412} rx={20} fill="#9fd0ff" opacity={0.12 * glow} />
  </g>
);

export const Kitchen: React.FC<{ f: number; t: number; cam: Cam; blurBg?: number; hero: React.ReactNode; momOn?: boolean; fg?: React.ReactNode }> = ({ f, t, cam, blurBg = 0, hero, momOn = true, fg }) => (
  <>
    <Layer cam={cam} p={0.92} blur={blurBg}><Bg name="cine_kitchen_bg.jpg" /></Layer>
    <Layer cam={cam} p={1} blur={blurBg * 0.6}><Live><RimDefs /><KitchenDefs />
      {momOn && <CineMan rim="rimWarmR" id="mom" x={540} y={1005} scale={0.82} frame={f} cfg={MOM} seed={3} turn={-0.9} expr="neutral" look={{ x: -0.8, y: 0.3 }}
        pose={{ ...ST, armL: [-35 + Math.sin(t * 1.6) * 8, -70], armR: [-25, -75] }} />}
    </Live></Layer>
    <Layer cam={cam} p={1}><Live><RimDefs /><KitchenDefs /><Pendant x={1330} y={330} f={f} />{hero}</Live><Bg name="cine_kitchen_table.png" /><Live><Dust f={f} x={900} y={340} w={860} h={600} n={40} color="#ffe6b8" /></Live></Layer>
    {fg}
  </>
);

/* ---------------------------------------------------------------- shots */
const heroSit = (t: number) => poseAt(t, [[0, { ...POSES.sit(-1), armL: [-80, -40], armR: [-60, -55] }], [6.55, { ...POSES.sit(-1), armL: [-80, -40], armR: [-60, -55], tilt: 8, headTilt: 8 }]], 0.45);
const ShotA: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const cam = camKeys(t, [[0, { x: 1010, y: 570, z: 1.04 }], [5.2, { x: 1120, y: 590, z: 1.14 }]]);
  return (
    <AbsoluteFill style={{ background: "#120c10", overflow: "hidden" }}>
      <Kitchen f={f} t={t} cam={cam} hero={
        <CineMan rim="rimWarmL" id="hero" x={1520} y={1105} scale={1.05} frame={f} cfg={HERO} seed={1} turn={-0.7} expr="neutral" look={{ x: -0.6, y: 0.7 }} pose={heroSit(t)}
          handFx={{ R: <Phone x={-30} y={-30} s={0.32} rot={-70} views="100" /> }} />} />
      <Grade f={f} warm={0.12} />
      <Hud t={t} text="ДЕНЬ 1 · 100 ПРОСМОТРОВ" tin={0.8} />
    </AbsoluteFill>
  );
};
const ShotB: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const cam = camKeys(t, [[5.0, { x: 1380, y: 680, z: 2.2 }], [8.7, { x: 1410, y: 672, z: 2.45 }]]);
  const shock = t > 6.55;
  return (
    <AbsoluteFill style={{ background: "#120c10", overflow: "hidden" }}>
      <Kitchen f={f} t={t} cam={cam} blurBg={14} momOn hero={
        <CineMan rim="rimWarmCloseR" id="heroB" x={1520} y={1105} scale={1.05} frame={f} cfg={HERO} seed={1} turn={-0.7} expr={shock ? "shock" : "neutral"} look={shock ? { x: -0.3, y: 0.4 } : { x: -0.6, y: 0.75 }} pose={{ ...heroSit(t), armL: [-30, -60], armR: [-20, -70] }} />} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 30% 80%, rgba(150,200,255,${shock ? 0.16 : 0.08}), rgba(0,0,0,0) 45%)`, mixBlendMode: "screen" }} />
      <Grade f={f} warm={0.1} vig={0.65} />
      <Hud t={t} text="ДЕНЬ 1 · 100 ПРОСМОТРОВ" tin={-1} />
    </AbsoluteFill>
  );
};
export const Hand: React.FC<{ x: number; y: number; flip?: boolean }> = ({ x, y, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} filter="url(#rimWarmR)">
    <path d="M -260 260 L -40 40 L 30 90 L -150 330 Z" fill="#D8423A" /><path d="M -260 260 L -150 330 L -200 380 L -300 300 Z" fill="#b8342e" />
    <ellipse cx={0} cy={60} rx={70} ry={95} fill="#141218" transform="rotate(-30)" />
    {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={64} cy={-20 + i * 46} rx={34} ry={24} fill="#141218" />)}
  </g>
);
const ShotC: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const k = (t - 8.6) / 3.0;
  const flip = smooth(t, 9.9, 10.3);
  const views = t < 9.9 ? "100" : "200";
  const pop = t >= 9.9 ? 1 + 0.08 * Math.sin(clamp((t - 9.9) / 0.35) * Math.PI) : 1;
  const cam: Cam = { x: 1300, y: 620, z: 1.6 };
  return (
    <AbsoluteFill style={{ background: "#120c10", overflow: "hidden" }}>
      <Kitchen f={f} t={t} cam={cam} blurBg={22} momOn={false} hero={null} />
      <div style={{ position: "absolute", inset: 0, background: "rgba(20,10,10,0.35)" }} />
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}>
        <RimDefs />
        <g transform={`translate(${960 + k * 30} ${560 - k * 10}) scale(${(1.55 + k * 0.08) * pop}) translate(-960 -560)`}>
          <Phone x={960} y={560} s={1} rot={-5} views={views} glow={flip} />
          <Hand x={1135} y={735} flip /><Hand x={785} y={745} />
        </g>
      </svg>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 50%, rgba(160,210,255,${0.12 + 0.12 * flip}), rgba(0,0,0,0) 40%)`, mixBlendMode: "screen" }} />
      <Grade f={f} vig={0.7} />
      <Hud t={t} text="ДЕНЬ 1 · 100 ПРОСМОТРОВ" tin={-1} />
    </AbsoluteFill>
  );
};
const ShotD: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const a = sease(clamp((t - 11.9) / 0.7));
  const up = smooth(t, 13.5, 14.3);
  const line = sease(clamp((t - 12.4) / 0.6));
  const days: [string, string][] = [["ДЕНЬ 1:", "100"], ["ДЕНЬ 2:", "200"], ["ДЕНЬ 3:", "400"], ["ДЕНЬ 4:", "800"]];
  const X = [150, 420, 760, 1260];
  return (
    <AbsoluteFill style={{ background: "#0b0809", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 62%, rgba(150,95,45,0.55) 0%, rgba(60,35,20,0.25) 30%, rgba(0,0,0,0) 62%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 400 - up * 300, textAlign: "center", opacity: a, transform: `scale(${1 - up * 0.52})`, transformOrigin: "50% 0%", fontFamily: MONT, fontWeight: 900, color: "#fff", letterSpacing: 2, lineHeight: 1.12 }}>
        <div style={{ fontSize: 66 }}>ЧТО ЕСЛИ ТВОИ ПРОСМОТРЫ</div>
        <div style={{ fontSize: 66 }}>РОСЛИ В <span style={{ color: GOLD }}>×2</span> КАЖДЫЙ ДЕНЬ?</div>
        <div style={{ width: 640 * line, height: 3, background: "rgba(242,193,78,0.7)", margin: "22px auto 0" }} />
      </div>
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}>
        {days.map(([d, v], i) => {
          const ti = 14.2 + i * 0.42, p = sease(clamp((t - ti) / 0.4));
          const x0 = i ? X[i - 1] : X[0] - 40, x1 = X[i];
          return (
            <g key={i} opacity={p}>
              <line x1={x0} y1={560} x2={x0 + (x1 - x0) * p} y2={560} stroke={GOLD} strokeWidth={3} />
              <circle cx={x1} cy={560} r={6} fill={GOLD} />
              <text x={x1} y={530} textAnchor="middle" fontFamily={MONT} fontWeight={800} fontSize={24} fill="#fff">{d}</text>
              <text x={x1} y={612} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={44} fill={GOLD}>{v}</text>
            </g>
          );
        })}
        {t > 15.9 && <g opacity={sease(clamp((t - 15.9) / 0.4))}><line x1={1260} y1={560} x2={1260 + 400 * sease(clamp((t - 15.9) / 0.6))} y2={560} stroke={GOLD} strokeWidth={3} /><text x={1700} y={574} fontFamily={MONT} fontWeight={900} fontSize={44} fill={GOLD}>…</text></g>}
      </svg>
      <Grade f={f} vig={0.5} />
    </AbsoluteFill>
  );
};
export const StreetLamp: React.FC<{ x: number; f: number }> = ({ x, f }) => (
  <g>
    <path d={`M ${x - 230} 1000 L ${x + 30} 430 L ${x + 90} 430 L ${x + 330} 1000 Z`} fill="url(#scone)" opacity={0.5 + Math.sin(f * 0.3 + x) * 0.02} />
    <ellipse cx={x + 60} cy={880} rx={240} ry={40} fill="#ffcf86" opacity={0.18} style={{ filter: "blur(10px)" }} />
    <rect x={x - 6} y={400} width={12} height={460} fill="#141218" />
    <path d={`M ${x} 410 Q ${x + 10} 380 ${x + 60} 384`} stroke="#141218" strokeWidth={10} fill="none" />
    <path d={`M ${x + 30} 380 L ${x + 92} 380 L ${x + 84} 420 L ${x + 38} 420 Z`} fill="#141218" />
    <ellipse cx={x + 61} cy={421} rx={24} ry={6} fill="#fff1c8" /><circle cx={x + 61} cy={430} r={50} fill="#ffcf86" opacity={0.35} style={{ filter: "blur(14px)" }} />
  </g>
);
const ShotE: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const hx = ramp(t, 15.2, 21.0, 280, 1240);
  const cam = camKeys(t, [[15.2, { x: 700, y: 600, z: 1.12 }], [20.5, { x: 1180, y: 610, z: 1.18 }]]);
  const underLamp = [200, 900, 1600].some((lx) => Math.abs(hx - (lx + 60)) < 220);
  const carX = ramp(t, 17.2, 19.4, 2700, -700);
  const out = smooth(t, 19.6, 20.4);
  return (
    <AbsoluteFill style={{ background: "#070612", overflow: "hidden" }}>
      <Layer cam={cam} p={0.6}><Bg name="cine_street_bg.jpg" /></Layer>
      <Layer cam={cam} p={1}><Live>
        <defs><linearGradient id="scone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd9a0" stopOpacity={0.5} /><stop offset="1" stopColor="#ffd9a0" stopOpacity={0.02} /></linearGradient></defs>
        <RimDefs />
        {[200, 900, 1600, 2300].map((x) => <StreetLamp key={x} x={x} f={f} />)}
        <CineMan rim={underLamp ? "rimWarmR" : "rimCoolL"} id="heroE" x={hx} y={850} scale={0.62} frame={f} cfg={HERO} seed={2} turn={0.5} expr="happy" look={{ x: 0.6, y: 0.4 }}
          pose={{ ...POSES.walk(hx * 0.03), tilt: 2 }} handFx={{ R: <Phone x={0} y={-10} s={0.16} rot={-20} views="200" /> }} />
        <ellipse cx={hx} cy={852} rx={60} ry={9} fill="#000" opacity={0.35} />
      </Live></Layer>
      <Layer cam={cam} p={1.25}><Live>
        <g transform={`translate(${carX} 1000) scale(-1.15 1.15)`}><Car x={0} y={0} s={1} color="#2f3a5a" /><path d="M 190 -40 L 760 -120 L 760 40 Z" fill="#fff3c4" opacity={0.18} /><circle cx={185} cy={-52} r={18} fill="#fff6d8" /></g>
      </Live></Layer>
      <Grade f={f} vig={0.6} />
      <Hud t={t} text="ДЕНЬ 2 · 200 ПРОСМОТРОВ" tin={15.8} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: out }} />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- sequence with soft transitions */
const SHOTS: [number, number, React.FC<{ f: number; t: number }>][] = [[0, 5.0, ShotA], [5.0, 8.6, ShotB], [8.6, 11.6, ShotC], [11.6, 15.4, ShotD], [15.4, 20.5, ShotE]];
const FADE: Record<number, number> = { 2: 0.0, 3: 0.5, 4: 0.6 }; // cross-fade into shot i (0 = straight cut on action)
export const CineTest: React.FC = () => {
  useMont();
  const f = useCurrentFrame(); const t = f / CFPS;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SHOTS.map(([a, b, C], i) => {
        const fin = FADE[i] ?? 0, fout = FADE[i + 1] ?? 0;
        if (t < a - 0.001 || t >= b + fout) return null;
        const op = fin > 0 ? sease(clamp((t - a) / fin)) : 1;
        return <AbsoluteFill key={i} style={{ opacity: op }}><C f={f} t={t} /></AbsoluteFill>;
      })}
      <Letterbox />
    </AbsoluteFill>
  );
};
