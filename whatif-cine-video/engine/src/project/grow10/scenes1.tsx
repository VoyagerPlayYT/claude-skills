/* ЭТАЛОН v3 (после правок заказчика): плавные персонажи без дрожи, органичные появления (Appear), стулья под сидящими (SeatChair),
   предметы на столе/в руке (handPos), руки не отрываются (Palm), навес TarpShelter, понятные чередующиеся крупности, вставки по тексту. */
/* grow-10cm · scenes SC01–SC09 (hook, title, chapter 1). t = GLOBAL seconds. */
import React from "react";
import { AbsoluteFill, random } from "remotion";
import { Cam, Layer, Live } from "../../v2/core";
import { POSES, poseAt, Pose, blendPose } from "../../char/Stickman";
import { clamp, vnoise } from "../../lib/anim";
import { camKeys, sease, smooth, ramp, easeOutBack } from "../../v3/kit";
import { MONT, GOLD, RimDefs, CineMan, Hud, Grade, Bg, KitchenDefs, Pendant } from "../../cine/CineTest";
import { walkPose } from "../../cine/CineTest2";
import { HMan, camShake, Bokeh, CloudBand, Flare, Steam, HMDefs, Birds, BoilDefs, Appear, ap, handPos } from "../../cine/handmade";
import { Dust } from "../../fx/Fx";
import { SP, HERO, MOM, MAX, DOC, GIRL, ST, floorKnees, floorLegs, mo, handheld, Shell, Bgj, Bgp, Ring, Flash, Fade, Glow, WLabel, GiantEye, Heli, SoftDefs, SeatChair } from "./kit";

const STRIDE = 2 * 200 * Math.sin((24 * Math.PI) / 180);
const rad = (d: number) => (d * Math.PI) / 180;
export { handPos }; // single source of truth: src/cine/handmade.tsx
type Shot = [number, React.FC<SP>];
/** shot switcher with a camera operator's feel: every cut lands with a small settle, constant handheld drift, optional hits (shake) */
export const cut = (p: SP, shots: Shot[], hits: [number, number][] = []) => {
  let C = shots[0][1], a0 = shots[0][0], idx = 0;
  shots.forEach(([a, S], i) => { if (p.t >= a) { C = S; a0 = a; idx = i; } });
  const d = Math.max(0, p.t - a0), settle = idx > 0 ? Math.exp(-d * 7) : 0;
  const sh = camShake(p.t, hits);
  const z = 1.014 + 0.03 * settle;
  return <AbsoluteFill style={{ transform: `translate(${sh.x}px,${sh.y + 6 * settle}px) scale(${z})` }}><C {...p} /></AbsoluteFill>;
};

/* ================================================================ SC01 — eye in the kitchen window */
const WindowFrame: React.FC = () => (
  <g>
    <rect x={630} y={140} width={660} height={420} fill="none" stroke="#e9dccb" strokeWidth={22} />
    <rect x={954} y={150} width={12} height={400} fill="#e9dccb" /><rect x={640} y={345} width={640} height={10} fill="#e9dccb" />
    <rect x={600} y={555} width={720} height={26} rx={6} fill="#d9c8b3" />
  </g>
);
const EyeInWindow: React.FC<{ t: number; pupil: number; look: { x: number; y: number } }> = ({ t, pupil, look }) => (
  <g>
    <defs><clipPath id="winClip"><rect x={640} y={150} width={640} height={400} /></clipPath></defs>
    <g clipPath="url(#winClip)">
      <rect x={640} y={150} width={640} height={400} fill="#0b0d24" />
      <GiantEye x={1000 + Math.sin(t * 0.7) * 6} y={470} r={560} pupil={pupil} look={look} />
      <ellipse cx={960} cy={460} rx={420} ry={260} fill="#ffcf86" opacity={0.12} />
    </g>
    <WindowFrame />
  </g>
);
const Spoon: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const k = clamp((t - t0) / 0.42), y = 790 + k * k * 330, r = k * 260;
  return <g transform={`translate(${1530 - k * 40} ${y + 30}) rotate(${r})`}><rect x={-3} y={-34} width={6} height={50} rx={3} fill="#cfd4dc" /><ellipse cx={0} cy={-38} rx={10} ry={14} fill="#cfd4dc" /></g>;
};
const KitchenNight: React.FC<{ f: number; t: number; cam: Cam; pupil: number; look: { x: number; y: number }; girl: boolean }> = ({ f, t, cam, pupil, look, girl }) => {
  const shock = t > 0.75;
  return (
    <>
      <Layer cam={cam} p={1}>
        <Bg name="cine_kitchen_bg.jpg" />
        <Live><RimDefs /><KitchenDefs /><SoftDefs /><EyeInWindow t={t} pupil={pupil} look={look} /><Pendant x={1330} y={330} f={f} />
        </Live>
        <Bg name="cine_kitchen_table.png" />
        <Live><RimDefs />{girl && <><HMan rim="rimWarmL" id="girl1" x={1600} y={1050} scale={0.62} frame={f} cfg={GIRL} seed={5} turn={-0.6} expr={shock ? "shock" : "neutral"} look={{ x: -0.9, y: -0.7 }} alive={0.4}
            pose={poseAt(t, [[0, { ...ST, armL: [-70, -60], armR: [-30, -40] }], [0.75, { ...ST, armL: [-40, -110], armR: [-30, -110], tilt: -6 }]], 0.22)} /><Spoon t={t} t0={0.78} /></>}</Live>
      </Layer>
      <div style={{ position: "absolute", inset: 0, background: "rgba(10,14,40,0.32)" }} />
    </>
  );
};
const SC01a: React.FC<SP> = ({ f, t }) => (
  <Shell shake={handheld(t, 1.5)}><KitchenNight f={f} t={t} cam={camKeys(t, [[0, { x: 1080, y: 560, z: 1.12 }], [1.5, { x: 1060, y: 540, z: 1.2 }]])} pupil={1} look={{ x: 0.7, y: 0.6 }} girl />
    <Grade f={f} warm={0.1} vig={0.6} /></Shell>
);
const SC01b: React.FC<SP> = ({ f, t }) => (
  <Shell shake={handheld(t, 2)}><KitchenNight f={f} t={t} cam={camKeys(t, [[1.5, { x: 800, y: 440, z: 3.1 }], [3.2, { x: 805, y: 445, z: 3.6 }]])} pupil={ramp(t, 1.8, 2.3, 1.05, 0.55)} look={{ x: 0.6, y: 0.5 }} girl={false} /> // lint-ok: hook extreme close-up of the eye / face, subject fully in frame
    <Grade f={f} vig={0.75} /></Shell>
);
export const SC01: React.FC<SP> = (p) => cut(p, [[0, SC01a], [1.5, SC01b]]);

/* ================================================================ SC02 — tape measure rising from the ground */
export const SC02: React.FC<SP> = ({ f, t }) => {
  const v = 30 + 8.3 * sease(clamp((t - 3.1) / 0.75));
  const off = (v * 520) % 52;
  return (
    <Shell bg="#090a18" shake={handheld(t, 2)}>
      <Layer cam={{ x: 1100, y: 640, z: 1.35 }} p={1}><Bgj name="g_city_night" blur={2} /></Layer>
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}>
        <SoftDefs />
        <rect x={0} y={900} width={1920} height={200} fill="#14121e" />
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={random(`as${i}`) * 1920} cy={920 + random(`ay${i}`) * 150} r={2 + random(`ar${i}`) * 3} fill="#3a3648" />)}
        {/* giant shoe on the right */}
        <path d="M 1500 1080 L 1500 700 Q 1520 560 1700 560 L 1920 560 L 1920 1080 Z" fill="#121016" />
        <path d="M 1500 1080 L 1500 700 Q 1520 560 1700 560" stroke="#9fc4ff" strokeWidth={4} fill="none" opacity={0.5} />
        {/* tape */}
        <g transform="rotate(-4 860 1000)">
          <rect x={815} y={-200} width={96} height={1220} fill="#e8b53a" />
          {Array.from({ length: 30 }, (_, i) => { const y = -200 + i * 52 + off; return <g key={i}><rect x={815} y={y} width={i % 5 === 0 ? 46 : 26} height={4} fill="#2a2010" /><rect x={911 - (i % 5 === 0 ? 46 : 26)} y={y} width={i % 5 === 0 ? 46 : 26} height={4} fill="#2a2010" /></g>; })}
          <rect x={700} y={940} width={330} height={200} rx={40} fill="#2b2b33" /><rect x={720} y={960} width={290} height={70} rx={20} fill="#e07b2e" />
        </g>
        <g transform="translate(760 420)">
          <rect x={-170} y={-70} width={340} height={130} rx={18} fill="rgba(18,14,22,0.82)" stroke={GOLD} strokeWidth={3} />
          <text x={0} y={28} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={80} fill="#fff">{v.toFixed(1).replace(".", ",")} М</text>
        </g>
        <Ring x={760} y={410} r={210} t={t} tin={3.82} />
      </svg>
      <Grade f={f} vig={0.7} />
    </Shell>
  );
};

/* ================================================================ SC03 — the giant among the blocks */
const GX = 880, GY = 1186, GS = 1.28;
const GiantCity: React.FC<{ f: number; t: number; cam: Cam; heli: { x: number; y: number; s: number }; turn: number; look: { x: number; y: number }; expr?: any; beam?: { x: number; y: number } }> = ({ f, t, cam, heli, turn, look, expr = "neutral", beam }) => (
  <>
    <Layer cam={cam} p={0.55}><Bgj name="g_city_night" /></Layer>
    <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs />
      <HMan rim="rimCoolL" id="gc" x={GX} y={GY} scale={GS} frame={f} cfg={HERO} seed={1} turn={turn} expr={expr} look={look} alive={0.5} pose={{ ...ST, armL: [-10, 6], armR: [12, -8] }} />
    </Live><Bgp name="g_city_fg" /></Layer>
    <Layer cam={cam} p={1.05}><Live><SoftDefs /><Heli x={heli.x} y={heli.y} s={heli.s} f={f} beamTo={beam ?? { x: GX, y: 700 }} beamW={120} /></Live></Layer>
  </>
);
const SC03a: React.FC<SP> = ({ f, t }) => (
  <Shell bg="#0b0d24"><GiantCity f={f} t={t} cam={camKeys(t, [[4.36, { x: 900, y: 780, z: 1.04 }], [5.7, { x: 930, y: 760, z: 1.1 }]])} heli={{ x: ramp(t, 4.36, 5.6, 1700, 1500), y: 300, s: 0.9 }} turn={0.4} look={{ x: 0.5, y: -0.4 }} />
    <Grade f={f} vig={0.6} /></Shell>
);
const SC03b: React.FC<SP> = ({ f, t }) => (
  <Shell bg="#0b0d24" shake={handheld(t, 2)}><GiantCity f={f} t={t} cam={camKeys(t, [[5.6, { x: 1000, y: 640, z: 2.2 }], [7.0, { x: 980, y: 620, z: 2.35 }]])} heli={{ x: ramp(t, 5.6, 7.0, 1350, 700), y: 470, s: 1.3 }} turn={0.6} look={{ x: 0.8, y: -0.3 }} beam={{ x: GX + 40, y: 760 }} />
    <Glow x="48%" y="55%" c="230,240,255" a={0.18} /><Grade f={f} vig={0.65} /></Shell>
);
const SC03c: React.FC<SP> = ({ f, t }) => {
  const turn = ramp(t, 7.25, 7.85, 0.65, 0);
  return (
    <Shell bg="#0b0d24" shake={handheld(t, 2)}><GiantCity f={f} t={t} cam={camKeys(t, [[7.0, { x: GX, y: 560, z: 3.3 }], [8.5, { x: GX, y: 556, z: 3.6 }]])} heli={{ x: 600, y: 300, s: 1 }} turn={turn} look={{ x: turn, y: 0 }} beam={{ x: GX, y: 560 }} /> // lint-ok: hook extreme close-up of the eye / face, subject fully in frame
      <Glow x="50%" y="45%" c="230,240,255" a={0.22} r={35} /><Grade f={f} vig={0.7} /></Shell>
  );
};
const SC03d: React.FC<SP> = ({ f, t }) => (
  <Shell bg="#0b0d24"><GiantCity f={f} t={t} cam={camKeys(t, [[8.4, { x: 900, y: 640, z: 1.55 }], [11.7, { x: 930, y: 720, z: 1.0 }]])} heli={{ x: ramp(t, 8.4, 11.6, 300, 1300), y: ramp(t, 8.4, 11.6, 250, 200), s: 0.8 }} turn={0.1} look={{ x: 0, y: 0.1 }} />
    <Grade f={f} vig={0.6} /><Fade t={t} t0={11.3} t1={11.62} /></Shell>
);
export const SC03: React.FC<SP> = (p) => cut(p, [[0, SC03a], [5.6, SC03b], [7.0, SC03c], [8.4, SC03d]]);

/* ================================================================ SC04 — title */
export const SC04: React.FC<SP> = ({ f, t }) => {
  const k = clamp((t - 11.72) / 0.3), pop = 0.82 + 0.18 * easeOutBack(k, 2);
  const out = smooth(t, 13.15, 13.62), line = sease(clamp((t - 12.0) / 0.6));
  return (
    <Shell bg="#0b0809">
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 58%, rgba(170,100,45,${0.5 + 0.15 * Math.sin(t * 7)}) 0%, rgba(0,0,0,0) 60%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", opacity: clamp(k * 2) * (1 - out), transform: `scale(${pop * (1 + out * 0.25)})`, filter: out > 0 ? `blur(${out * 12}px)` : undefined, fontFamily: MONT, fontWeight: 900, color: "#fff", letterSpacing: 2, lineHeight: 1.12 }}>
        <div style={{ fontSize: 72 }}>ЧТО ЕСЛИ ТЫ РОС НА</div>
        <div style={{ fontSize: 72 }}><span style={{ color: GOLD, fontSize: 104 }}>10 СМ</span> КАЖДЫЙ ДЕНЬ?</div>
        <div style={{ width: 700 * line, height: 3, background: "rgba(242,193,78,0.7)", margin: "24px auto 0" }} />
      </div>
      <Grade f={f} vig={0.5} />
    </Shell>
  );
};

/* ================================================================ SC05 — day 1, the doorframe */
const MARKS: [number, string][] = [[110, "5 ЛЕТ"], [125, "7 ЛЕТ"], [140, "10 ЛЕТ"], [155, "12 ЛЕТ"], [165, "14 ЛЕТ"], [175, "16 ЛЕТ"], [180, "18 ЛЕТ"]];
const my = (cm: number) => 1010 - cm * 3.5;
const DoorMarks: React.FC<{ t: number; newAt: number }> = ({ t, newAt }) => {
  const k = sease(clamp((t - newAt) / 0.7));
  return (
    <g>
      {MARKS.map(([cm, lab], i) => <g key={i}><rect x={1296} y={my(cm) - 1.5} width={34} height={3} fill="#4a4a52" opacity={0.85} /><text x={1338} y={my(cm) + 5} fontFamily={MONT} fontWeight={800} fontSize={13} fill="#3a3030" opacity={0.75}>{lab}</text></g>)}
      <rect x={1296} y={my(190) - 2} width={34 * k} height={4} fill="#2a2a30" />
      {k > 0.9 && <text x={1338} y={my(190) + 6} fontFamily={MONT} fontWeight={800} fontSize={15} fill="#2a2a30">190!</text>}
    </g>
  );
};
/* ---- v2 (hand-made) SC05–SC09. Shot list: every shot has an event, a camera move with intent, a light change or motivated light, and ≥2 living details. */
export const Moth: React.FC<{ f: number; x: number; y: number; r?: number; seed?: number }> = ({ f, x, y, r = 40, seed = 0 }) => {
  const a = f * 0.31 + seed, px = x + Math.cos(a) * r + Math.sin(f * 0.77 + seed) * 8, py = y + Math.sin(a * 1.3) * r * 0.6;
  const w = Math.abs(Math.sin(f * 1.7 + seed)) * 6;
  return <path d={`M ${px - 6} ${py - w} L ${px} ${py} L ${px + 6} ${py - w}`} stroke="#2a2420" strokeWidth={2.5} fill="none" />;
};
const Flicker = (t: number, at: number, len = 0.35) => (t > at && t < at + len ? (Math.floor((t - at) * 40) % 3 === 0 ? 0.55 : 0.15) : 0);

/* ================================================================ SC05 — day 1, the doorframe */
const CorridorSet: React.FC<{ f: number; t: number; cam: Cam; mouth: Record<string, number[]>; blur?: 0 | 1 | 2; momOn?: boolean; heroOn?: boolean; marksAt?: number }> = ({ f, t, cam, mouth, blur = 0, momOn = true, heroOn = true, marksAt = 0 }) => {
  const wobble = t > 20.0 && t < 21.0 ? Math.sin((t - 20.0) * 18) * 7 * (1 - (t - 20.0)) : 0;
  const momPose = poseAt(t, [[0, { ...ST, armL: [-158, -8], armR: [20, -20] }], [19.0, { ...ST, armL: [-60, -50], armR: [25, -30] }], [20.05, { ...ST, armL: [-100, -20], armR: [-120, -10] }], [20.9, { ...ST, armL: [-60, -50], armR: [25, -30] }], [22.5, { ...ST, armL: [-30, -80], armR: [30, 60] }]], 0.3);
  const heroPose = poseAt(t, [[0, ST], [25.5, { ...ST, armR: [155, 70], headTilt: -6 }], [27.9, { ...ST, armR: [30, -40], armL: [-20, 30] }]], 0.35);
  return (
    <>
      <Layer cam={cam} p={1}><Bgj name="g_corridor" blur={blur} /><Live><RimDefs /><SoftDefs /><HMDefs />
        <DoorMarks t={t} newAt={marksAt} />
        <Moth f={f} x={330} y={390} r={50} /><Moth f={f} x={330} y={390} r={34} seed={3} />
        <Dust f={f} x={-100} y={250} w={900} h={600} n={36} color="#ffe2b0" />
        {heroOn && <HMan rim="rimWarmR" id="h5" x={1235} y={1010} scale={1.11} frame={f} cfg={HERO} seed={1} turn={0.25} expr={t > 25.2 ? "laugh" : t > 20.0 ? "skeptic" : "neutral"} look={t > 27.9 ? { x: 0.9, y: -0.6 } : { x: 0.6, y: -0.1 }}
          pose={heroPose} shadow={{ dx: -170, dy: -10, skew: 22, o: 0.7 }} />}
        {momOn && <g transform={`rotate(${wobble} 1475 1010)`}>
          <rect x={1400} y={835} width={150} height={20} rx={4} fill="#6b4a33" /><rect x={1410} y={855} width={14} height={155} fill="#4a3127" /><rect x={1526} y={855} width={14} height={155} fill="#4a3127" />
          <HMan rim="rimWarmL" id="m5" x={1475} y={835} scale={0.93} frame={f} cfg={MOM} seed={3} turn={-0.6} expr={t > 22.0 ? "laugh" : t > 19.9 ? "shock" : "neutral"} look={{ x: -0.8, y: -0.4 }}
            talk={mo(mouth, "mom", t)} pose={momPose} shadow={{ dx: 140, dy: -20, skew: -20, o: 0.6 }} />
          {t < 19.0 && (() => { const h = handPos(1475, 835, 0.93, momPose.armL, "L", momPose.drop); return (
            <g transform={`translate(${h.x} ${h.y}) rotate(${t > 16.2 && t < 16.9 ? -4 + Math.sin((t - 16.2) * 20) * 3 : -4})`}>
              <rect x={-62} y={-5} width={62} height={10} fill="#e8b53a" /><path d="M -62 -5 L -76 0 L -62 5 Z" fill="#2a2010" /><rect x={-6} y={-5} width={10} height={10} fill="#d98a8a" />
            </g>); })()}
        </g>}
      </Live></Layer>
    </>
  );
};
const Pencil: React.FC<{ t: number; pk: number }> = ({ t, pk }) => (
  <g transform={`translate(${1290 + pk * 40} ${my(190) - 4}) rotate(-35)`} opacity={t > 15.6 ? 1 : 0}>
    <rect x={0} y={-6} width={130} height={12} fill="#e8b53a" /><path d="M 0 -6 L -22 0 L 0 6 Z" fill="#2a2010" /><rect x={110} y={-6} width={20} height={12} fill="#d98a8a" />
    <ellipse cx={130} cy={20} rx={44} ry={36} fill="#141218" /><rect x={150} y={10} width={200} height={70} fill="#7A2E3A" transform="rotate(20 150 10)" />
  </g>
);
const SC05a: React.FC<SP> = ({ f, t, mouth }) => {
  // readable medium shot: mom on a stool marks the son's height on the doorframe
  const cam = camKeys(t, [[13.62, { x: 1340, y: 640, z: 1.22 }], [16.1, { x: 1335, y: 560, z: 1.5 }]]);
  return (
    <Shell>
      <CorridorSet f={f} t={t} cam={cam} mouth={mouth} marksAt={16.2} />
      <Grade f={f} warm={0.14} vig={0.58} /><Hud t={t} text="ДЕНЬ 1 · 190 СМ" tin={14.2} />
    </Shell>
  );
};
const SC05b: React.FC<SP> = ({ f, t, mouth }) => {
  // close-up: hero's head, mom's hand with the pencil, the new mark above all the old ones
  const z = 2.2 + (t > 16.95 ? 0.18 * (1 - Math.exp(-(t - 16.95) * 6)) : 0);
  const cam: Cam = { x: 1320, y: 420, z };
  return (
    <Shell>
      <CorridorSet f={f} t={t} cam={cam} mouth={mouth} marksAt={16.2} />
      <Layer cam={cam} p={1}><Live><Ring x={1313} y={my(190)} r={60} t={t} tin={16.95} /></Live></Layer>
      <Grade f={f} warm={0.14} vig={0.6} /><Hud t={t} text="ДЕНЬ 1 · 190 СМ" tin={-1} />
    </Shell>
  );
};
const SC05c: React.FC<SP> = ({ f, t, mouth }) => (
  <Shell><CorridorSet f={f} t={t} mouth={mouth} cam={camKeys(t, [[17.6, { x: 1340, y: 660, z: 1.12 }], [21.2, { x: 1320, y: 640, z: 1.22 }]])} />
    <Glow x="55%" y="45%" c="255,200,140" a={0.1 + 0.05 * Math.sin(t * 3)} /><Grade f={f} warm={0.14} vig={0.55} /><Hud t={t} text="ДЕНЬ 1 · 190 СМ" tin={-1} /></Shell>
);
const SC05d: React.FC<SP> = ({ f, t, mouth }) => (
  <Shell><CorridorSet f={f} t={t} mouth={mouth} cam={camKeys(t, [[21.2, { x: 1390, y: 470, z: 1.75 }], [25.2, { x: 1400, y: 455, z: 1.9 }]])} />
    <Grade f={f} warm={0.16} vig={0.62} /><Hud t={t} text="ДЕНЬ 1 · 190 СМ" tin={-1} /></Shell>
);
const SC05e: React.FC<SP> = ({ f, t, mouth }) => {
  const cam = camKeys(t, [[25.2, { x: 1260, y: 430, z: 2.2 }], [27.7, { x: 1262, y: 425, z: 2.35 }], [28.3, { x: 1300, y: 610, z: 1.25 }], [30.9, { x: 1310, y: 600, z: 1.3 }]]);
  const flick = Flicker(t, 28.9, 0.45);
  return (
    <Shell><CorridorSet f={f} t={t} mouth={mouth} cam={cam} blur={t < 28.0 ? 1 : 0} />
      <div style={{ position: "absolute", inset: 0, background: "#05040a", opacity: flick }} />
      <Grade f={f} warm={0.14} vig={0.58} /><Hud t={t} text="ДЕНЬ 1 · 190 СМ" tin={-1} /></Shell>
  );
};
export const SC05: React.FC<SP> = (p) => cut(p, [[0, SC05a], [16.1, SC05b], [17.6, SC05c], [21.2, SC05d], [25.2, SC05e]], [[16.25, 4], [20.0, 7]]);

/* ================================================================ SC06 — day 3, the court */
const CY = 1080, HS = 0.98, MS = 0.83, HX0 = 1450, HX1 = 1620;
const heroCourtX = (t: number) => (t < 31.9 ? HX0 : t < 32.45 ? HX0 + (HX1 - HX0) * ((t - 31.9) / 0.55) : HX1);
const heroCourtPose = (t: number): Pose => {
  if (t >= 31.9 && t < 32.45) return walkPose((t - 31.9) * 2, 1);
  return poseAt(t, [[0, { ...ST, armL: [-30, -40], armR: [30, -60] }], [32.3, { ...ST, armR: [120, 30], armL: [-20, 10], drop: 18 }], [32.6, { ...ST, armR: [165, 2], armL: [-20, 10], tilt: 3 }], [33.6, { ...ST, armL: [-155, 10], armR: [155, -10], drop: -6 }]], 0.25);
};
const Hoop: React.FC<{ netK: number; shake: number }> = ({ netK, shake }) => (
  <g transform={`rotate(${shake} 1900 1080)`}>
    <rect x={1890} y={300} width={22} height={780} fill="#3a3e4c" /><rect x={1790} y={360} width={110} height={16} fill="#3a3e4c" />
    <rect x={1780} y={330} width={20} height={250} fill="#e9e6e0" /><rect x={1780} y={430} width={20} height={80} fill="none" stroke="#c2565e" strokeWidth={4} />
    <ellipse cx={1735} cy={545} rx={48} ry={9} fill="none" stroke="#e86a2e" strokeWidth={6} />
    <path d={`M 1690 548 L ${1704 + netK * 8} ${620 + netK * 14} L ${1766 - netK * 8} ${620 + netK * 14} L 1780 548`} fill="none" stroke="#e9e6e0" strokeWidth={2.5} opacity={0.8} />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={1700 + i * 24} y1={548} x2={1712 + i * 14} y2={620 + netK * 14} stroke="#e9e6e0" strokeWidth={2} opacity={0.6} />)}
  </g>
);
const ballPos = (t: number) => {
  if (t < 31.2) { const b = Math.abs(Math.sin(t * 6)); return { x: 580, y: CY - 30 - b * 230, sq: b < 0.12 ? 0.75 : 1 }; }
  if (t < 31.8) { const k = (t - 31.2) / 0.6, a = { x: 600, y: 760 }, b = { x: HX0 + 60, y: 720 }; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * 220, sq: 1 }; }
  if (t < 32.9) { const hp = handPos(heroCourtX(t), CY, HS, heroCourtPose(t).armR, "R"); return { x: hp.x, y: hp.y - 20, sq: 1 }; }
  if (t < 33.25) { const k = (t - 32.9) / 0.35; return { x: 1735, y: 520 + k * 120, sq: 1 }; }
  const k = t - 33.25, c = Math.abs(Math.cos(k * 5)), b = c * Math.exp(-k * 1.6) * 360; return { x: 1735 - k * 60, y: CY - 30 - b, sq: c < 0.1 ? 0.8 : 1 };
};
const Court: React.FC<{ f: number; t: number; cam: Cam; mouth: Record<string, number[]>; blur?: 0 | 1 | 2; maxJump?: boolean }> = ({ f, t, cam, mouth, blur = 0, maxJump }) => {
  const b = ballPos(t), netK = t > 33.0 && t < 33.6 ? Math.sin(((t - 33.0) / 0.6) * Math.PI) : 0;
  const maxExpr = t > 35.5 ? "laugh" : t > 33.2 ? "shock" : "happy";
  const jump = maxJump ? Math.abs(Math.sin((t - 35.0) * 4.2)) * 60 : 0;
  const hoopShake = t > 33.0 && t < 34.2 ? Math.sin((t - 33.0) * 30) * 2.2 * (1 - (t - 33.0) / 1.2) : 0;
  return (
    <>
      <Layer cam={cam} p={0.8}><Bgj name="g_court" blur={blur} /></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs /><HMDefs />
        <circle cx={1500} cy={250} r={70} fill="#ffcf86" opacity={0.2 + 0.04 * Math.sin(f * 0.9)} filter="url(#gSoft)" />
        <path d="M 1200 1080 L 1470 260 L 1530 260 L 1820 1080 Z" fill="url(#gWarmBeam)" opacity={0.28} />
        <Moth f={f} x={1500} y={250} r={60} /><Moth f={f} x={1500} y={250} r={45} seed={2} /><Dust f={f} x={1250} y={300} w={500} h={700} n={30} color="#ffe2b0" />
        <Birds f={f} start={Math.round((33.05 - 30.36) * 24)} y={420} n={6} dir={-1} speed={10} scale={1} color="#1a1428" />
        <Hoop netK={netK} shake={hoopShake} />
        <ellipse cx={heroCourtX(t)} cy={CY + 4} rx={70} ry={10} fill="#000" opacity={0.35} />
        <HMan rim="rimWarmR" id="h6" x={heroCourtX(t)} y={CY} scale={HS} frame={f} cfg={HERO} seed={1} turn={t > 33.6 ? -0.2 : 0.5} expr={t > 33.3 ? "laugh" : "neutral"} look={{ x: t > 33.6 ? -0.5 : 0.6, y: -0.3 }} alive={0.35} pose={heroCourtPose(t)} />
        <ellipse cx={560} cy={CY + 4} rx={60 - jump * 0.3} ry={9} fill="#000" opacity={0.35} />
        <HMan rim="rimPinkR" id="mx6" x={560} y={CY - jump} scale={MS} frame={f} cfg={MAX} seed={7} turn={0.5} expr={maxExpr} look={{ x: 0.8, y: -0.3 }} talk={mo(mouth, "max", t)}
          pose={t < 31.2 ? { ...ST, armR: [40 + Math.abs(Math.sin(t * 6)) * 20, -30] } : poseAt(t, [[31.2, { ...ST, armR: [100, 10] }], [33.3, { ...ST, armL: [-160, 20], armR: [160, -20] }], [36.2, { ...ST, armL: [-60, -80], armR: [70, 80] }]], 0.3)} />
        <g transform={`translate(${b.x} ${b.y}) scale(${1 / b.sq} ${b.sq})`}><circle r={26} fill="#e0742e" /><path d="M -26 0 L 26 0 M 0 -26 L 0 26" stroke="#3a1a0a" strokeWidth={3} /></g>
      </Live></Layer>
    </>
  );
};
const passCamX = (t: number) => 600 + (HX0 - 600) * sease(clamp((t - 31.2) / 0.6));
const SC06a: React.FC<SP> = ({ f, t, mouth }) => (
  <Shell><Court f={f} t={t} cam={camKeys(t, [[30.36, { x: 640, y: 840, z: 1.8 }], [31.2, { x: 620, y: 830, z: 1.9 }]])} mouth={mouth} blur={1} />
    <Grade f={f} vig={0.62} warm={0.06} /><Hud t={t} text="ДЕНЬ 3 · 210 СМ" tin={30.9} /></Shell>
);
const SC06b: React.FC<SP> = ({ f, t, mouth }) => {
  const v = Math.abs(passCamX(t + 0.02) - passCamX(t - 0.02)) / 0.04;
  return (
    <Shell><div style={{ position: "absolute", inset: 0, filter: v > 300 ? `blur(${Math.min(10, v / 400)}px)` : undefined }}>
      <Court f={f} t={t} cam={{ x: passCamX(t), y: 760, z: 1.55, r: 0 }} mouth={mouth} /></div>
      <Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 3 · 210 СМ" tin={-1} /></Shell>
  );
};
const SC06c: React.FC<SP> = ({ f, t, mouth }) => {
  const snap = t > 32.95 ? 0.5 * (1 - Math.exp(-(t - 32.95) * 10)) : 0;
  return (
    <Shell><Court f={f} t={t} cam={camKeys(t, [[31.8, { x: 1500, y: 680, z: 1.4 }], [32.9, { x: 1640, y: 600, z: 1.55 }], [33.6, { x: 1660, y: 600, z: 1.6 + snap }]])} mouth={mouth} />
      <Flash t={t} at={[33.0]} k={0.2} /><Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 3 · 210 СМ" tin={-1} /></Shell>
  );
};
const SC06d: React.FC<SP> = ({ f, t, mouth }) => (
  <Shell><Court f={f} t={t} cam={camKeys(t, [[33.6, { x: 1600, y: 720, z: 1.4 }], [35.0, { x: 1610, y: 700, z: 1.5 }]])} mouth={mouth} />
    <Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 3 · 210 СМ" tin={-1} /></Shell>
);
const SC06e: React.FC<SP> = ({ f, t, mouth }) => (
  <Shell><Court f={f} t={t} maxJump cam={camKeys(t, [[35.0, { x: 600, y: 760, z: 1.9 }], [38.6, { x: 610, y: 740, z: 2.1 }]])} mouth={mouth} blur={1} />
    <Grade f={f} vig={0.65} /><Hud t={t} text="ДЕНЬ 3 · 210 СМ" tin={-1} /></Shell>
);
const SC06f: React.FC<SP> = ({ f, t, mouth }) => {
  const rec = Math.floor(t * 2) % 2 === 0, secs = Math.floor(t - 38.6 + 7);
  const hunt = t < 39.4 ? Math.abs(Math.sin((t - 38.6) * 6)) * 5 : 0;
  const drop = t > 42.3 ? sease(clamp((t - 42.3) / 0.5)) : 0;
  return (
    <Shell shake={handheld(t, 2)}>
      <div style={{ position: "absolute", inset: 0, filter: hunt > 0.3 ? `blur(${hunt}px)` : undefined, transform: `translateY(${drop * 260}px) rotate(${drop * 8}deg)` }}>
        <Court f={f} t={t} cam={camKeys(t, [[38.6, { x: 1600, y: 760, z: 1.55 }], [43.3, { x: 1620, y: 740, z: 1.75 }]])} mouth={mouth} />
      </div>
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}>
        <path fillRule="evenodd" d="M -50 -50 H 1970 V 1130 H -50 Z M 330 200 H 1590 Q 1640 200 1640 250 V 830 Q 1640 880 1590 880 H 330 Q 280 880 280 830 V 250 Q 280 200 330 200 Z" fill="#0b0a10" opacity={0.92} />
        <rect x={280} y={200} width={1360} height={680} rx={50} fill="none" stroke="#2c2c36" strokeWidth={14} />
        <circle cx={350} cy={262} r={12} fill={rec ? "#ff3b3b" : "#5a1a1a"} /><text x={372} y={272} fontFamily={MONT} fontWeight={800} fontSize={28} fill="#fff">REC  00:{String(secs).padStart(2, "0")}</text>
        <rect x={880} y={480} width={160} height={120} fill="none" stroke={hunt > 0.5 ? "#ffcf4a" : "#fff"} strokeWidth={2} opacity={0.6} />
        <path d="M 160 1080 Q 200 840 300 860 L 300 1080 Z M 1760 1080 Q 1720 840 1620 860 L 1620 1080 Z" fill="#141218" />
      </svg>
      <Grade f={f} vig={0.5} /><Hud t={t} text="ДЕНЬ 3 · 210 СМ" tin={-1} />
    </Shell>
  );
};
export const SC06: React.FC<SP> = (p) => cut(p, [[0, SC06a], [31.2, SC06b], [31.8, SC06c], [33.6, SC06d], [35.0, SC06e], [38.6, SC06f]], [[33.0, 9]]);

/* ================================================================ SC07 — day 5, mom sews */
const SewMachine: React.FC<{ x: number; y: number; s: number; t: number; speed?: number }> = ({ x, y, s, t, speed = 38 }) => {
  const nd = Math.sin(t * speed) * 12;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-260} y={-30} width={520} height={34} rx={8} fill="#2e5a5a" />
      <path d="M -220 -30 L -220 -250 Q -220 -300 -170 -300 L 180 -300 Q 230 -300 230 -250 L 230 -150 L 140 -150 L 140 -210 L -130 -210 L -130 -30 Z" fill="#3e7a76" />
      <path d="M -200 -260 Q -40 -290 200 -260" stroke="#fff" strokeWidth={6} opacity={0.18} fill="none" />
      <rect x={160} y={-150} width={60} height={60} fill="#3e7a76" />
      <rect x={176} y={-90 + nd} width={10} height={70} fill="#c9ccd4" /><rect x={180} y={-24 + nd} width={3} height={20} fill="#e9ecf0" />
      <path d={`M -170 -284 Q ${20 + Math.sin(t * speed) * 6} -330 182 ${-90 + nd}`} stroke="#e85a6b" strokeWidth={2} fill="none" />
      <circle cx={-170} cy={-250} r={34} fill="#c9a050" /><rect x={-60} y={-286} width={120} height={20} rx={6} fill="#e9dcc0" />
      <g transform={`rotate(${t * speed * 8} -170 -250)`}><line x1={-170} y1={-250} x2={-140} y2={-250} stroke="#7a5a2a" strokeWidth={6} /></g>
      <text x={0} y={-240} textAnchor="middle" fontFamily={MONT} fontWeight={800} fontSize={26} fill="#e9dcc0">ЧАЙКА</text>
    </g>
  );
};
const KitchenLight: React.FC<{ t: number }> = ({ t }) => {
  const sw = Math.sin(t * 1.3) * 8;
  return <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${55 + sw}% 25%, rgba(255,200,130,0.22), rgba(0,0,0,0) 55%)`, mixBlendMode: "screen" }} />;
};
const HERO_SMALL = { ...HERO, pants: "#4a6aa0", pantsLen: 0.62, sleeveLen: 0.52 };
const KitchenSew: React.FC<{ f: number; t: number; cam: Cam; mouth: Record<string, number[]>; blur?: 0 | 1 | 2; momBlur?: number; heroBlur?: number; heroStand?: boolean }> = ({ f, t, cam, mouth, blur = 0, momBlur = 0, heroBlur = 0, heroStand = false }) => {
  const show = t > 53.3, mIn = smooth(t, 49.9, 50.3);
  const momPose = poseAt(t, [[0, { ...POSES.sit(-1), armL: [-70, -40], armR: [-60, -40] }], [49.8, { ...POSES.sit(-1), armL: [-120, -40], armR: [-110, -30] }], [50.5, { ...POSES.sit(-1), armL: [-70, -40], armR: [-60, -40] }], [53.2, { ...POSES.sit(-1), armL: [-85, -30], armR: [-75, -20], headTilt: -6 }], [55.0, { ...POSES.sit(-1), armL: [-70, -50], armR: [-110, -10], headTilt: 4 }], [57.4, { ...POSES.sit(-1), armL: [-70, -40], armR: [-60, -40] }]], 0.3);
  const heroPose = poseAt(t, [[0, floorKnees(1)], [47.0, { ...floorKnees(1), armR: [150, 30] }], [49.4, floorKnees(1)]], 0.4);
  return (
    <>
      <Layer cam={cam} p={1}><Bgj name="cine_kitchen_bg" blur={blur} /><Live><RimDefs /><KitchenDefs /><SoftDefs /><HMDefs /><Pendant x={1330} y={330} f={f + (t > 50.0 ? 40 : 0)} />
        <g style={{ filter: momBlur ? `blur(${momBlur}px)` : undefined }}><SeatChair x={1450} y={1060} s={0.82} dir={-1} /><HMan rim="rimWarmL" id="m7" x={1450} y={1060} scale={0.82} frame={f} cfg={MOM} seed={3} turn={show ? -0.7 : -0.4} expr={show ? "happy" : "neutral"} look={{ x: -0.8, y: 0.2 }} talk={mo(mouth, "mom", t)} pose={momPose} /></g>
      </Live><Bg name="cine_kitchen_table.png" /><Live><RimDefs /><SoftDefs />
        <g transform={`translate(0 ${(1 - mIn) * -160})`} opacity={mIn}><SewMachine x={1180} y={800} s={0.42} t={t} /></g>
        {t > 50.25 && t < 51.0 && Array.from({ length: 8 }, (_, i) => { const d = t - 50.25; return <circle key={i} cx={1180 + (random(`sd${i}`) - 0.5) * 300 * (0.3 + d)} cy={790 - random(`sy${i}`) * 60 * d} r={8 + d * 20} fill="#d9c0a0" opacity={0.5 * (1 - d / 0.75)} filter="url(#gSoft6)" />; })}
        <g transform="translate(1000 800)"><rect x={-22} y={-36} width={44} height={36} rx={8} fill="#efe6d8" /></g><Steam x={995} y={760} t={t} />
        {/* the jeans lie flat on the table under the needle (never hanging in the air) */}
        <Appear t={t} at={50.6} d={0.5} mode="fade"><g transform={`translate(${1262 - Math.max(0, t - 51) * 4} 796)`}><path d="M -10 -14 L 150 -16 L 150 -2 L 60 0 L 150 4 L 150 16 L -10 14 Z" fill="#3c5a8a" /><rect x={-14} y={-15} width={14} height={30} fill="#2c4a7a" /></g></Appear>
        <g style={{ filter: heroBlur ? `blur(${heroBlur}px)` : undefined }}>{heroStand
          ? <HMan rim="rimWarmR" id="h7s" x={640} y={1070} scale={1.2} frame={f} cfg={HERO_SMALL} seed={1} turn={0.3} expr="skeptic" look={{ x: 0.2, y: t > 44.6 ? 0.9 : 0.1 }} pose={{ ...ST, headTilt: t > 44.6 ? 10 : 0, armL: [-20, 10], armR: [25, -10] }} />
          : <HMan rim="rimWarmR" id="h7" x={480} y={1070} scale={1.2} frame={f} cfg={HERO_SMALL} seed={1} turn={0.5} expr={t > 56.2 ? "happy" : t > 47.2 && t < 49.4 ? "skeptic" : "sad"} look={t > 47.2 && t < 49.4 ? { x: 0.9, y: -0.9 } : { x: 0.8, y: -0.1 }} pose={heroPose} />}</g>
        <Dust f={f} x={1000} y={300} w={700} h={600} n={30} color="#ffe6b8" />
      </Live></Layer>
    </>
  );
};
const SC07a: React.FC<SP> = ({ f, t, mouth }) => {
  // "jeans become shorts": full figure, then the camera tilts down to the bare shins
  const cam = camKeys(t, [[43.23, { x: 760, y: 640, z: 1.2 }], [44.5, { x: 740, y: 660, z: 1.25 }], [45.6, { x: 690, y: 900, z: 1.85 }], [46.6, { x: 690, y: 905, z: 1.9 }]]);
  return (
    <Shell><KitchenSew f={f} t={t} mouth={mouth} cam={cam} heroStand />
      <Layer cam={cam} p={1}><Live><Ring x={640} y={1010} r={95} t={t} tin={45.5} /></Live></Layer>
      <KitchenLight t={t} /><Grade f={f} warm={0.12} vig={0.58} /><Hud t={t} text="ДЕНЬ 5 · 2,3 М" tin={43.8} /></Shell>
  );
};
const SC07b: React.FC<SP> = ({ f, t, mouth }) => {
  const cam = camKeys(t, [[46.6, { x: 560, y: 720, z: 2.0 }], [49.8, { x: 575, y: 700, z: 2.15 }]]);
  return (
  <Shell><KitchenSew f={f} t={t} mouth={mouth} blur={1} cam={cam} />
    <Layer cam={cam} p={1}><Live><Ring x={586} y={743} r={55} t={t} tin={47.6} /></Live></Layer>
    <KitchenLight t={t} /><Grade f={f} warm={0.12} vig={0.6} /><Hud t={t} text="ДЕНЬ 5 · 2,3 М" tin={-1} /></Shell>
  );
};
const SC07c: React.FC<SP> = ({ f, t, mouth }) => (
  <Shell><KitchenSew f={f} t={t} mouth={mouth} cam={camKeys(t, [[49.8, { x: 1000, y: 680, z: 1.08 }], [53.3, { x: 1060, y: 680, z: 1.16 }]])} />
    <KitchenLight t={t} /><Grade f={f} warm={0.12} vig={0.55} /><Hud t={t} text="ДЕНЬ 5 · 2,3 М" tin={-1} /></Shell>
);
const SC07d: React.FC<SP> = ({ f, t, mouth }) => {
  const rack = smooth(t, 55.9, 56.4);
  return (
    <Shell><KitchenSew f={f} t={t} mouth={mouth} blur={1} momBlur={rack * 6} heroBlur={(1 - rack) * 6} cam={camKeys(t, [[53.3, { x: 1150, y: 780, z: 1.55 }], [55.9, { x: 1160, y: 770, z: 1.62 }], [56.4, { x: 900, y: 760, z: 1.45 }], [58.8, { x: 880, y: 760, z: 1.5 }]])} />
      <KitchenLight t={t} /><Grade f={f} warm={0.12} vig={0.58} /><Hud t={t} text="ДЕНЬ 5 · 2,3 М" tin={-1} /></Shell>
  );
};
export const SC07: React.FC<SP> = (p) => cut(p, [[0, SC07a], [46.6, SC07b], [49.8, SC07c], [53.3, SC07d]], [[50.25, 6]]);

/* ================================================================ SC08 — day 7, dollhouse */
const RS = 1.25, HIT8 = 63.35;
const Chandelier: React.FC<{ x: number; t: number; hit: number }> = ({ x, t, hit }) => {
  const d = t - hit, a = d > 0 ? 22 * Math.exp(-d * 0.9) * Math.sin(d * 5) : Math.sin(t * 1.2) * 1;
  return (
    <g transform={`rotate(${a} ${x} 180)`}>
      <path d={`M ${x - 360} 1000 L ${x - 60} 330 L ${x + 60} 330 L ${x + 360} 1000 Z`} fill="url(#gWarmBeam)" opacity={0.45} />
      <line x1={x} y1={180} x2={x} y2={290} stroke="#1a1414" strokeWidth={4} />
      <path d={`M ${x - 70} 330 Q ${x} 260 ${x + 70} 330 Z`} fill="#c9a050" /><ellipse cx={x} cy={332} rx={70} ry={10} fill="#ffe6b0" />
      <circle cx={x} cy={340} r={80} fill="#ffd08a" opacity={0.3} filter="url(#gSoft)" />
    </g>
  );
};
const roomPose = (t: number): Pose => poseAt(t, [[0, { ...ST, tilt: 8, headTilt: 10, drop: 10 }], [63.25, { ...ST, armL: [-150, -60], tilt: -6, headTilt: -10, drop: 18 }], [64.5, { ...ST, tilt: 8, headTilt: 10, drop: 10 }]], 0.2);
const Room: React.FC<{ f: number; t: number; cam: Cam; children?: React.ReactNode; heroOn?: boolean }> = ({ f, t, cam, children, heroOn = true }) => {
  const d = t - HIT8, a = d > 0 ? 22 * Math.exp(-d * 0.9) * Math.sin(d * 5) : 0;
  return (
    <>
      <Layer cam={cam} p={1}><Bgj name="g_room" /><Live><RimDefs /><SoftDefs /><HMDefs />
        <path d={`M 1330 260 Q ${1300 + Math.sin(t * 1.4) * 14} 520 ${1340 + Math.sin(t * 1.1) * 18} 800 L 1380 800 L 1380 260 Z`} fill="#6d3a4a" />
        {heroOn && <HMan rim="rimWarmL" id="h8" x={900} y={1000} scale={RS} frame={f} cfg={HERO} seed={1} turn={0.2} expr={t > HIT8 ? "worried" : "neutral"} look={{ x: 0.3, y: t > HIT8 ? -0.7 : 0.1 }} pose={roomPose(t)} shadow={{ dx: 260, dy: -40, skew: -24, o: 0.6 }} />}
        {children}
        <Chandelier x={960} t={t} hit={HIT8} />
        {d > 0 && d < 1.6 && Array.from({ length: 24 }, (_, i) => { const p = clamp(d * (0.8 + random(`pl${i}`) * 0.6)); return <rect key={i} x={760 + random(`px${i}`) * 400 + Math.sin(d * 4 + i) * 10} y={190 + p * 700} width={4} height={4} fill="#e9dcc8" opacity={0.8 * (1 - p)} />; })}
      </Live></Layer>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${50 + a * 1.5}% 40%, rgba(255,200,130,0.16), rgba(0,0,0,0) 50%)`, mixBlendMode: "screen" }} />
    </>
  );
};
const SC08a: React.FC<SP> = ({ f, t }) => (
  <Shell><Room f={f} t={t} cam={camKeys(t, [[58.73, { x: 1000, y: 600, z: 1.0 }], [62.7, { x: 940, y: 590, z: 1.12 }]])} />
    <Grade f={f} warm={0.1} vig={0.6} /><Hud t={t} text="ДЕНЬ 7 · 2,5 М" tin={59.2} /></Shell>
);
const SC08b: React.FC<SP> = ({ f, t }) => {
  const snap = t > HIT8 ? 0.4 * (1 - Math.exp(-(t - HIT8) * 12)) : 0;
  return (
    <Shell><Room f={f} t={t} cam={camKeys(t, [[62.7, { x: 920, y: 470, z: 1.7 }], [64.7, { x: 910, y: 440, z: 1.85 + snap }]])} />
      <Flash t={t} at={[HIT8]} k={0.18} /><Grade f={f} warm={0.1} vig={0.6} /><Hud t={t} text="ДЕНЬ 7 · 2,5 М" tin={-1} /></Shell>
  );
};
const SC08c: React.FC<SP> = ({ f, t }) => {
  const k = clamp((t - 64.7) / 2.8), x = 820 + k * 520;
  const bump = t > 66.15 ? Math.sin(clamp((t - 66.15) / 0.6) * Math.PI * 3) * 8 * Math.exp(-(t - 66.15) * 2) : 0;
  const pose: Pose = { armL: [-20, 30], armR: [40, -30], legL: [45 + Math.sin(k * 12) * 8, -90], legR: [30 - Math.sin(k * 12) * 8, -80], drop: 70, tilt: 34, headTilt: t > 66.15 && t < 66.6 ? 4 : 12 };
  const cam = camKeys(t, [[64.7, { x: 1000, y: 620, z: 1.3 }], [67.5, { x: 1200, y: 640, z: 1.42 }]]);
  return (
    <Shell>
      <Room f={f} t={t} cam={cam} heroOn={false}>
        <rect x={1060} y={400} width={300} height={600} fill="#1a1612" /><rect x={1080} y={430} width={260} height={570} fill="#ffcf86" opacity={0.18} />
        <g transform={`rotate(${bump} 1560 300)`}><rect x={1460} y={300} width={200} height={150} fill="#7a5235" /><rect x={1474} y={314} width={172} height={122} fill="#c9b8a0" /><circle cx={1530} cy={370} r={22} fill="#141218" /><circle cx={1590} cy={380} r={18} fill="#141218" /></g>
        <HMan rim="rimWarmR" id="h8c" x={x} y={1000} scale={RS} frame={f} cfg={HERO} seed={1} turn={0.6} expr="worried" look={{ x: 0.7, y: -0.2 }} alive={0.3} pose={pose} />
        <rect x={1030} y={384} width={360} height={30} fill="#d9cdb8" /><rect x={1360} y={384} width={30} height={620} fill="#d9cdb8" /><rect x={1030} y={384} width={30} height={620} fill="#d9cdb8" opacity={x < 1120 ? 1 : 0} />
      </Room>
      <Grade f={f} warm={0.08} vig={0.6} /><Hud t={t} text="ДЕНЬ 7 · 2,5 М" tin={-1} />
    </Shell>
  );
};
const SC08d: React.FC<SP> = ({ f, t }) => {
  const lt = t - 67.5, sweep = ((t - 67.5) * 0.5) % 1;
  return (
    <Shell bg="#2a1c14">
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1.08 + lt * 0.03})` }}>
        <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><RimDefs /><SoftDefs />
          <rect x={-300} y={-300} width={2600} height={1700} fill="#4a3428" />
          {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-300} y={-300 + i * 60} width={2600} height={3} fill="#000" opacity={0.18} />)}
          <ellipse cx={900} cy={560} rx={620} ry={330} fill="#8a3a3a" opacity={0.5} />
          <rect x={560} y={340} width={760} height={420} rx={14} fill="#5a3f30" /><rect x={580} y={360} width={720} height={380} rx={10} fill="#7a8db0" />
          <rect x={600} y={390} width={170} height={320} rx={30} fill="#e9e1d4" /><rect x={820} y={360} width={480} height={380} fill="#6a7ea0" opacity={0.6} />
          <g transform="translate(1440 560) rotate(-90)">{/* lint-ok: top-down shot, lies on the bed */}<HMan rim="rimCoolR" id="h8d" x={0} y={0} scale={RS} frame={f} cfg={HERO} seed={1} turn={0} expr={t > 69.0 ? "sad" : "neutral"} look={{ x: 0, y: -0.3 }} alive={0.3}
            pose={poseAt(t, [[0, { ...ST, armL: [-20, 10], armR: [20, -10] }], [68.6, { ...ST, armL: [-20, 10], armR: [20, -10], legL: [-14, 30], legR: [10, 20] }]], 0.3)} /></g>
          <Ring x={1310} y={560} r={90} t={t} tin={68.0} />
          <g opacity={0.5}>{Array.from({ length: 6 }, (_, i) => <rect key={i} x={-400 + ((sweep * 2600 + i * 160) % 2600)} y={-300} width={70} height={1800} fill="#bcd6ff" opacity={0.06} transform="rotate(20 960 540)" />)}</g>
        </svg>
      </div>
      <Grade f={f} vig={0.65} /><Hud t={t} text="ДЕНЬ 7 · 2,5 М" tin={-1} />
    </Shell>
  );
};
const SC08e: React.FC<SP> = ({ f, t, mouth }) => {
  const cam = camKeys(t, [[70.0, { x: 660, y: 700, z: 1.6 }], [74.5, { x: 670, y: 690, z: 1.75 }]]);
  const hx = ramp(t, 70.0, 71.2, 1400, 1080), shade = smooth(t, 70.2, 71.0);
  return (
    <Shell>
      <Layer cam={cam} p={0.9}><Bgj name="g_room" blur={2} /></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs />
        <HMan rim={shade > 0.5 ? "rimCoolR" : "rimWarmR"} id="m8" x={600} y={1000} scale={0.93} frame={f} cfg={MOM} seed={3} turn={0.5} expr="worried" look={{ x: 0.8, y: -0.6 }} talk={mo(mouth, "mom", t)} gesture={0.4}
          pose={poseAt(t, [[0, { ...ST, armL: [-20, 60], armR: [30, -70] }], [71.8, { ...ST, armL: [-20, 60], armR: [75, 20] }], [72.8, { ...ST, armL: [-20, 60], armR: [30, -70] }]], 0.35)} />
      </Live></Layer>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, rgba(0,0,0,0) ${70 - shade * 60}%, rgba(6,4,10,${0.55 * shade}) ${80 - shade * 50}%)` }} />
      <Grade f={f} warm={0.1} vig={0.6} /><Hud t={t} text="ДЕНЬ 7 · 2,5 М" tin={-1} />
    </Shell>
  );
};
export const SC08: React.FC<SP> = (p) => cut(p, [[0, SC08a], [62.7, SC08b], [64.7, SC08c], [67.5, SC08d], [70.0, SC08e]], [[HIT8, 12], [66.15, 4]]);

/* ================================================================ SC09 — the clinic */
const Skeleton: React.FC<{ x: number; y: number; s: number; c?: string }> = ({ x, y, s, c = "#dff0ff" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={c} fill="none" strokeLinecap="round" opacity={0.9}>
    <circle cx={0} cy={-560} r={70} strokeWidth={8} /><ellipse cx={-24} cy={-570} rx={14} ry={18} strokeWidth={5} /><ellipse cx={24} cy={-570} rx={14} ry={18} strokeWidth={5} />
    {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-10} y={-480 + i * 24} width={20} height={16} rx={4} strokeWidth={4} />)}
    {Array.from({ length: 6 }, (_, i) => <g key={"r" + i}><path d={`M -12 ${-450 + i * 26} Q -110 ${-440 + i * 26} -90 ${-380 + i * 30}`} strokeWidth={6} /><path d={`M 12 ${-450 + i * 26} Q 110 ${-440 + i * 26} 90 ${-380 + i * 30}`} strokeWidth={6} /></g>)}
    <path d="M -90 -150 Q 0 -110 90 -150 L 70 -90 Q 0 -60 -70 -90 Z" strokeWidth={7} />
    <path d="M -60 -90 L -70 160" strokeWidth={16} /><path d="M 60 -90 L 70 160" strokeWidth={16} />
    <circle cx={-70} cy={170} r={20} strokeWidth={6} /><circle cx={70} cy={170} r={20} strokeWidth={6} />
    <path d="M -70 190 L -66 420" strokeWidth={13} /><path d="M 70 190 L 66 420" strokeWidth={13} />
    <path d="M -110 -430 L -150 -230 L -160 -60" strokeWidth={11} /><path d="M 110 -430 L 150 -230 L 160 -60" strokeWidth={11} />
  </g>
);
const SC09a: React.FC<SP> = ({ f, t }) => {
  const z = 1 + (t - 74.42) * 0.035, on = t < 74.6 ? 0 : t < 75.0 ? (Math.floor(t * 30) % 2 ? 1 : 0.2) : 1;
  return (
    <Shell bg="#0a1218" shake={handheld(t, 1.5)}>
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><SoftDefs />
        <g transform={`translate(960 540) scale(${z}) translate(-960 -540)`} opacity={0.15 + 0.85 * on}>
          <rect x={300} y={130} width={1320} height={820} rx={10} fill="#cfe6f6" opacity={0.95} />
          <rect x={330} y={160} width={1260} height={760} fill="#0e1a24" />
          <Skeleton x={900} y={700} s={0.95} />
          <rect x={1380} y={180} width={50} height={720} fill="none" stroke="#9fd0ff" strokeWidth={3} opacity={0.6} />
          {Array.from({ length: 27 }, (_, i) => <rect key={i} x={1380} y={180 + i * 26.6} width={i % 5 === 0 ? 30 : 16} height={2} fill="#9fd0ff" opacity={0.7} />)}
          <text x={1450} y={200} fontFamily={MONT} fontWeight={800} fontSize={30} fill="#9fd0ff">2,6 М</text>
          <text x={360} y={210} fontFamily={MONT} fontWeight={800} fontSize={22} fill="#9fd0ff" opacity={0.7}>ПАЦИЕНТ · 25 ЛЕТ</text>
          <Ring x={834} y={870} r={60} t={t} tin={76.2} /><Ring x={834} y={560} r={60} t={t} tin={76.6} /><Ring x={900} y={250} r={70} t={t} tin={77.6} />
          <g transform={`translate(${ramp(t, 75.3, 77.4, 600, 870)} ${ramp(t, 75.3, 77.4, 1000, 300)}) rotate(-20)`}><rect x={-6} y={0} width={12} height={160} fill="#c9ccd4" /><path d="M -6 0 L 0 -16 L 6 0 Z" fill="#2a2a30" /></g>
        </g>
      </svg>
      <Glow x="50%" y="50%" c="170,215,255" a={0.18 * on} />
      <Grade f={f} vig={0.7} /><Hud t={t} text="ДЕНЬ 8 · 2,6 М" tin={74.9} />
    </Shell>
  );
};
const ClinicSet: React.FC<{ f: number; t: number; cam: Cam; mouth: Record<string, number[]>; blur?: 0 | 1 | 2 }> = ({ f, t, cam, mouth, blur = 0 }) => {
  const docTurn = t < 79.1 ? -0.5 : t < 79.25 ? -0.65 : ramp(t, 79.25, 79.6, -0.65, 0.6);
  return (
    <>
      <Layer cam={cam} p={0.9}><Bgj name="g_clinic" blur={blur} /></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs /><HMDefs />
        <rect x={1100} y={300} width={300} height={260} fill="#cfe6f6" /><rect x={1112} y={312} width={276} height={236} fill="#0e1a24" /><Skeleton x={1250} y={480} s={0.2} />
        <circle cx={1250} cy={430} r={260} fill="#bfe3ff" opacity={0.12} filter="url(#gSoft)" />
        <Dust f={f} x={1400} y={200} w={600} h={700} n={30} color="#dff0ff" />
        <HMan rim="rimCoolL" id="h9" x={520} y={1020} scale={1.3} frame={f} cfg={HERO} seed={1} turn={0.5} expr={t > 86.9 ? "sad" : t > 83.0 ? "worried" : "worried"} look={t > 86.9 ? { x: 0.2, y: 0.9 } : { x: 0.8, y: -0.1 }}
          pose={poseAt(t, [[0, floorKnees(1)], [86.9, { ...floorKnees(1), headTilt: 12, tilt: 4 }]], 0.6)} shadow={{ dx: 220, dy: -30, skew: -18, o: 0.5 }} />
        <HMan rim="rimCoolR" id="d9" x={1260} y={1012} scale={0.86} frame={f} cfg={DOC} seed={11} turn={docTurn} expr={t > 82.5 ? "sad" : "neutral"} look={{ x: docTurn, y: 0 }} talk={mo(mouth, "doctor", t)} gesture={0.3}
          pose={poseAt(t, [[0, { ...ST, armL: [-20, 20], armR: [100, 30] }], [79.2, { ...ST, armL: [-20, 20], armR: [30, -60] }], [86.8, { ...ST, armL: [-10, 10], armR: [10, -10], headTilt: 8 }]], 0.4)} shadow={{ dx: 160, dy: -20, skew: -18, o: 0.5 }} />
      </Live></Layer>
      <div style={{ position: "absolute", inset: 0, background: "#04080c", opacity: Flicker(t, 80.1, 0.3) }} />
    </>
  );
};
const SC09b: React.FC<SP> = ({ f, t, mouth }) => (
  <Shell><ClinicSet f={f} t={t} mouth={mouth} cam={camKeys(t, [[78.6, { x: 900, y: 640, z: 1.02 }], [82.6, { x: 930, y: 640, z: 1.12 }]])} />
    <Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 8 · 2,6 М" tin={-1} /></Shell>
);
const SC09c: React.FC<SP> = ({ f, t, mouth }) => (
  <Shell><ClinicSet f={f} t={t} mouth={mouth} blur={1} cam={camKeys(t, [[82.6, { x: 1220, y: 680, z: 1.75 }], [86.7, { x: 1230, y: 670, z: 1.95 }]])} />
    <Glow x="40%" y="40%" c="170,215,255" a={0.12} /><Grade f={f} vig={0.7} /><Hud t={t} text="ДЕНЬ 8 · 2,6 М" tin={-1} /></Shell>
);
const SC09d: React.FC<SP> = ({ f, t, mouth }) => (
  <Shell><ClinicSet f={f} t={t} mouth={mouth} blur={1} cam={camKeys(t, [[86.7, { x: 600, y: 660, z: 1.7 }], [89.9, { x: 595, y: 660, z: 1.9 }]])} />
    <Grade f={f} vig={0.72} /><Hud t={t} text="ДЕНЬ 8 · 2,6 М" tin={-1} /></Shell>
);
export const SC09: React.FC<SP> = (p) => cut(p, [[0, SC09a], [78.6, SC09b], [82.6, SC09c], [86.7, SC09d]]);
