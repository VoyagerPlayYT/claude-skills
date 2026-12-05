/* ЭТАЛОН v3 (после правок заказчика): плавные персонажи без дрожи, органичные появления (Appear), стулья под сидящими (SeatChair),
   предметы на столе/в руке (handPos), руки не отрываются (Palm), навес TarpShelter, понятные чередующиеся крупности, вставки по тексту. */
/* grow-10cm · scenes SC10–SC18. t = GLOBAL seconds. */
import React from "react";
import { random, staticFile } from "remotion";
import { Cam, Layer, Live } from "../../v2/core";
import { POSES, poseAt, Pose } from "../../char/Stickman";
import { Car } from "../../v2/bake/kit";
import { clamp, vnoise } from "../../lib/anim";
import { camKeys, sease, smooth, ramp, easeOutBack } from "../../v3/kit";
import { MONT, GOLD, RimDefs, CineMan, Hud, Grade, Bg, KitchenDefs, Pendant, Phone, StreetLamp } from "../../cine/CineTest";
import { walkPose } from "../../cine/CineTest2";
import { HMan, camShake, Bokeh, CloudBand, Flare, Steam, HMDefs, Birds, BoilDefs, Fireflies, Embers, LightSweep, flicker, ShootingStar, Appear, ap } from "../../cine/handmade";
import { Moth } from "./scenes1";
import { Dust } from "../../fx/Fx";
import { SP, HERO, MOM, MAX, DOC, ANCHOR, BOSS, ST, crowdCfg, floorKnees, floorLegs, mo, handheld, fmt, Shell, Bgj, Ring, Flash, Fade, Glow, WLabel, SoftDefs, Bus, HeroHand, SeatChair } from "./kit";
import { cut, handPos } from "./scenes1";

const STRIDE = 2 * 200 * Math.sin((24 * Math.PI) / 180);
/** cheap tiny person (no filters) */
export const Tiny: React.FC<{ x: number; y: number; h: number; c: string; arms?: number; phone?: boolean; lit?: boolean }> = ({ x, y, h, c, arms = 0, phone, lit }) => {
  const r = h * 0.17;
  return (
    <g>
      <rect x={x - h * 0.06} y={y - h * 0.45} width={h * 0.05} height={h * 0.45} fill="#141218" /><rect x={x + h * 0.01} y={y - h * 0.45} width={h * 0.05} height={h * 0.45} fill="#141218" />
      <rect x={x - h * 0.12} y={y - h * 0.78} width={h * 0.24} height={h * 0.36} rx={h * 0.05} fill={c} />
      <circle cx={x} cy={y - h * 0.78 - r * 0.9} r={r} fill="#141218" />
      <line x1={x - h * 0.1} y1={y - h * 0.72} x2={x - h * 0.2} y2={y - h * (0.5 + arms * 0.45)} stroke="#141218" strokeWidth={h * 0.05} strokeLinecap="round" />
      <line x1={x + h * 0.1} y1={y - h * 0.72} x2={x + h * 0.2} y2={y - h * (0.5 + arms * 0.45)} stroke="#141218" strokeWidth={h * 0.05} strokeLinecap="round" />
      {phone && <rect x={x + h * 0.15} y={y - h * (0.62 + arms * 0.45)} width={h * 0.1} height={h * 0.16} rx={h * 0.02} fill={lit ? "#ffffff" : "#8fc8ff"} />}
    </g>
  );
};

/* ================================================================ SC10 — night, joints clicking (top-down) */
const Bedroom: React.FC<{ f: number; t: number; z: number; cx: number; cy: number; rot: number; dawn: number }> = ({ f, t, z, cx, cy, rot, dawn }) => {
  const clicks = [93.3, 93.85, 94.4];
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(960px,540px) rotate(${rot}deg) scale(${z}) translate(${-cx}px,${-cy}px)`, transformOrigin: "0 0" }}>
      <svg style={{ position: "absolute", left: -600, top: -600, overflow: "visible" }} width={3200} height={2400} viewBox="-600 -600 3200 2400"><RimDefs /><SoftDefs />
        <rect x={-600} y={-600} width={3200} height={2400} fill="#3a2a22" />
        {Array.from({ length: 50 }, (_, i) => <rect key={i} x={-600} y={-600 + i * 50} width={3200} height={3} fill="#000" opacity={0.2} />)}
        <rect x={1700} y={300} width={40} height={600} fill="#2a1c14" /><rect x={1740} y={420} width={700} height={360} fill="#1a120e" />
        <rect x={440} y={380} width={640} height={330} rx={20} fill="#6a7ea0" />
        <rect x={470} y={420} width={150} height={250} rx={30} fill="#e9e1d4" /><rect x={760} y={400} width={300} height={290} fill="#8a9ab8" opacity={0.5} />
        <g transform="translate(1320 545) rotate(-90)">{/* lint-ok: top-down shot, lies on the bed */}<HMan rim="rimCoolR" id="h10" x={0} y={0} scale={1.42} frame={f} cfg={HERO} seed={1} turn={0} expr={t > 99.5 ? "sad" : "neutral"} look={{ x: 0, y: -0.5 }} alive={0.25}
          pose={poseAt(t, [[0, { ...ST, armL: [-25, 10], armR: [25, -10] }], [93.0, { ...ST, armL: [-30, 50], armR: [30, -50] }]], 0.8)} /></g>
        {clicks.map((c, i) => <Ring key={i} x={[1178, 911, 1178][i]} y={[505, 470, 590][i]} r={40} t={t} tin={c} tout={c + 0.5} w={3} />)}
        {/* blinds light stripes */}
        <g opacity={0.9}>{Array.from({ length: 9 }, (_, i) => <rect key={i} x={-200 + i * 220} y={-600} width={90} height={2400} fill={dawn > 0.5 ? "#ffcf96" : "#9fc4ff"} opacity={0.07 + 0.05 * dawn} transform="rotate(25 960 540)" />)}</g>
      </svg>
    </div>
  );
};
const SC10in: React.FC<SP> = ({ f, t }) => {
  const dawn = smooth(t, 99.0, 101.0);
  const A = t < 92.4;
  const view = A ? { z: ramp(t, 89.3, 92.4, 1.75, 1.85), cx: 860, cy: 545, rot: 0 } : { z: ramp(t, 92.4, 104, 1.2, 1.02), cx: 900, cy: 545, rot: 0 };
  return (
    <Shell bg="#1a120e">
      <Bedroom f={f} t={t} {...view} dawn={dawn} />
      <div style={{ position: "absolute", inset: 0, background: "rgba(8,12,40,0.45)", opacity: 1 - dawn * 0.75 }} />
      <Glow x="80%" y="20%" c="255,190,130" a={0.25 * dawn} r={60} />
      <LightSweep t={t} at={96.2} dur={1.6} color="255,236,190" a={0.16} angle={60} /><LightSweep t={t} at={100.4} dur={1.4} color="255,236,190" a={0.12} angle={60} /><Fireflies f={f} n={12} color="#cfe0ff" seed="d10" y0={100} y1={1000} /><Grade f={f} vig={0.7} /><Hud t={t} text="ДЕНЬ 10 · 2,8 М" tin={89.9} />
    </Shell>
  );
};

/* ================================================================ SC11 — day 14, bus stop */
const Shelter: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x} y={392} width={420} height={22} fill="#2a2a34" /><rect x={x} y={392} width={10} height={458} fill="#2a2a34" /><rect x={x + 410} y={392} width={10} height={458} fill="#2a2a34" />
    <rect x={x + 10} y={414} width={400} height={330} fill="#9fc2dc" opacity={0.15} />
    <rect x={x + 300} y={430} width={100} height={260} fill="#ffe3a8" opacity={0.85} /><rect x={x + 310} y={440} width={80} height={120} fill="#e07b2e" opacity={0.6} />
    <rect x={x + 40} y={760} width={240} height={14} fill="#2a2a34" />
    <circle cx={x + 350} cy={560} r={160} fill="#ffe3a8" opacity={0.15} filter="url(#gSoft)" />
  </g>
);
const flashesBus = [104.2, 104.55, 105.3, 106.0, 106.9, 107.5, 108.1];
const StreetStop: React.FC<{ f: number; t: number; cam: Cam; busX: number; door: number; heroPose: Pose; heroExpr: any; front?: boolean }> = ({ f, t, cam, busX, door, heroPose, heroExpr, front }) => {
  const lit = flashesBus.some((a) => t >= a && t < a + 0.12);
  return (
    <>
      <Layer cam={cam} p={0.6}><Bg name="cine_street_bg.jpg" /></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs />
        <defs><linearGradient id="scone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd9a0" stopOpacity={0.5} /><stop offset="1" stopColor="#ffd9a0" stopOpacity={0.02} /></linearGradient></defs>
        <StreetLamp x={500} f={f} /><Shelter x={1080} /><Moth f={f} x={560} y={420} r={40} /><Moth f={f} x={560} y={420} r={28} seed={4} />
        {[1170, 1290, 1400].map((x, i) => <Tiny key={i} x={x} y={850} h={300} c={["#5B8FD6", "#C2565E", "#6CBF73"][i]} arms={0.8} phone lit={lit && i % 2 === 0} />)}
        {!front && <><ellipse cx={880} cy={853} rx={80} ry={10} fill="#000" opacity={0.35} />
        <HMan rim="rimWarmL" id="h11" x={880} y={850} scale={0.98} frame={f} cfg={HERO} seed={1} turn={0.4} expr={heroExpr} look={{ x: 0.6, y: 0.3 }} alive={0.4} pose={heroPose} /></>}
        <Bus x={busX} y={1010} s={1.3} doorOpen={door} />
        {front && <><ellipse cx={900} cy={1083} rx={90} ry={12} fill="#000" opacity={0.4} />
        <HMan rim="rimWarmR" id="h11f" x={900} y={1080} scale={1.06} frame={f} cfg={HERO} seed={1} turn={-0.5} expr={heroExpr} look={{ x: -0.7, y: 0.3 }} alive={0.4} pose={heroPose} /></>}
      </Live></Layer>
    </>
  );
};
const SC11a: React.FC<SP> = ({ f, t }) => (
  <Shell bg="#070612"><StreetStop f={f} t={t} cam={camKeys(t, [[103.64, { x: 1080, y: 620, z: 1.08 }], [108.6, { x: 1120, y: 620, z: 1.16 }]])} busX={3000} door={0} heroPose={{ ...ST, armL: [-20, 30], armR: [20, -30] }} heroExpr="worried" />
    <Flash t={t} at={flashesBus} k={0.35} /><LightSweep t={t} at={105.6} dur={1.0} a={0.14} /><Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 14 · 3,2 М" tin={104.2} /></Shell>
);
const SC11b: React.FC<SP> = ({ f, t }) => {
  const arrive = ramp(t, 108.6, 109.8, 2400, 430), leave = t > 114.0 ? -((t - 114.0) ** 2) * 1400 : 0;
  const door = smooth(t, 109.9, 110.3) * (1 - smooth(t, 113.3, 113.7));
  const bend = poseAt(t, [[0, ST], [110.4, { ...ST, tilt: -34, headTilt: -14, drop: 60, legL: [-20, 60], legR: [-40, 80], armL: [-50, -10], armR: [-10, -30] }], [114.2, { ...ST, armL: [-10, 10], armR: [10, -10] }]], 0.6);
  return (
    <Shell bg="#070612"><StreetStop f={f} t={t} cam={camKeys(t, [[108.6, { x: 860, y: 700, z: 1.12 }], [115.6, { x: 840, y: 690, z: 1.2 }]])} front busX={arrive + leave} door={door} heroPose={bend} heroExpr={t > 113.5 ? "sad" : "worried"} />
      <LightSweep t={t} at={108.7} dur={0.9} a={0.25} angle={80} /><Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 14 · 3,2 М" tin={-1} /></Shell>
  );
};
export const SC10: React.FC<SP> = (p) => cut(p, [[0, SC10in]], [[93.3, 3], [93.85, 3], [94.4, 3]]);
const SC11p: React.FC<SP> = ({ f, t }) => (
  <Shell bg="#070612"><StreetStop f={f} t={t} cam={camKeys(t, [[106.2, { x: 1290, y: 640, z: 1.9 }], [108.6, { x: 1280, y: 640, z: 2.05 }]])} busX={3000} door={0} heroPose={{ ...ST, armL: [-20, 30], armR: [20, -30] }} heroExpr="worried" />
    <Flash t={t} at={flashesBus} k={0.45} /><Grade f={f} vig={0.65} /><Hud t={t} text="ДЕНЬ 14 · 3,2 М" tin={-1} /></Shell>
);
const SC11w: React.FC<SP> = ({ f, t }) => {
  const arrive = ramp(t, 108.6, 109.8, 2400, 430), leave = t > 114.0 ? -((t - 114.0) ** 2) * 1400 : 0;
  const door = smooth(t, 109.9, 110.3) * (1 - smooth(t, 113.3, 113.7));
  return (
    <Shell bg="#070612"><StreetStop f={f} t={t} cam={camKeys(t, [[111.2, { x: 860, y: 720, z: 1.75 }], [113.6, { x: 870, y: 720, z: 1.9 }]])} front busX={arrive + leave} door={door} heroPose={{ ...ST, tilt: -34, headTilt: -14, drop: 60, legL: [-20, 60], legR: [-40, 80], armL: [-50, -10], armR: [-10, -30] }} heroExpr={t > 112.8 ? "sad" : "worried"} />
      <Glow x="30%" y="55%" c="255,230,170" a={0.2} /><Grade f={f} vig={0.65} /><Hud t={t} text="ДЕНЬ 14 · 3,2 М" tin={-1} /></Shell>
  );
};
export const SC11: React.FC<SP> = (p) => cut(p, [[0, SC11a], [106.2, SC11p], [108.6, SC11b], [111.2, SC11w], [113.6, SC11b]], [[109.85, 3], [113.4, 4]]);

/* ================================================================ SC12 — 4 million views */
const SC12in: React.FC<SP> = ({ f, t }) => {
  const k = clamp((t - 116.0) / 3.5), n = 12000 * Math.pow(4000000 / 12000, sease(k));
  const notes = [116.4, 116.9, 117.3, 117.7, 118.0, 118.3, 118.6, 118.9, 119.1];
  return (
    <Shell bg="#110c12" shake={handheld(t, 2.5)}>
      <Layer cam={{ x: 1100, y: 600, z: 1.4 }} p={1}><Bgj name="cine_kitchen_bg" blur={2} /></Layer>
      <div style={{ position: "absolute", inset: 0, background: "rgba(10,10,30,0.55)" }} />
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><RimDefs /><SoftDefs />
        <g transform={`translate(960 560) scale(${1.45 + (t - 115.59) * 0.04}) rotate(-4) translate(-960 -560)`}>
          <Phone x={960} y={560} s={1} views={fmt(n)} glow={0.5 + k * 0.5} />
          <HeroHand x={1135} y={735} flip /><HeroHand x={785} y={745} />
        </g>
        <Ring x={960} y={700} r={200} t={t} tin={119.5} />
        {notes.map((a, i) => {
          const p = t - a; if (p < 0) return null;
          const side = i % 2 ? 1 : -1, x = 960 + side * (440 + random(`n12${i}`) * 280), y = 820 - p * 480;
          return <g key={i} transform={`translate(${x} ${y}) scale(${easeOutBack(clamp(p / 0.25))})`} opacity={clamp(1.4 - p)}><rect x={-90} y={-26} width={180} height={52} rx={26} fill="#1d2233" stroke="#7cc4ff" strokeWidth={3} /><text x={0} y={10} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={26} fill="#fff">♥ {fmt(1000 * (i + 2) * (i + 2))}</text></g>;
        })}
      </svg>
      <Glow x="50%" y="50%" c="120,170,255" a={0.2} />
      <Grade f={f} vig={0.7} /><Hud t={t} text="ДЕНЬ 14 · 3,2 М" tin={-1} />
    </Shell>
  );
};

export const SC12: React.FC<SP> = (p) => cut(p, [[0, SC12in]], [[119.5, 5]]);

/* ================================================================ SC13 — the news, mom turns off the TV */
const SC13a: React.FC<SP> = ({ f, t, mouth }) => {
  const z = 1 + (t - 120.22) * 0.015, tick = (t * 160) % 1600;
  return (
    <Shell bg="#08080e">
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><RimDefs /><SoftDefs />
        <g transform={`translate(960 520) scale(${z}) translate(-960 -520)`}>
          <rect x={250} y={130} width={1420} height={810} rx={24} fill="#16161c" />
          <svg x={290} y={170} width={1340} height={730} viewBox="0 0 1340 730">
            <defs><linearGradient id="stu" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1a2a5a" /><stop offset="1" stopColor="#0c1430" /></linearGradient></defs>
            <rect width={1340} height={730} fill="url(#stu)" />
            {Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 120} y={0} width={4} height={730} fill="#3a5aa0" opacity={0.25} />)}
            <rect x={0} y={480} width={700} height={250} fill="#0a1022" />
            <HMan rim="rimCoolL" id="anc" x={330} y={640} scale={0.62} frame={f} cfg={ANCHOR} seed={21} turn={0.1} expr="neutral" look={{ x: 0.1, y: 0 }} talk={mo(mouth, "anchor", t)} gesture={0.3} pose={{ ...ST, armL: [-30, -60], armR: [30, 60] }} />
            <rect x={60} y={500} width={560} height={30} fill="#0a1022" />
            <rect x={760} y={90} width={500} height={330} fill="#070612" stroke="#fff" strokeWidth={4} />
            <svg x={760} y={90} width={500} height={330} viewBox="600 250 900 600"><image href={staticFile("bake/cine_street_bg.jpg")} x={-480} y={-270} width={2880} height={1620} /></svg>
            <Tiny x={980} y={380} h={60} c="#C2565E" /><Tiny x={1010} y={380} h={60} c="#5B8FD6" />
            <g transform="translate(1060 380) scale(0.2)"><HMan rim="rimWarmL" id="ancInset" x={0} y={0} scale={1} frame={f} cfg={HERO} seed={1} expr="worried" pose={ST} alive={0} /></g>
            <rect x={0} y={560} width={1340} height={110} fill="#c2242a" /><rect x={0} y={560} width={200} height={110} fill="#fff" />
            <text x={100} y={630} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={36} fill="#c2242a">СРОЧНО</text>
            <text x={230} y={630} fontFamily={MONT} fontWeight={900} fontSize={38} fill="#fff">ЖИТЕЛЬ ГОРОДА РАСТЁТ НА 10 СМ В СУТКИ</text>
            <rect x={0} y={670} width={1340} height={60} fill="#0a0a14" />
            <text x={1340 - tick} y={710} fontFamily={MONT} fontWeight={800} fontSize={26} fill="#e8e8f0">ВРАЧИ НЕ МОГУТ ОБЪЯСНИТЬ ЯВЛЕНИЕ  •  ВИДЕО С ОСТАНОВКИ НАБРАЛО 4 МЛН ПРОСМОТРОВ  •  </text>
          </svg>
          <rect x={250} y={130} width={1420} height={810} rx={24} fill="none" stroke="#2a2a34" strokeWidth={8} />
        </g>
        <circle cx={960} cy={520} r={700} fill="#7aa8ff" opacity={0.08} filter="url(#gSoft)" />
      </svg>
      <div style={{ position: "absolute", inset: 0, background: "rgba(150,190,255,0.06)", opacity: Math.abs(Math.sin(f * 0.9)) }} /><Grade f={f} vig={0.7} />
    </Shell>
  );
};
const SC13b: React.FC<SP> = ({ f, t, mouth }) => {
  const off = smooth(t, 128.15, 128.35);
  const cam = camKeys(t, [[127.0, { x: 860, y: 700, z: 1.06 }], [129.3, { x: 900, y: 700, z: 1.12 }]]);
  const momPose = poseAt(t, [[0, { ...POSES.sit(-1), armL: [-80, -40], armR: [-60, -55] }], [127.7, { ...POSES.sit(-1), armL: [-80, -40], armR: [-95, -10] }], [128.6, { ...POSES.sit(-1), armL: [-80, -40], armR: [-50, -60] }]], 0.4);
  return (
    <Shell bg="#08070c">
      <Layer cam={cam} p={1}><Bg name="cine_kitchen_bg.jpg" /><Live><RimDefs /><KitchenDefs /><SoftDefs /><Pendant x={1330} y={330} f={f} on={0.75} />
        <rect x={200} y={470} width={220} height={150} rx={10} fill="#14141a" /><rect x={212} y={482} width={196} height={126} fill={off > 0.5 ? "#0a0a10" : "#5a8ad0"} />
        <SeatChair x={1450} y={1060} s={0.82} dir={-1} /><HMan rim={off > 0.5 ? "rimWarmR" : "rimCoolL"} id="m13" x={1450} y={1060} scale={0.82} frame={f} cfg={MOM} seed={3} turn={-0.6} expr={t > 129.3 ? "sad" : "worried"} look={{ x: -0.8, y: t > 129.3 ? 0.4 : 0 }} talk={mo(mouth, "mom", t)} pose={momPose} />
      </Live><Bg name="cine_kitchen_table.png" /></Layer>
      <div style={{ position: "absolute", inset: 0, background: "rgba(6,8,30,0.5)" }} />
      <Glow x="25%" y="45%" c="110,160,255" a={(0.24 + 0.1 * Math.abs(Math.sin(f * 0.7))) * (1 - off)} r={55} />
      <Glow x="62%" y="30%" c="255,190,120" a={0.12} r={50} />
      {t > 128.15 && t < 128.5 && <div style={{ position: "absolute", left: 0, right: 0, top: 540 - 300 * (1 - (t - 128.15) / 0.35), height: 4 + 600 * (1 - (t - 128.15) / 0.35), background: "rgba(200,225,255,0.35)" }} />}<Fireflies f={f} n={8} color="#ffe6b8" seed="k13" /><Grade f={f} vig={0.7} />
    </Shell>
  );
};
const SC13c: React.FC<SP> = ({ f, t, mouth }) => (
  <Shell bg="#08070c"><Layer cam={camKeys(t, [[129.3, { x: 1420, y: 760, z: 1.85 }], [133.2, { x: 1430, y: 760, z: 2.0 }]])} p={1}><Bgj name="cine_kitchen_bg" blur={1} /><Live><RimDefs />
    <SeatChair x={1450} y={1060} s={0.82} dir={-1} /><HMan rim="rimWarmR" id="m13c" x={1450} y={1060} scale={0.82} frame={f} cfg={MOM} seed={3} turn={-0.4} expr="sad" look={{ x: -0.5, y: 0.5 }} talk={mo(mouth, "mom", t)} pose={{ ...POSES.sit(-1), armL: [-80, -40], armR: [-50, -60], headTilt: 8 }} />
  </Live><Bg name="cine_kitchen_table.png" /></Layer>
    <div style={{ position: "absolute", inset: 0, background: "rgba(6,8,30,0.4)" }} /><Glow x="70%" y="25%" c="255,190,120" a={0.18} r={45} /><Grade f={f} vig={0.72} /></Shell>
);
export const SC13: React.FC<SP> = (p) => cut(p, [[0, SC13a], [127.0, SC13b], [129.3, SC13c]], [[128.2, 3]]);

/* ================================================================ SC14 — day 21, office */
const OFY = 1006, OS = 1.27;
const Chair: React.FC<{ x: number; broken: number }> = ({ x, broken }) => broken <= 0 ? (
  <g><path d={`M ${x - 70} ${OFY - 150} L ${x + 70} ${OFY - 150} L ${x + 80} ${OFY - 120} L ${x - 80} ${OFY - 120} Z`} fill="#2a2c34" /><rect x={x - 6} y={OFY - 120} width={12} height={90} fill="#1a1c22" /><rect x={x - 60} y={OFY - 30} width={120} height={10} fill="#1a1c22" /><rect x={x + 60} y={OFY - 300} width={20} height={170} fill="#2a2c34" /></g>
) : (
  <g>{[[-120, -20, 30], [90, -40, -40], [-30, -10, 80], [160, -15, 10]].map(([dx, dy, r], i) => <rect key={i} x={x + dx * broken} y={OFY - 20 + dy * Math.sin(broken * Math.PI)} width={[140, 20, 120, 60][i]} height={[22, 90, 10, 20][i]} fill="#2a2c34" transform={`rotate(${r * broken} ${x + dx * broken} ${OFY - 20})`} />)}</g>
);
const Office: React.FC<{ f: number; t: number; cam: Cam; heroPose: Pose; heroX: number; heroExpr: any; heroY?: number; dark?: number }> = ({ f, t, cam, heroPose, heroX, heroExpr, heroY = OFY, dark = 0 }) => (
  <>
    <Layer cam={cam} p={0.85}><Bgj name="g_office" /></Layer>
    <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs />
      {[[360, "#5B8FD6"], [1560, "#C2565E"], [1760, "#6CBF73"]].map(([x, c], i) => <SeatChair key={"ch" + i} x={x as number} y={OFY} s={0.57} dir={i === 0 ? -1 : 1} color="#2a2c34" />)}
      {[[360, "#5B8FD6"], [1560, "#C2565E"], [1760, "#6CBF73"]].map(([x, c], i) => <HMan key={i} rim="rimCoolL" id={"cw" + i} x={x as number} y={OFY} scale={0.57} frame={f} cfg={crowdCfg(i + 1)} seed={30 + i} turn={i === 0 ? 0.7 : -0.7} expr={t > 135 ? "shock" : "neutral"} look={{ x: i === 0 ? 0.9 : -0.9, y: -0.4 }} pose={POSES.sit(i === 0 ? -1 : 1)} />)}
      <rect x={700} y={860} width={540} height={18} fill="#c9ccd4" /><rect x={710} y={878} width={14} height={128} fill="#6a6e78" /><rect x={1216} y={878} width={14} height={128} fill="#6a6e78" /><rect x={968} y={860} width={4} height={18} fill="#6a6e78" />
      <rect x={780} y={760} width={150} height={96} rx={6} fill="#14161c" /><rect x={786} y={766} width={138} height={84} fill="#3a6a9a" /><rect x={1020} y={760} width={150} height={96} rx={6} fill="#14161c" /><rect x={1026} y={766} width={138} height={84} fill="#2a3a5a" />
      <Chair x={980} broken={ramp(t, 138.15, 138.6, 0, 1) * (t > 138.1 ? 1 : 0)} />
      {t > 138.15 && Array.from({ length: 14 }, (_, i) => { const d = t - 138.15, a = random(`pa${i}`) * Math.PI; return <rect key={i} x={980 + Math.cos(a) * 500 * Math.min(1, d) * (i % 2 ? 1 : -1)} y={850 - Math.sin(a) * 300 * Math.min(1, d) + d * d * 120} width={30} height={40} fill="#f3f0ea" opacity={Math.max(0, 1 - d / 3)} transform={`rotate(${d * 200 + i * 30} ${980} ${850})`} />; })}
      <HMan rim="rimCoolR" id="h14" x={heroX} y={heroY} scale={OS} frame={f} cfg={HERO} seed={1} turn={0.3} expr={heroExpr} look={{ x: 0.5, y: 0.2 }} alive={0.3} pose={heroPose} />
      <Appear t={t} at={139.4} d={0.5} mode="fade" out={142.3}><HMan rim="rimCoolL" id="boss" x={ramp(t, 139.4, 140.2, 1650, 1500)} y={OFY} scale={0.6} frame={f} cfg={BOSS} seed={44} turn={-0.6} expr="angry" look={{ x: -0.8, y: -0.6 }} gesture={0.3} pose={t < 140.2 ? walkPose((t - 139.4) * 3, -1) : { ...ST, armR: [120, 0] }} /></Appear>
      <rect x={1980} y={600} width={180} height={406} fill="#1a1c22" /><rect x={2000} y={540} width={140} height={50} rx={6} fill="#2a8a4a" /><text x={2070} y={575} textAnchor="middle" fontFamily={MONT} fontWeight={800} fontSize={26} fill="#fff">ВЫХОД</text>
    </Live></Layer>
    {dark > 0 && <div style={{ position: "absolute", inset: 0, background: "#05060c", opacity: dark }} />}
  </>
);
const sitPose = (t: number): Pose => t < 138.15 ? { ...POSES.sit(1), armL: [40, 60], armR: [60, 40] } : poseAt(t, [[138.15, { ...floorLegs(1), armL: [-120, 20], armR: [120, -20] }], [139.0, floorLegs(1)]], 0.4);
const SC14a: React.FC<SP> = ({ f, t }) => {
  const shot = t < 135.0 ? 0 : t < 137.6 ? 2 : 1;
  const cam = shot === 0 ? camKeys(t, [[133.11, { x: 1000, y: 680, z: 1.0 }], [135.0, { x: 1020, y: 670, z: 1.08 }]]) : shot === 2 ? camKeys(t, [[135.0, { x: 1080, y: 640, z: 1.9 }], [137.6, { x: 1090, y: 640, z: 2.05 }]]) : camKeys(t, [[137.6, { x: 990, y: 760, z: 1.7 }], [139.9, { x: 1000, y: 770, z: 1.8 }]]);
  const sh = t > 138.15 && t < 138.6 ? { x: Math.sin(t * 90) * 10, y: Math.cos(t * 70) * 8 } : undefined;
  return (
    <Shell shake={sh}><Office f={f} t={t} cam={cam} heroPose={sitPose(t)} heroX={980} heroY={t < 138.15 ? OFY : ramp(t, 138.15, 138.4, OFY - 30, OFY)} heroExpr={t > 138.15 ? "shock" : "neutral"} />
      <Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 21 · 3,9 М" tin={133.7} /></Shell>
  );
};
const SC14c: React.FC<SP> = ({ f, t }) => (
  <Shell><Office f={f} t={t} cam={camKeys(t, [[139.9, { x: 1200, y: 680, z: 1.3 }], [142.4, { x: 1220, y: 690, z: 1.38 }]])} heroPose={floorLegs(1)} heroX={980} heroExpr="sad" />
    <Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 21 · 3,9 М" tin={-1} /></Shell>
);
const SC14d: React.FC<SP> = ({ f, t }) => {
  const lt = Math.max(0, t - 142.6), x = 1000 + lt * (STRIDE * OS / 0.7);
  const p = t < 142.6 ? floorLegs(1) : { ...walkPose(lt / 0.7, 1, 0.6), tilt: 12, headTilt: 10 };
  return (
    <Shell><Office f={f} t={t} cam={camKeys(t, [[142.4, { x: 1200, y: 660, z: 1.05 }], [145.5, { x: 1400, y: 660, z: 1.1 }]])} heroPose={p} heroX={Math.min(x, 2060)} heroExpr="sad" dark={smooth(t, 144.4, 145.48) * 0.7} />
      <Fireflies f={f} n={6} color="#cfe0ff" seed="o14" /><Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 21 · 3,9 М" tin={-1} /></Shell>
  );
};
export const SC14: React.FC<SP> = (p) => cut(p, [[0, SC14a], [135.0, SC14a], [137.6, SC14a], [139.9, SC14c], [142.4, SC14d]], [[138.15, 12]]);

/* ================================================================ SC15 — day 30, the yard */
const YY = 1050, YS = 0.88, YHX = 600;
const momYardX = (t: number) => Math.max(860, 1520 - Math.max(0, t - 146.0) * (STRIDE * 0.29 / 0.5));
const Pot: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}><rect x={-22} y={-30} width={44} height={30} rx={5} fill="#b0b4bc" /><rect x={-28} y={-34} width={56} height={6} rx={3} fill="#8a8e96" /><rect x={-34} y={-24} width={10} height={5} fill="#8a8e96" /><rect x={24} y={-24} width={10} height={5} fill="#8a8e96" />
    <path d="M -8 -40 q 6 -14 0 -26 M 8 -40 q 6 -14 0 -26" stroke="#e9e9f0" strokeWidth={3} fill="none" opacity={0.5} /></g>
);
/** a real lean-to: blue tarp tied to the building wall at the back, front edge on two wooden poles with guy ropes and stakes,
    a mattress on the ground. The front edge sags and breathes in the wind. */
export const TarpShelter: React.FC<{ t: number }> = ({ t }) => {
  const w = Math.sin(t * 1.9) * 8, w2 = Math.sin(t * 2.6 + 1) * 5;
  const L = { x: 170, y: 560 }, R = { x: 1110, y: 585 }, sag = 46 + w;
  const front = `M ${L.x} ${L.y} Q ${(L.x + R.x) / 2} ${(L.y + R.y) / 2 + sag * 2} ${R.x} ${R.y}`;
  return (
    <g>
      {/* mattress / blanket */}
      <rect x={260} y={1028} width={760} height={30} rx={12} fill="#7a5a8a" /><rect x={260} y={1028} width={760} height={8} rx={4} fill="#9a7aaa" />
      {/* tarp underside: back edge nailed to the wall, front edge on the poles */}
      <path d={`M 300 360 L 1000 372 L ${R.x} ${R.y} Q ${(L.x + R.x) / 2} ${(L.y + R.y) / 2 + sag * 2} ${L.x} ${L.y} Z`} fill="#2f5a9a" />
      <path d={`M 300 360 L 1000 372 L ${R.x} ${R.y} Q ${(L.x + R.x) / 2} ${(L.y + R.y) / 2 + sag * 2} ${L.x} ${L.y} Z`} fill="#000" opacity={0.25} />
      {[0.22, 0.45, 0.68].map((k, i) => <path key={i} d={`M ${300 + 700 * k} ${360 + 12 * k} Q ${L.x + (R.x - L.x) * k + w2} ${520} ${L.x + (R.x - L.x) * k} ${(L.y + (R.y - L.y) * k) + sag * 2 * 4 * k * (1 - k) - 4}`} stroke="#24497e" strokeWidth={5} fill="none" />)}
      <rect x={290} y={350} width={720} height={14} fill="#5a4636" />{/* batten on the wall */}
      <path d={front} stroke="#4a7ac4" strokeWidth={10} fill="none" />
      {[0.1, 0.3, 0.5, 0.7, 0.9].map((k, i) => <circle key={i} cx={L.x + (R.x - L.x) * k} cy={L.y + (R.y - L.y) * k + sag * 2 * 2 * k * (1 - k) * 2 - 2} r={5} fill="#c9ccd4" />)}
      {/* poles, guy ropes, stakes */}
      <rect x={L.x - 9} y={L.y - 12} width={18} height={1050 - L.y + 12} fill="#6b4a2f" /><rect x={R.x - 9} y={R.y - 12} width={18} height={1050 - R.y + 12} fill="#6b4a2f" />
      <path d={`M ${L.x} ${L.y} L 40 1050`} stroke="#d9cdb8" strokeWidth={3} /><path d={`M ${R.x} ${R.y} L 1250 1050`} stroke="#d9cdb8" strokeWidth={3} />
      <rect x={34} y={1036} width={10} height={20} fill="#3a2a1a" /><rect x={1246} y={1036} width={10} height={20} fill="#3a2a1a" />
    </g>
  );
};
const heroYardArm = (t: number): [number, number] => {
  if (t < 152.2) return [60, 60];
  if (t < 154.4) return [72, 18];
  if (t < 156.6) return [165, 80];
  return [60, 60];
};
const Yard: React.FC<{ f: number; t: number; cam: Cam; mouth: Record<string, number[]>; heroExpr: any; maxX: number; maxPose?: Pose; showMax: boolean; blur?: 0 | 1 | 2 }> = ({ f, t, cam, mouth, heroExpr, maxX, maxPose, showMax, blur = 0 }) => {
  const arm = heroYardArm(t);
  const pose: Pose = { ...floorKnees(1), armR: poseAt(t, [[0, { ...ST, armR: [60, 60] }], [152.2, { ...ST, armR: [72, 18] }], [154.4, { ...ST, armR: [165, 80] }], [156.6, { ...ST, armR: [60, 60] }]], 0.6).armR };
  const hp = handPos(YHX, YY, YS, pose.armR, "R", 172);
  const mx = momYardX(t), walking = mx > 860.5;
  const potOnHand = t > 153.4 && t < 157.0;
  const momPose = walking ? walkPose((1520 - mx) / (STRIDE * 0.29), -1) : poseAt(t, [[0, ST], [152.4, { ...ST, armL: [-140, -10], armR: [-120, -20] }], [153.6, { ...ST, armL: [-20, 20], armR: [20, -20] }]], 0.4);
  return (
    <>
      <Layer cam={cam} p={0.9}><Bgj name="g_yard" blur={blur} /></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs />
        <TarpShelter t={t} /><Moth f={f} x={1820} y={790} r={40} /><Moth f={f} x={1820} y={790} r={26} seed={5} />
        <ellipse cx={YHX + 80} cy={YY + 6} rx={260} ry={22} fill="#000" opacity={0.35} />
        <HMan rim="rimWarmR" id="h15" x={YHX} y={YY} scale={YS} frame={f} cfg={HERO} seed={1} turn={0.55} expr={heroExpr} look={{ x: 0.8, y: 0.4 }} alive={0.3} pose={pose} />
        {potOnHand && <Pot x={hp.x + 10} y={hp.y + 4} r={t > 155.4 ? -70 * smooth(t, 155.4, 156.0) : 0} />}
        <HMan rim="rimWarmL" id="m15" x={mx} y={YY} scale={0.29} frame={f} cfg={MOM} seed={3} turn={-0.7} expr="happy" look={{ x: -0.8, y: -0.8 }} pose={momPose} />
        {!potOnHand && t < 153.4 && (() => { const mh = handPos(mx, YY, 0.29, momPose.armL, "L"); return <Pot x={mh.x} y={mh.y + 6} />; })()}
        {showMax && <HMan rim="rimPinkR" id="mx15" x={maxX} y={YY} scale={0.33} frame={f} cfg={MAX} seed={7} turn={maxPose ? 0.6 : -0.6} expr={t > 162.4 ? "neutral" : "happy"} look={{ x: -0.7, y: -0.8 }} talk={mo(mouth, "max", t)} gesture={0.4}
          pose={maxPose ?? { ...ST, armR: [170, 10] }} />}
        {showMax && t < 162.3 && <circle cx={maxX + 22} cy={YY - 0.33 * 560 - 14} r={12} fill="#e0742e" />}
      </Live></Layer>
    </>
  );
};
const SC15a: React.FC<SP> = ({ f, t, mouth }) => (
  <Shell bg="#0b0e26"><Yard f={f} t={t} mouth={mouth} cam={camKeys(t, [[145.48, { x: 920, y: 680, z: 1.02 }], [151.8, { x: 950, y: 700, z: 1.12 }]])} heroExpr="neutral" maxX={0} showMax={false} />
    <Fireflies f={f} n={16} seed="y15" y0={500} y1={1050} /><Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 30 · 4,8 М" tin={146.1} /></Shell>
);
const SC15b: React.FC<SP> = ({ f, t, mouth }) => (
  <Shell bg="#0b0e26"><Yard f={f} t={t} mouth={mouth} blur={1} cam={camKeys(t, [[151.8, { x: 800, y: 860, z: 1.9 }], [157.0, { x: 760, y: 830, z: 2.0 }]])} heroExpr={t > 155.4 ? "happy" : "neutral"} maxX={0} showMax={false} />
    <Glow x="45%" y="60%" c="255,200,140" a={0.15} /><Fireflies f={f} n={16} seed="y15" y0={500} y1={1050} /><Grade f={f} vig={0.65} /><Hud t={t} text="ДЕНЬ 30 · 4,8 М" tin={-1} /></Shell>
);
const SC15c: React.FC<SP> = ({ f, t, mouth }) => (
  <Shell bg="#0b0e26"><Yard f={f} t={t} mouth={mouth} blur={1} cam={camKeys(t, [[157.0, { x: 780, y: 830, z: 1.65 }], [162.3, { x: 800, y: 820, z: 1.75 }]])} heroExpr="neutral" maxX={900} showMax />
    <Fireflies f={f} n={16} seed="y15" y0={500} y1={1050} /><Grade f={f} vig={0.65} /><Hud t={t} text="ДЕНЬ 30 · 4,8 М" tin={-1} /></Shell>
);
const SC15d: React.FC<SP> = ({ f, t, mouth }) => {
  const lt = Math.max(0, t - 163.4), mx = 900 + lt * (STRIDE * 0.33 / 0.5);
  return (
    <Shell bg="#0b0e26"><Yard f={f} t={t} mouth={mouth} cam={camKeys(t, [[162.3, { x: 640, y: 770, z: 2.6 }], [163.6, { x: 650, y: 770, z: 2.6 }], [166.6, { x: 950, y: 720, z: 1.25 }]])} heroExpr={t < 163.7 ? "happy" : "sad"}
      maxX={mx} showMax maxPose={t > 163.4 ? walkPose(lt * 2, 1) : ST} />
      <Fireflies f={f} n={16} seed="y15" y0={500} y1={1050} /><Grade f={f} vig={0.65} /><Hud t={t} text="ДЕНЬ 30 · 4,8 М" tin={-1} /></Shell>
  );
};
export const SC15: React.FC<SP> = (p) => cut(p, [[0, SC15a], [151.8, SC15b], [154.4, SC15b], [157.0, SC15c], [162.3, SC15d]], [[155.6, 4]]);

/* ================================================================ SC16 — day 45, comments */
const COMMENTS: [number, string][] = [[170.55, "ФЕЙК"], [171.33, "МОНСТР"], [172.21, "ЕГО НАДО ИЗУЧАТЬ"], [172.9, "это нейросеть"], [173.2, "уберите его из города"]];
const PHONE_ARM: [number, number] = [150, 35];
const SC16a: React.FC<SP> = ({ f, t }) => {
  // night under the tarp: the giant reads comments on a phone that is tiny in his fingers; screen light on his face
  const cam = camKeys(t, [[167.35, { x: 640, y: 720, z: 1.35 }], [169.6, { x: 640, y: 660, z: 1.9 }], [173.6, { x: 640, y: 650, z: 2.05 }]]);
  const pose: Pose = { ...floorKnees(1), armR: PHONE_ARM, headTilt: 6 };
  const hp = handPos(YHX, YY, YS, PHONE_ARM, "R", 172);
  return (
    <Shell bg="#0b0e26">
      <Layer cam={cam} p={0.9}><Bgj name="g_yard" blur={1} /></Layer>
      <div style={{ position: "absolute", inset: 0, background: "rgba(5,8,25,0.5)" }} />
      <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs /><TarpShelter t={t} />
        <HMan rim="rimCoolL" id="h16a" x={YHX} y={YY} scale={YS} frame={f} cfg={HERO} seed={1} turn={0.4} expr={t > 170.6 ? "sad" : "worried"} look={{ x: 0.5, y: 0.3 }} alive={0.25} pose={pose} />
        <g transform={`translate(${hp.x + 6} ${hp.y - 10}) rotate(-12)`}><rect x={-8} y={-14} width={16} height={28} rx={3} fill="#101016" /><rect x={-6} y={-12} width={12} height={24} rx={2} fill="#dfe8ff" /></g>
        <circle cx={hp.x} cy={hp.y - 30} r={120} fill="#9fc4ff" opacity={0.18} filter="url(#gSoft)" />
      </Live></Layer>
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}>
        {COMMENTS.map(([a, s], i) => {
          const p = t - a; if (p < 0) return null;
          const x = 1300 + (i % 2 ? 120 : -60), y = 250 + i * 95 - p * 10;
          return <g key={i} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * easeOutBack(clamp(p / 0.35))})`} opacity={clamp(p / 0.25)}><rect x={-s.length * 13 - 30} y={-34} width={s.length * 26 + 60} height={68} rx={34} fill="#1a1622" stroke="#e85a6b" strokeWidth={3} /><text x={0} y={12} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={32} fill="#fff">{s}</text></g>;
        })}
      </svg>
      <Fireflies f={f} n={10} seed="p16" /><Grade f={f} vig={0.7} /><Hud t={t} text="ДЕНЬ 45 · 6,3 М" tin={167.9} />
    </Shell>
  );
};
/** insert: on the grass, a huge finger turns the tiny phone face down (the screen is smaller than a fingertip) */
const SC16i: React.FC<SP> = ({ f, t }) => {
  const flip = smooth(t, 174.5, 175.1), lit = 1 - smooth(t, 174.8, 175.1);
  const reach = sease(clamp((t - 173.6) / 0.8)), back = smooth(t, 175.6, 176.4);
  const fx = 1120 - reach * 170 + back * 160 - flip * 30, fy = 400 + reach * 170 - back * 120 + Math.sin(flip * Math.PI) * -30;
  return (
    <Shell bg="#05060f">
      <Layer cam={{ x: 900, y: 1000, z: 2.6 }} p={1}><Bgj name="g_yard" blur={2} /></Layer>
      <div style={{ position: "absolute", inset: 0, background: "rgba(4,6,20,0.55)" }} />
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><RimDefs /><SoftDefs />
        <rect x={0} y={640} width={1920} height={440} fill="#14201a" />
        {Array.from({ length: 70 }, (_, i) => { const x = random(`gr${i}`) * 1920, h = 30 + random(`gh${i}`) * 50; return <path key={i} d={`M ${x} 1080 Q ${x + 6} ${1080 - h} ${x + 12 + Math.sin(t * 2 + i) * 4} ${1080 - h * 1.6}`} stroke="#1f3a2a" strokeWidth={6} fill="none" />; })}
        {/* phone on the grass */}
        <g transform={`translate(860 760) scale(1 ${1 - flip * 2 < 0 ? flip * 2 - 1 : 1 - flip * 2})`}>
          <rect x={-90} y={-46} width={180} height={92} rx={14} fill="#101016" />
          {flip < 0.5 && <rect x={-80} y={-38} width={160} height={76} rx={8} fill="#e9eef8" />}
          {flip < 0.5 && Array.from({ length: 3 }, (_, i) => <rect key={i} x={-66} y={-28 + i * 22} width={i % 2 ? 90 : 120} height={14} rx={5} fill={i % 2 ? "#c9d3e6" : "#ffd0d0"} />)}
        </g>
        <ellipse cx={860} cy={760} rx={300} ry={120} fill="#9fc4ff" opacity={0.2 * lit} filter="url(#gSoft)" />
        {/* the finger comes in from the top right: sleeve + black finger, clearly attached */}
        <g filter="url(#rimCoolL)" transform={`translate(${fx} ${fy})`}>
          <path d="M 0 0 L 900 -420 L 1100 -120 L 160 230 Q 40 260 -20 170 Q -60 80 0 0 Z" fill="#141218" />
          <path d="M 520 -230 L 1100 -500 L 1200 -180 L 640 40 Z" fill="#E07B2E" />
        </g>
        <Ring x={860} y={760} r={130} t={t} tin={176.2} tout={177.4} />
      </svg>
      <Grade f={f} vig={0.7} /><Hud t={t} text="ДЕНЬ 45 · 6,3 М" tin={-1} />
    </Shell>
  );
};
const SC16b: React.FC<SP> = ({ f, t }) => {
  // wide: he lies on his side under the tarp in the dark, phone face down
  const cam = camKeys(t, [[177.6, { x: 900, y: 760, z: 1.25 }], [181.7, { x: 920, y: 770, z: 1.35 }]]);
  return (
    <Shell bg="#05060f">
      <Layer cam={cam} p={0.9}><Bgj name="g_yard" /></Layer>
      <div style={{ position: "absolute", inset: 0, background: "#04050c", opacity: 0.45 + 0.3 * smooth(t, 178.5, 181.5) }} />
      <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs /><TarpShelter t={t} />
        <g transform="translate(1180 975) rotate(-90)">{/* lint-ok: lies on the mattress, side touches it (checked) */}<HMan rim="rimCoolL" id="h16" x={0} y={0} scale={0.9} frame={f} cfg={HERO} seed={1} turn={0} expr="sad" look={{ x: -0.5, y: -0.9 }} alive={0.2}
          pose={{ ...ST, armR: [40, 20], legL: [-8, 20], legR: [10, 30] }} /></g>
        <rect x={1240} y={1036} width={26} height={12} rx={3} fill="#101016" />
      </Live></Layer>
      <Fireflies f={f} n={14} seed="y16" /><Grade f={f} vig={0.75} /><Hud t={t} text="ДЕНЬ 45 · 6,3 М" tin={-1} />
    </Shell>
  );
};
export const SC16: React.FC<SP> = (p) => cut(p, [[0, SC16a], [173.6, SC16i], [177.6, SC16b]]);

/* ================================================================ SC17 — day 60, the hangar */
const HY = 1100, HGS = 1.17, HX = 1200;
const heroHangarX = (t: number) => (t < 182.0 ? 250 : t < 185.5 ? 250 + (t - 182.0) * (STRIDE * HGS / 0.7) : 250 + 3.5 * (STRIDE * HGS / 0.7));
const Scientists: React.FC<{ f: number; t: number }> = ({ f, t }) => (
  <>{[[420, 0.7], [700, -0.6], [1800, -0.7], [1980, 0.6], [2150, -0.5]].map(([x, tr], i) => <HMan key={i} rim="rimCoolL" id={"sc" + i} x={x} y={HY} scale={0.26} frame={f} cfg={i === 2 ? DOC : { body: "coat", color: "#dfe6e8", pants: "#3a4450" }} seed={50 + i} turn={tr} expr="neutral" look={{ x: tr, y: -0.6 }} pose={{ ...ST, armR: [50, 70] }} />)}</>
);
const Cables: React.FC<{ hx: number }> = ({ hx }) => (
  <g fill="none" strokeWidth={6} opacity={0.9}>
    <path d={`M ${hx + 70} 820 Q ${hx + 300} 1150 1660 980`} stroke="#2a2e3a" /><path d={`M ${hx - 70} 830 Q ${hx - 400} 1180 -300 990`} stroke="#2a2e3a" />
    <path d={`M ${hx + 40} 640 Q ${hx + 500} 900 1760 920`} stroke="#3a2e2a" />
    <rect x={hx + 55} y={808} width={30} height={20} fill="#e8c45a" stroke="none" /><rect x={hx - 85} y={818} width={30} height={20} fill="#e8c45a" stroke="none" />
  </g>
);
const Hangar: React.FC<{ f: number; t: number; cam: Cam; hx: number; pose: Pose; expr: any; mouth: Record<string, number[]>; scale?: boolean; blur?: 0 | 1 | 2; doc?: { x: number; y: number; pose: Pose; turn: number } }> = ({ f, t, cam, hx, pose, expr, mouth, scale, blur = 0, doc }) => (
  <>
    <Layer cam={cam} p={0.85}><Bgj name="g_hangar" blur={blur} /></Layer>
    <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs />
      {scale && <g><rect x={hx - 420} y={HY - 30} width={840} height={30} fill="#5a5e6a" /><rect x={hx - 420} y={HY - 34} width={840} height={6} fill="#e8c45a" />
        <Appear t={t} at={191.2} d={0.45} x={1810} y={795}><rect x={1640} y={720} width={340} height={150} rx={10} fill="#0e1016" stroke="#3a3e4a" strokeWidth={6} /><text x={1810} y={820} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={64} fill="#ff6a4a">{fmt(6100 * sease(clamp((t - 191.4) / 1.2)))} КГ</text></Appear></g>}
      {/* a visible floor so every person stands on something (the baked bg has parallax) */}
      <rect x={-800} y={HY} width={3600} height={600} fill="#14161d" /><rect x={-800} y={HY} width={3600} height={4} fill="#3a3e4a" />
      {[420, 700, 1800, 1980, 2150].map((x) => <ellipse key={x} cx={x} cy={HY + 3} rx={34} ry={6} fill="#000" opacity={0.45} />)}
      <ellipse cx={hx} cy={HY + 4} rx={150} ry={16} fill="#000" opacity={0.4} />
      <Cables hx={hx} /><HMDefs />
      <HMan rim="rimCoolL" id="h17" x={hx} y={HY - (scale ? 30 : 0)} scale={HGS} frame={f} cfg={HERO} seed={1} turn={0.3} expr={expr} look={{ x: 0.4, y: 0.4 }} alive={0.35} pose={pose} />
      <Scientists f={f} t={t} />
      {[[-200, 0.3], [420, 0.5], [1500, 0.4], [2100, 0.6]].map(([x, sp], i) => <path key={i} d={`M ${x} 290 L ${x - 260 + Math.sin(t * sp + i) * 220} 1100 L ${x + 260 + Math.sin(t * sp + i) * 220} 1100 Z`} fill="url(#gBeam)" opacity={0.18} />)}
      <Dust f={f} x={0} y={300} w={2000} h={800} n={60} color="#e8f0ff" />
      {doc && <HMan rim="rimCoolR" id="d17" x={doc.x} y={doc.y} scale={0.27} frame={f} cfg={DOC} seed={11} turn={doc.turn} expr="neutral" look={{ x: doc.turn, y: -0.9 }} talk={mo(mouth, "doctor", t)} gesture={0.4} pose={doc.pose} />}
    </Live></Layer>
  </>
);
const SC17a: React.FC<SP> = ({ f, t, mouth }) => {
  const hx = heroHangarX(t), walking = t >= 182.0 && t < 185.5;
  return (
    <Shell bg="#0e1016"><Hangar f={f} t={t} mouth={mouth} cam={camKeys(t, [[181.62, { x: 900, y: 620, z: 0.95 }], [186.8, { x: 1050, y: 640, z: 1.02 }]])} hx={hx} pose={walking ? walkPose((t - 182.0) / 0.7, 1) : ST} expr="worried" />
      <Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 60 · 7,8 М" tin={182.2} /></Shell>
  );
};
const HX_STOP = heroHangarX(186);
const SC17b: React.FC<SP> = ({ f, t, mouth }) => (
  <Shell bg="#0e1016"><Hangar f={f} t={t} mouth={mouth} scale cam={camKeys(t, [[186.8, { x: HX_STOP + 150, y: 1020, z: 2.5 }], [191.1, { x: HX_STOP + 60, y: 560, z: 1.6 }]])} hx={HX_STOP} pose={{ ...ST, armL: [-25, 10], armR: [25, -10] }} expr="neutral" />
    <Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 60 · 7,8 М" tin={-1} /></Shell>
);
const SC17c: React.FC<SP> = ({ f, t, mouth }) => {
  const sy = t > 193.4;
  return (
    <Shell bg="#0e1016"><Hangar f={f} t={t} mouth={mouth} scale cam={camKeys(t, [[191.1, { x: HX_STOP + 300, y: 800, z: 1.25 }], [196.4, { x: HX_STOP + 330, y: 820, z: 1.35 }]])} hx={HX_STOP} pose={{ ...ST, armL: [-25, 10], armR: [30, -10] }} expr={sy ? "worried" : "neutral"} />
      <Layer cam={camKeys(t, [[191.1, { x: HX_STOP + 300, y: 800, z: 1.25 }], [196.4, { x: HX_STOP + 330, y: 820, z: 1.35 }]])} p={1}><Live><RimDefs />
        {sy && <g opacity={smooth(t, 193.4, 193.8)}>
          <path d={`M ${HX_STOP + 160} ${HY - 30} L ${HX_STOP + 130} ${HY - 300} L ${HX_STOP + 190} ${HY - 300} L ${HX_STOP + 220} ${HY - 30}`} stroke="#c9ccd4" strokeWidth={6} fill="none" />
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={HX_STOP + 135 + i * 3} y={HY - 80 - i * 52} width={70 - i * 6} height={5} fill="#c9ccd4" />)}
          <HMan rim="rimCoolR" id="d17s" x={HX_STOP + 160} y={HY - 300} scale={0.27} frame={f} cfg={DOC} seed={11} turn={-0.7} expr="neutral" look={{ x: -0.8, y: -0.3 }} pose={{ ...ST, armL: [-90, 0], armR: [-80, -10] }} />
          <g transform={`translate(${HX_STOP + 70} ${HY - 395}) rotate(-8)`}><rect x={0} y={-20} width={90} height={40} rx={10} fill="#c2242a" /><rect x={-40} y={-4} width={40} height={8} fill="#c9ccd4" /><rect x={90} y={-12} width={20} height={24} fill="#2a2a30" /></g>
        </g>}
      </Live></Layer>
      <Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 60 · 7,8 М" tin={-1} /></Shell>
  );
};
const SC17d: React.FC<SP> = ({ f, t, mouth }) => (
  <Shell bg="#0e1016"><Hangar f={f} t={t} mouth={mouth} scale blur={2} cam={camKeys(t, [[196.4, { x: 1540, y: 960, z: 2.6 }], [202.7, { x: 1520, y: 950, z: 2.75 }]])} hx={HX_STOP} pose={ST} expr="worried"
    doc={{ x: 1560, y: HY, turn: -0.7, pose: poseAt(t, [[0, { ...ST, armR: [50, 70] }], [200.4, { ...ST, armR: [50, 70], armL: [-120, 20] }], [202.3, { ...ST, armR: [50, 70] }]], 0.4) }} />
    <Grade f={f} vig={0.65} /><Hud t={t} text="ДЕНЬ 60 · 7,8 М" tin={-1} /></Shell>
);
const SC17e: React.FC<SP> = ({ f, t, mouth }) => (
  <Shell bg="#0e1016"><Hangar f={f} t={t} mouth={mouth} scale blur={2} cam={camKeys(t, [[202.7, { x: HX_STOP, y: 560, z: 2.3 }], [206.6, { x: HX_STOP, y: 555, z: 2.5 }]])} hx={HX_STOP} pose={ST} expr="sad" />
    <Grade f={f} vig={0.7} /><Hud t={t} text="ДЕНЬ 60 · 7,8 М" tin={-1} /></Shell>
);
export const SC17: React.FC<SP> = (p) => cut(p, [[0, SC17a], [186.8, SC17b], [191.1, SC17c], [193.4, SC17c], [196.4, SC17d], [202.7, SC17e]], [[182.0, 3], [182.7, 3], [183.4, 3], [184.1, 3], [184.8, 3], [192.6, 4]]);

/* ================================================================ SC18 — day 90, the highway */
const HWS = 1.08;
const SC18a: React.FC<SP> = ({ f, t }) => {
  const x = 100 + (t - 206.55) * (STRIDE * HWS / 0.8);
  const cam = camKeys(t, [[206.55, { x: 700, y: 640, z: 1.0 }], [210.3, { x: 800, y: 640, z: 1.05 }]]);
  return (
    <Shell bg="#070a1e">
      <Layer cam={cam} p={0.6}><Bgj name="g_highway" /></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs /><HMan rim="rimCoolR" id="h18a" x={x} y={945} scale={HWS} frame={f} cfg={HERO} seed={1} turn={0.5} expr="neutral" look={{ x: 0.6, y: 0.3 }} alive={0.3} pose={walkPose((t - 206.55) / 0.8, 1)} /></Live></Layer>
      <LightSweep t={t} at={207.6} dur={1.4} a={0.12} angle={90} /><Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 90 · 10,8 М" tin={207.0} />
    </Shell>
  );
};
const SC18b: React.FC<SP> = ({ f, t }) => {
  const slam = 210.95, d = t - slam, brake = smooth(t, 211.2, 212.4);
  const speed = 1 - brake, scroll = ((t - 210.3) * 900 - Math.max(0, t - 211.2) ** 2 * 380) % 220;
  const legY = d < 0 ? -900 : Math.min(0, -900 + d * 9000);
  const sh = d > 0 && d < 0.5 ? { x: Math.sin(d * 90) * 18 * (1 - d * 2), y: Math.cos(d * 70) * 14 * (1 - d * 2) } : handheld(t, 2 * speed + 0.5);
  return (
    <Shell bg="#05060f" shake={sh}>
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><SoftDefs />
        <rect x={0} y={0} width={1920} height={560} fill="#161a44" />
        {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={random(`hs${i}`) * 1920} cy={random(`hy${i}`) * 400} r={1.5} fill="#fff" opacity={0.5} />)}
        <rect x={0} y={520} width={1920} height={600} fill="#0e1018" />
        <path d="M 860 540 L 1060 540 L 1900 1080 L 20 1080 Z" fill="#30303e" />
        <path d="M 600 1080 L 900 540 L 1020 540 L 1320 1080 Z" fill="#fff3c4" opacity={0.3} filter="url(#gSoft)" />
        {Array.from({ length: 8 }, (_, i) => { const k = ((i * 220 + scroll) % 1760) / 1760, y = 540 + k * k * 560, w = 4 + k * 30, h = 6 + k * 60; return <rect key={i} x={960 - w / 2} y={y} width={w} height={h} fill="#e8e0c8" opacity={0.7} />; })}
        <g transform={`translate(960 ${700 + legY})`}>
          <rect x={-120} y={-1000} width={240} height={1000} fill="#3d4870" /><rect x={-120} y={-1000} width={30} height={1000} fill="#6a78a8" opacity={0.6} />
          <path d="M -170 0 L 190 0 Q 210 -60 150 -90 L -140 -90 Q -190 -60 -170 0 Z" fill="#1a1820" /><path d="M -150 -88 L 150 -88" stroke="#fff3c4" strokeWidth={6} opacity={0.5} />
          <ellipse cx={0} cy={-60} rx={260} ry={120} fill="#fff3c4" opacity={0.18} filter="url(#gSoft)" />
        </g>
        {d > 0 && d < 1.2 && Array.from({ length: 14 }, (_, i) => <circle key={i} cx={960 + (random(`du${i}`) - 0.5) * 600 * (0.4 + d)} cy={700 - random(`dv${i}`) * 140 * d} r={30 + d * 50} fill="#3a3640" opacity={0.5 * (1 - d / 1.2)} filter="url(#gSoft)" />)}
        <path fillRule="evenodd" d="M -20 -20 H 1940 V 1100 H -20 Z M 150 130 Q 960 60 1770 130 L 1700 780 Q 960 820 220 780 Z" fill="#08080c" />
        <rect x={0} y={800} width={1920} height={300} fill="#15151e" /><rect x={0} y={800} width={1920} height={6} fill="#2e2e3a" /><circle cx={420} cy={900} r={170} fill="none" stroke="#2c2c38" strokeWidth={30} /><circle cx={420} cy={900} r={40} fill="#2c2c38" />
        <line x1={300} y1={760} x2={300 + Math.sin(t * 2) * 30} y2={300} stroke="#14141a" strokeWidth={10} opacity={0.6} />
      </svg>
      <Grade f={f} vig={0.7} /><Hud t={t} text="ДЕНЬ 90 · 10,8 М" tin={-1} />
    </Shell>
  );
};
const CARS: [number, string][] = [[300, "#c94f45"], [760, "#2f3a5a"], [1180, "#e8e0d0"], [1620, "#5a7a4a"], [2050, "#c9a050"]];
const HighwayStop: React.FC<{ f: number; t: number; cam: Cam; hx: number; pose: Pose; expr: any; turn: number }> = ({ f, t, cam, hx, pose, expr, turn }) => {
  const blink = Math.floor(t * 2.5) % 2 === 0;
  return (
    <>
      <Layer cam={cam} p={0.6}><Bgj name="g_highway" /></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs />
        {CARS.map(([x, c], i) => <g key={i}><Car x={x} y={1050} s={0.42} color={c} flip={i % 2 === 1} />{blink && <><circle cx={x - 74} cy={1025} r={14} fill="#ffb03a" /><circle cx={x + 74} cy={1025} r={14} fill="#ffb03a" /><circle cx={x} cy={1025} r={90} fill="#ffb03a" opacity={0.15} filter="url(#gSoft)" /></>}<circle cx={x + (i % 2 ? 76 : -76)} cy={1027} r={60} fill="#ff3030" opacity={0.25} filter="url(#gSoft)" /></g>)}
        {[[420, 0.3], [880, 0.9], [1300, 0.5]].map(([x, a], i) => <Tiny key={i} x={x} y={1085} h={70} c={crowdCfg(i).color} arms={i === 1 && t > 214.6 ? 1 : a * (t > 214.6 ? 1 : 0)} />)}
        <ellipse cx={hx} cy={1186} rx={140} ry={16} fill="#000" opacity={0.4} />
        <HMan rim="rimWarmR" id="h18" x={hx} y={1180} scale={1.15} frame={f} cfg={HERO} seed={1} turn={turn} expr={expr} look={{ x: turn * 0.8, y: 0.7 }} alive={0.3} pose={pose} />
      </Live></Layer>
    </>
  );
};
const SC18c: React.FC<SP> = ({ f, t }) => (
  <Shell bg="#070a1e"><HighwayStop f={f} t={t} cam={camKeys(t, [[213.4, { x: 1150, y: 760, z: 1.0 }], [221.2, { x: 1200, y: 760, z: 1.1 }]])} hx={1500} pose={poseAt(t, [[0, { ...ST, armL: [-40, -40], armR: [40, 40] }], [216.9, { ...ST, tilt: 4, headTilt: 10 }]], 0.6)} expr={t > 216.9 ? "sad" : "worried"} turn={-0.5} />
    <Fireflies f={f} n={10} seed="h18" y0={700} y1={1050} /><Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 90 · 10,8 М" tin={-1} /></Shell>
);
const SC18d: React.FC<SP> = ({ f, t }) => (
  <Shell bg="#070a1e"><HighwayStop f={f} t={t} cam={camKeys(t, [[221.2, { x: 1490, y: 620, z: 2.7 }], [224.7, { x: 1495, y: 615, z: 2.95 }]])} hx={1500} pose={{ ...ST, tilt: 4, headTilt: 10 }} expr="sad" turn={-0.3} />
    <Grade f={f} vig={0.7} /><Hud t={t} text="ДЕНЬ 90 · 10,8 М" tin={-1} /></Shell>
);
const SC18e: React.FC<SP> = ({ f, t }) => {
  const lt = Math.max(0, t - 224.9), x = 1500 + lt * (STRIDE * 1.15 / 0.8);
  return (
    <Shell bg="#070a1e"><HighwayStop f={f} t={t} cam={camKeys(t, [[224.7, { x: 1250, y: 700, z: 1.0 }], [228.3, { x: 1500, y: 680, z: 1.0 }]])} hx={x} pose={t < 224.9 ? ST : { ...walkPose(lt / 0.8, 1), tilt: 6, headTilt: 8 }} expr="sad" turn={0.5} />
      <Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 90 · 10,8 М" tin={-1} /></Shell>
  );
};
export const SC18: React.FC<SP> = (p) => cut(p, [[0, SC18a], [210.3, SC18b], [213.4, SC18c], [216.9, SC18d], [218.2, SC18c], [221.2, SC18d], [224.7, SC18e]], [[206.6, 4], [207.4, 4], [208.2, 4], [209.0, 4], [209.8, 4], [225.7, 4], [226.5, 4], [227.3, 4]]);
