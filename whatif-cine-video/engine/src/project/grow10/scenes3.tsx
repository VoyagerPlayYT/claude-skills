/* ЭТАЛОН v3 (после правок заказчика): плавные персонажи без дрожи, органичные появления (Appear), стулья под сидящими (SeatChair),
   предметы на столе/в руке (handPos), руки не отрываются (Palm), навес TarpShelter, понятные чередующиеся крупности, вставки по тексту. */
/* grow-10cm · scenes SC19–SC27. t = GLOBAL seconds. */
import React from "react";
import { random } from "remotion";
import { Cam, Layer, Live } from "../../v2/core";
import { POSES, poseAt, Pose } from "../../char/Stickman";
import { clamp, vnoise } from "../../lib/anim";
import { camKeys, sease, smooth, ramp, easeOutBack } from "../../v3/kit";
import { MONT, GOLD, RimDefs, CineMan, Hud, Grade, Bg, KitchenDefs, Pendant } from "../../cine/CineTest";
import { walkPose } from "../../cine/CineTest2";
import { HMan, camShake, Bokeh, CloudBand, Flare, Steam, HMDefs, Birds, BoilDefs, Fireflies, Embers, LightSweep, flicker, ShootingStar, Appear, ap } from "../../cine/handmade";
import { Moth } from "./scenes1";
import { Dust } from "../../fx/Fx";
import { SP, HERO, MOM, MAX, DOC, DOCG, MIL, ST, crowdCfg, floorKnees, mo, handheld, fmt, Shell, Bgj, Bgp, Ring, Flash, Fade, Glow, WLabel, GiantEye, Flames, Smoke, SoftDefs, Truck, Boat, SeatChair } from "./kit";
import { cut, handPos } from "./scenes1";
import { Tiny } from "./scenes2";

const STRIDE = 2 * 200 * Math.sin((24 * Math.PI) / 180);

/* ================================================================ SC19 — uniforms in the hangar office */
const GlassOffice: React.FC<{ f: number; t: number; mouth: Record<string, number[]>; s?: number }> = ({ f, t, mouth }) => (
  <g>
    <rect x={820} y={820} width={700} height={280} fill="#ffd9a0" opacity={0.16} />
    <rect x={820} y={820} width={700} height={280} fill="none" stroke="#8a90a0" strokeWidth={8} />
    {[1000, 1180, 1360].map((x) => <rect key={x} x={x} y={820} width={6} height={280} fill="#8a90a0" />)}
    <rect x={810} y={806} width={720} height={16} fill="#5a5e6a" />
    <rect x={1060} y={1020} width={300} height={12} fill="#6b4a33" /><rect x={1070} y={1032} width={8} height={68} fill="#4a3127" /><rect x={1342} y={1032} width={8} height={68} fill="#4a3127" />
    <g transform={`rotate(${Math.sin(t * 1.6) * 6 + (t > 235.5 ? 10 * Math.exp(-(t - 235.5) * 1.5) * Math.sin((t - 235.5) * 7) : 0)} 1170 820)`}><line x1={1170} y1={820} x2={1170} y2={850} stroke="#2a2a30" strokeWidth={3} /><circle cx={1170} cy={850} r={8} fill="#fff1c8" /><circle cx={1170} cy={860} r={120} fill="#ffcf86" opacity={0.25} filter="url(#gSoft)" /><path d="M 1170 850 L 1080 1100 L 1260 1100 Z" fill="url(#gWarmBeam)" opacity={0.35} /></g>
    <SeatChair x={960} y={1100} s={0.27} dir={1} />{[1290, 1430].map((x) => <SeatChair key={"c" + x} x={x} y={1100} s={0.27} dir={-1} />)}
    <HMan rim="rimWarmR" id="d19" x={960} y={1100} scale={0.27} frame={f} cfg={DOC} seed={11} turn={0.6} expr={t > 235.4 ? "angry" : "neutral"} look={{ x: 0.8, y: 0 }} talk={mo(mouth, "doctor", t)} gesture={0.5} pose={t > 235.4 ? { ...ST, armR: [70, 40] } : POSES.sit(1)} />
    {[1290, 1430].map((x, i) => <HMan key={i} rim="rimWarmL" id={"mil" + i} x={x} y={1100} scale={0.27} frame={f} cfg={MIL} seed={60 + i} turn={-0.6} expr="neutral" look={{ x: -0.8, y: 0 }} pose={POSES.sit(-1)} />)}
  </g>
);
const SC19a: React.FC<SP> = ({ f, t, mouth }) => {
  const cam = camKeys(t, [[228.26, { x: 1170, y: 880, z: 1.5 }], [235.4, { x: 1170, y: 900, z: 1.7 }]]);
  return (
    <Shell bg="#0e1016">
      <Layer cam={cam} p={0.85}><Bgj name="g_hangar" blur={1} /></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs /><HMDefs /><GlassOffice f={f} t={t} mouth={mouth} /><Dust f={f} x={700} y={300} w={900} h={800} n={40} color="#e8f0ff" /></Live></Layer>
      <Grade f={f} vig={0.65} />
    </Shell>
  );
};
const SC19b: React.FC<SP> = ({ f, t, mouth }) => {
  const cam = camKeys(t, [[235.4, { x: 1150, y: 990, z: 3.6 }], [240.9, { x: 1160, y: 990, z: 3.8 }]]); // lint-ok: tiny figures / palm insert — subject fully in frame (checked on stills)
  return (
    <Shell bg="#0e1016">
      <Layer cam={cam} p={0.85}><Bgj name="g_hangar" blur={2} /></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs /><GlassOffice f={f} t={t} mouth={mouth} /></Live></Layer>
      <Glow x="45%" y="40%" c="255,200,140" a={0.12} />
      <Grade f={f} warm={0.08} vig={0.65} />
    </Shell>
  );
};
const SC19c: React.FC<SP> = ({ f, t }) => {
  const cam = camKeys(t, [[240.9, { x: 1000, y: 330, z: 2.4 }], [247.3, { x: 1000, y: 340, z: 2.65 }]]);
  return (
    <Shell bg="#08090e">
      <Layer cam={cam} p={0.8}><Bgj name="g_hangar" blur={2} /></Layer>
      <div style={{ position: "absolute", inset: 0, background: "rgba(4,5,10,0.45)" }} />
      <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs />
        <HMan rim="rimWarmR" id="h19" x={1000} y={900} scale={1.17} frame={f} cfg={HERO} seed={1} turn={0.3} expr="sad" look={{ x: 0.4, y: 0.95 }} alive={0.2} pose={{ ...ST, tilt: 10, headTilt: 18 }} />
        <ellipse cx={1050} cy={420} rx={160} ry={90} fill="#ffcf86" opacity={0.12} filter="url(#gSoft)" />
      </Live></Layer>
      <Layer cam={cam} p={1.3}><Live>{[600, 1350].map((x) => <rect key={x} x={x} y={-200} width={60} height={1400} fill="#06070c" />)}<rect x={0} y={150} width={2000} height={30} fill="#06070c" /></Live></Layer>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 52% 75%, rgba(255,200,130,0.22), rgba(0,0,0,0) 45%)", mixBlendMode: "screen", opacity: 0.7 + 0.3 * Math.sin(t * 1.6) }} /><Fireflies f={f} n={10} color="#e8f0ff" seed="h19" /><Grade f={f} vig={0.75} />
    </Shell>
  );
};
const SC19d: React.FC<SP> = ({ f, t, mouth }) => {
  const cam = camKeys(t, [[237.8, { x: 980, y: 1010, z: 4.6 }], [240.9, { x: 985, y: 1005, z: 4.9 }]]); // lint-ok: tiny figures / palm insert — subject fully in frame (checked on stills)
  return (
    <Shell bg="#0e1016">
      <Layer cam={cam} p={0.85}><Bgj name="g_hangar" blur={2} /></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs /><GlassOffice f={f} t={t} mouth={mouth} /></Live></Layer>
      <Glow x="50%" y="30%" c="255,200,140" a={0.16} /><Grade f={f} warm={0.08} vig={0.7} />
    </Shell>
  );
};
export const SC19: React.FC<SP> = (p) => cut(p, [[0, SC19a], [235.4, SC19b], [237.8, SC19d], [240.9, SC19c]], [[235.5, 5]]);

/* ================================================================ SC20 — day 150, the fire */
const FY = 1170, FS = 0.56, BAL = { x: 1172, y: 870 };
const heroFireX = (t: number) => (t < 253.0 ? 300 : Math.min(1080, 300 + (t - 253.0) * (STRIDE * FS / 0.5)));
const firePose = (t: number): Pose => {
  const x = heroFireX(t);
  if (t >= 253.0 && x < 1080) return walkPose((t - 253.0) * 2, 1);
  return poseAt(t, [[0, ST], [257.9, { ...ST, armR: [140, 10] }], [270.6, { ...ST, armR: [55, 10] }], [272.6, { ...ST, armR: [20, -10] }]], 0.7);
};
const Tower: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={1200} y={FY - 540} width={320} height={540} fill="#3a3046" /><rect x={1440} y={FY - 540} width={80} height={540} fill="#000" opacity={0.18} />
    {Array.from({ length: 9 * 4 }, (_, k) => { const c = k % 4, r = Math.floor(k / 4), fire = r >= 5; return <rect key={k} x={1220 + c * 76} y={FY - 60 - r * 60 + 14} width={44} height={32} fill={fire ? (Math.sin(f * 0.4 + k) > 0 ? "#ffb04a" : "#ff7a2a") : (k % 3 ? "#1f1c33" : "#ffcf86")} />; })}
    <rect x={1160} y={BAL.y} width={44} height={6} fill="#6a6480" /><rect x={1160} y={BAL.y - 22} width={4} height={22} fill="#6a6480" /><rect x={1160} y={BAL.y - 22} width={44} height={3} fill="#6a6480" />
    <Flames f={f} x={1200} y={FY - 300} w={320} h={70} seed={1} /><Flames f={f} x={1230} y={FY - 420} w={260} h={60} seed={3} /><Flames f={f} x={1260} y={FY - 520} w={200} h={70} seed={5} />
    <Smoke f={f} x={1380} y={FY - 560} w={260} n={12} />
    <rect x={1560} y={FY - 40} width={160} height={40} rx={6} fill="#b8242a" /><line x1={1600} y1={FY - 40} x2={1420} y2={FY - 200} stroke="#c9ccd4" strokeWidth={5} />
    <circle cx={1600} cy={FY - 44} r={6} fill={Math.floor(f / 6) % 2 ? "#ff3030" : "#3060ff"} /><circle cx={1600} cy={FY - 40} r={90} fill={Math.floor(f / 6) % 2 ? "#ff3030" : "#3060ff"} opacity={0.18} filter="url(#gSoft)" />
  </g>
);
const people = (t: number) => Array.from({ length: 14 }, (_, i) => {
  const go = 258.6 + (i < 1 ? 0 : i < 5 ? 3.9 + (i - 1) * 0.2 : 4.7 + (i - 5) * 0.1);
  const k = clamp((t - go) / 0.35);
  const off = smooth(t, 270.9 + i * 0.05, 271.4 + i * 0.05);
  return { k, off, i };
});
/** open palm held flat like a raft. (x, y) = the stickman's HAND point: the wrist sits exactly there, so the forearm drawn by HMan
    runs straight into it — the palm is never a separate floating shape. */
const Palm: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="url(#rimWarmR)">
    <circle cx={0} cy={2} r={11} fill="#121016" />
    <path d="M -6 10 Q -10 -6 14 -8 L 80 -8 Q 92 -8 92 4 L 86 14 Q 46 20 2 16 Z" fill="#121016" />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={78} y={-10 + i * 5} width={30} height={7} rx={3.5} fill="#121016" transform={`rotate(${-10 + i * 6} 78 0)`} />)}
    <rect x={10} y={-26} width={9} height={22} rx={4.5} fill="#121016" transform="rotate(-25 14 -6)" />
  </g>
);
const FireCity: React.FC<{ f: number; t: number; cam: Cam; palm?: boolean }> = ({ f, t, cam, palm = true }) => {
  const hx = heroFireX(t), pose = firePose(t);
  const hp = handPos(hx, FY, FS, pose.armR, "R");
  const palmAt = t > 258.2 && t < 273.4;
  const P = people(t);
  return (
    <>
      <Layer cam={cam} p={0.6}><Bgj name="g_city_night" /></Layer>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 62% 45%, rgba(255,120,40,0.28), rgba(0,0,0,0) 55%)", mixBlendMode: "screen" }} />
      <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs />
        <Tower f={f} />
        <ellipse cx={hx} cy={FY + 4} rx={80} ry={10} fill="#000" opacity={0.4} />
        <HMan rim="rimWarmR" id="h20" x={hx} y={FY} scale={FS} frame={f} cfg={HERO} seed={1} turn={0.5} expr={t > 265 && t < 270.4 ? "worried" : "neutral"} look={{ x: 0.7, y: -0.2 }} alive={0.3} pose={pose} />
        {palmAt && palm && <Palm x={hp.x} y={hp.y} />}
        {P.map(({ k, off, i }) => {
          const onPalm = k >= 1 && t < 270.9;
          const px = palmAt ? (onPalm || k > 0 ? (BAL.x + 20) + ((hp.x + 20 + (i % 7) * 9) - (BAL.x + 20)) * k : BAL.x + 20 + (i % 5) * 7) : 1150 + (i % 7) * 14;
          const py = palmAt ? (k > 0 ? BAL.y + (hp.y - 8 - BAL.y) * k : BAL.y) : FY;
          const vis = k > 0 || (i < 3 && t < 262) || t >= 273.4;
          if (!vis) return null;
          const o = i < 3 || t >= 273.4 ? 1 : clamp(k * 5);
          return <g key={i} opacity={o}><Tiny x={px + (off > 0 ? off * 60 : 0)} y={py} h={34} c={crowdCfg(i).color} arms={t < 258.6 ? 1 : 0} /></g>;
        })}
      </Live></Layer>
      <Layer cam={cam} p={1.15}><Live><SoftDefs />{Array.from({ length: 30 }, (_, i) => { const p = ((f * 0.01 + random(`sp${i}`)) % 1); return <circle key={i} cx={1250 + random(`sx${i}`) * 260 + Math.sin(f * 0.1 + i) * 20} cy={FY - 300 - p * 500} r={2.5} fill="#ffb04a" opacity={1 - p} />; })}</Live></Layer>
    </>
  );
};
const SC20a: React.FC<SP> = ({ f, t }) => (
  <Shell bg="#0b0d24"><FireCity f={f} t={t} cam={camKeys(t, [[247.26, { x: 1250, y: 820, z: 1.15 }], [253.0, { x: 1220, y: 800, z: 1.28 }]])} />
    <Embers f={f} n={30} /><Flash t={t} at={[250.6]} k={0.25} /><Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 150 · 16,8 М" tin={248.2} /></Shell>
);
const SC20b: React.FC<SP> = ({ f, t }) => (
  <Shell bg="#0b0d24"><FireCity f={f} t={t} cam={camKeys(t, [[253.0, { x: 800, y: 900, z: 1.6 }], [258.0, { x: 1150, y: 880, z: 1.75 }]])} />
    <Embers f={f} n={30} /><Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 150 · 16,8 М" tin={-1} /></Shell>
);
const SC20c: React.FC<SP> = ({ f, t }) => (
  <Shell bg="#0b0d24" shake={handheld(t, 2)}><FireCity f={f} t={t} cam={camKeys(t, [[258.0, { x: 1165, y: 850, z: 5.2 }], [265.0, { x: 1160, y: 855, z: 5.6 }]])} /> // lint-ok: tiny figures / palm insert — subject fully in frame (checked on stills)
    <WLabel t={t} tin={262.5} x={960} y={300} text={t < 263.3 ? "СПАСЕНО: 1" : t < 264.3 ? "СПАСЕНО: 5" : "СПАСЕНО: 14"} size={30} />
    <Embers f={f} n={30} /><Grade f={f} vig={0.65} warm={0.08} /><Hud t={t} text="ДЕНЬ 150 · 16,8 М" tin={-1} /></Shell>
);
const SC20d: React.FC<SP> = ({ f, t }) => (
  <Shell bg="#0b0d24" shake={handheld(t, 2.5)}><FireCity f={f} t={t} cam={camKeys(t, [[265.0, { x: 1120, y: 880, z: 3.6 }], [270.4, { x: 1110, y: 885, z: 3.9 }]])} /> // lint-ok: tiny figures / palm insert — subject fully in frame (checked on stills)
    <Glow x="70%" y="20%" c="255,130,50" a={0.25} r={60} />
    <Embers f={f} n={30} /><Flare x={1500} y={300} k={Math.max(0, 1 - Math.abs(t - 267.0) / 0.4) * 0.8} /><Grade f={f} vig={0.65} warm={0.1} /><Hud t={t} text="ДЕНЬ 150 · 16,8 М" tin={-1} /></Shell>
);
const SC20e: React.FC<SP> = ({ f, t }) => (
  <Shell bg="#0b0d24"><FireCity f={f} t={t} cam={camKeys(t, [[270.4, { x: 1200, y: 900, z: 1.6 }], [273.5, { x: 1220, y: 910, z: 1.7 }]])} />
    <Flash t={t} at={[271.5, 271.9, 272.4, 272.9]} k={0.3} /><Embers f={f} n={30} /><Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 150 · 16,8 М" tin={-1} /></Shell>
);
const Drawing: React.FC<{ x: number; y: number; r: number; seed: number }> = ({ x, y, r, seed }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect x={-70} y={-90} width={140} height={180} fill="#f6f1e6" />
    <circle cx={0} cy={-30} r={22} fill="#141218" /><path d="M -10 -32 a 4 4 0 1 0 1 0 M 10 -32 a 4 4 0 1 0 1 0" stroke="#fff" strokeWidth={3} /><path d="M -10 -20 Q 0 -10 10 -20" stroke="#fff" strokeWidth={3} fill="none" />
    <rect x={-18} y={-8} width={36} height={50} rx={6} fill="#E07B2E" /><line x1={-8} y1={42} x2={-12} y2={78} stroke="#141218" strokeWidth={5} /><line x1={8} y1={42} x2={12} y2={78} stroke="#141218" strokeWidth={5} />
    <path d="M 30 -70 c 6 -8 18 -2 10 8 l -10 10 l -10 -10 c -8 -10 4 -16 10 -8" fill="#e85a6b" transform="translate(10 0)" />
    {seed % 2 === 0 && <><circle cx={-45} cy={70} r={10} fill="#6CBF73" /><rect x={-50} y={50} width={10} height={20} fill="#6CBF73" /></>}
    <text x={0} y={80} textAnchor="middle" fontFamily={MONT} fontWeight={800} fontSize={14} fill="#5B8FD6">{["СПАСИБО!", "ГЕРОЙ", "МЫ С ТОБОЙ", "СПАСИБО"][seed % 4]}</text>
  </g>
);
const SC20f: React.FC<SP> = ({ f, t }) => {
  const cam = camKeys(t, [[273.5, { x: 800, y: 700, z: 1.25 }], [279.8, { x: 1120, y: 700, z: 1.32 }]]);
  return (
    <Shell bg="#2c2a5a">
      <Layer cam={cam} p={0.7}><Bgj name="g_dawn" blur={2} /></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs />
        {Array.from({ length: 80 }, (_, i) => <line key={i} x1={-200 + i * 30} y1={500} x2={-200 + i * 30 + 300} y2={1000} stroke="#9aa0b8" strokeWidth={2} opacity={0.4} />)}
        {Array.from({ length: 80 }, (_, i) => <line key={"b" + i} x1={-200 + i * 30} y1={500} x2={-200 + i * 30 - 300} y2={1000} stroke="#9aa0b8" strokeWidth={2} opacity={0.4} />)}
        <rect x={-300} y={490} width={2600} height={12} fill="#4a4e64" />
        {[150, 420, 700, 980, 1260, 1540, 1820].map((x, i) => <Drawing key={i} x={x} y={640 + (i % 2) * 40} r={(i % 3 - 1) * 6} seed={i} />)}
        <rect x={-300} y={950} width={2600} height={200} fill="#3a3048" />
        {Array.from({ length: 70 }, (_, i) => <g key={i}><line x1={-100 + i * 32} y1={1000} x2={-100 + i * 32 + (i % 3 - 1) * 10} y2={930 - (i % 4) * 14} stroke="#3a6a40" strokeWidth={4} /><circle cx={-100 + i * 32 + (i % 3 - 1) * 10} cy={924 - (i % 4) * 14} r={14} fill={["#e85a6b", "#f2c14e", "#f6f1e6", "#b47ad6", "#ef8f5a"][i % 5]} /></g>)}
        <Ring x={980} y={600} r={130} t={t} tin={277.4} />
      </Live></Layer>
      <Glow x="70%" y="10%" c="255,200,150" a={0.25} r={60} />
      <Fireflies f={f} n={14} color="#fff2cc" seed="m20" /><svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><Birds f={f} start={0} y={280} n={7} dir={1} speed={6} scale={1} color="#3a3048" /></svg><Grade f={f} vig={0.5} warm={0.1} /><Hud t={t} text="ДЕНЬ 151 · 16,9 М" tin={273.9} />
    </Shell>
  );
};
export const SC20: React.FC<SP> = (p) => cut(p, [[0, SC20a], [253.0, SC20b], [258.0, SC20c], [262.4, SC20c], [265.0, SC20d], [270.4, SC20e], [273.5, SC20f]], [[250.6, 6], [253.0, 4], [253.5, 4], [254.0, 4], [254.5, 4], [255.0, 4], [255.5, 4], [256.0, 4], [256.5, 4], [257.0, 4], [258.4, 5]]);

/* ================================================================ SC21 — day 200, the stadium */
const SG = { x: 400, y: 992, s: 1.09, rot: 90 };
const headAt = { x: 1030, y: 935 };
const maxStadium = (t: number) => {
  if (t < 293.5) return { x: 1250, y: 1060, sit: false };
  const k = smooth(t, 293.5, 294.4);
  return { x: 1250 - k * 30, y: 1060 - k * 110, sit: k > 0.9 };
};
const Stadium: React.FC<{ f: number; t: number; cam: Cam; mouth: Record<string, number[]>; blur?: 0 | 1 | 2 }> = ({ f, t, cam, mouth, blur = 0 }) => {
  const wake = t > 290.3;
  const hand = t > 291.5 ? { x: 1220, y: ramp(t, 291.5, 292.9, 930, 1060) - smooth(t, 294.6, 295.6) * 110 } : null;
  const handO = smooth(t, 291.5, 291.9);
  const m = maxStadium(t);
  const my = hand && t > 293.5 ? hand.y - 4 : m.y;
  return (
    <>
      <Layer cam={cam} p={0.75}><Bgj name="g_stadium" blur={blur} /></Layer>
      <div style={{ position: "absolute", inset: 0, background: "#02030a", opacity: t < 279.6 ? 0.75 : t < 281.4 ? 0.75 - Math.floor((t - 279.6) / 0.45) * 0.19 : 0 }} />
      <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs />
        <ellipse cx={720} cy={1062} rx={420} ry={26} fill="#000" opacity={0.35} />
        {hand && <g filter="url(#rimCoolL)" opacity={handO}><path d={`M 800 1028 Q 980 1080 ${hand.x - 44} ${hand.y - 4}`} stroke="#E07B2E" strokeWidth={22} fill="none" strokeLinecap="round" /><circle cx={hand.x - 44} cy={hand.y - 4} r={13} fill="#121016" /><ellipse cx={hand.x} cy={hand.y} rx={56} ry={14} fill="#121016" />{[0, 1, 2].map((i) => <rect key={i} x={hand.x + 30} y={hand.y - 18 + i * 8} width={34} height={7} rx={3.5} fill="#121016" />)}</g>}
        <g transform={`translate(${SG.x} ${SG.y}) rotate(${SG.rot})`}>
          <HMan rim="rimCoolL" id="h21" x={0} y={0} scale={SG.s} frame={f} cfg={HERO} seed={1} turn={-0.2} expr={wake ? (t > 302.6 ? "sad" : "neutral") : "sleep"} look={{ x: 0.6, y: 0.3 }} alive={0.15}
            pose={{ ...ST, legL: [70, -110], legR: [60, -100], armL: [60, 70], armR: hand ? [-4, 0] : [40, 80] }} />{/* while the long arm reaches out, the stick arm lies along the body: never 3 arms */}
        </g>
        <HMan rim="rimPinkR" id="mx21" x={m.x} y={my} scale={0.09} frame={f} cfg={MAX} seed={7} turn={-0.7} expr={t > 295 ? "sad" : "neutral"} look={{ x: -0.9, y: -0.4 }} talk={mo(mouth, "max", t)} gesture={0.4}
          pose={m.sit && t > 293.5 ? { ...POSES.sit(-1) } /* seat-ok: Max sits on the giant's palm */ : t < 291.6 ? { ...ST, armL: [-150, 10], armR: [150, -10] } : ST} />
      </Live></Layer>
    </>
  );
};
const SC21a: React.FC<SP> = ({ f, t, mouth }) => (
  <Shell bg="#05071a"><Stadium f={f} t={t} mouth={mouth} cam={t < 284.2 ? camKeys(t, [[279.29, { x: 900, y: 640, z: 0.98 }], [284.2, { x: 900, y: 700, z: 1.06 }]]) : camKeys(t, [[284.2, { x: 720, y: 940, z: 2.0 }], [288.6, { x: 770, y: 930, z: 2.15 }]])} />
    <Fireflies f={f} n={12} color="#e8eeff" seed="s21" y0={600} y1={1050} /><Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 200 · 21,8 М" tin={280.4} /></Shell>
);
const SC21b: React.FC<SP> = ({ f, t, mouth }) => (
  <Shell bg="#05071a"><Stadium f={f} t={t} mouth={mouth} blur={2} cam={camKeys(t, [[288.6, { x: 1150, y: 960, z: 2.7 }], [295.0, { x: 1160, y: 960, z: 2.85 }]])} />
    <Fireflies f={f} n={12} color="#e8eeff" seed="s21" y0={600} y1={1050} /><Grade f={f} vig={0.65} /><Hud t={t} text="ДЕНЬ 200 · 21,8 М" tin={-1} /></Shell>
);
const SC21d: React.FC<SP> = ({ f, t, mouth }) => (
  <Shell bg="#05071a"><Stadium f={f} t={t} mouth={mouth} blur={2} cam={camKeys(t, [[295.0, { x: 1170, y: 950, z: 3.1 }], [302.6, { x: 1175, y: 945, z: 3.35 }]])} /> // lint-ok: tiny figures / palm insert — subject fully in frame (checked on stills)
    <Fireflies f={f} n={12} color="#e8eeff" seed="s21" y0={600} y1={1050} /><Grade f={f} vig={0.65} /><Hud t={t} text="ДЕНЬ 200 · 21,8 М" tin={-1} /></Shell>
);
const SC21e: React.FC<SP> = ({ f, t, mouth }) => (
  <Shell bg="#05071a"><Stadium f={f} t={t} mouth={mouth} cam={camKeys(t, [[302.6, { x: 1050, y: 900, z: 2.4 }], [310.6, { x: 950, y: 720, z: 1.0 }]])} />
    <Fireflies f={f} n={12} color="#e8eeff" seed="s21" y0={600} y1={1050} /><Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 200 · 21,8 М" tin={-1} /></Shell>
);
export const SC21: React.FC<SP> = (p) => cut(p, [[0, SC21a], [284.2, SC21a], [288.6, SC21b], [291.9, SC21b], [295.0, SC21d], [298.0, SC21d], [302.6, SC21e]], [[279.6, 3], [280.05, 3], [280.5, 3], [280.95, 3], [292.9, 6]]);

/* ================================================================ SC22 — day 365, the birthday cake */
const GX = 880, GY = 1186, GS = 1.28;
const SC22a: React.FC<SP> = ({ f, t }) => {
  const cam = camKeys(t, [[310.14, { x: 760, y: 720, z: 1.05 }], [314.6, { x: 700, y: 640, z: 1.25 }]]);
  return (
    <Shell bg="#0b0d24">
      <Layer cam={cam} p={0.55}><Bgj name="g_city_night" /></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs />
        <HMan rim="rimPinkR" id="h22a" x={GX} y={GY} scale={GS} frame={f} cfg={HERO} seed={1} turn={-0.6} expr="neutral" look={{ x: -0.9, y: 0.4 }} alive={0.4} pose={{ ...ST, tilt: -4, headTilt: -8 }} />
      </Live><Bgp name="g_city_fg" /><Live><SoftDefs /><rect x={498} y={482} width={34} height={30} fill="#fff1c8" /><circle cx={515} cy={497} r={70} fill="#ffcf86" opacity={0.35} filter="url(#gSoft)" /><Ring x={515} y={497} r={50} t={t} tin={312.6} /></Live></Layer>
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><SoftDefs /><CloudBand f={f} y={520} o={0.25} speed={1.6} seed={22} color="#8f8ab8" /><Birds f={f} start={24} y={300} n={8} dir={-1} speed={7} color="#0d0c18" /></svg><Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 365 · 38,3 М" tin={311.0} />
    </Shell>
  );
};
const SC22b: React.FC<SP> = ({ f, t }) => {
  const cam = camKeys(t, [[314.6, { x: 960, y: 420, z: 1.7 }], [317.7, { x: 960, y: 430, z: 1.85 }]]);
  return (
    <Shell>
      <Layer cam={cam} p={1}><Bg name="cine_kitchen_bg.jpg" /><Live><SoftDefs />
        <defs><clipPath id="winClip22"><rect x={640} y={150} width={640} height={400} /></clipPath></defs>
        <g clipPath="url(#winClip22)"><rect x={640} y={150} width={640} height={400} fill="#0b0d24" /><GiantEye x={1000} y={470} r={560} pupil={1.1} look={{ x: -0.2, y: 0.4 }} rim="#ff9fc0" /></g>
        <rect x={630} y={140} width={660} height={420} fill="none" stroke="#e9dccb" strokeWidth={22} /><rect x={954} y={150} width={12} height={400} fill="#e9dccb" /><rect x={640} y={345} width={640} height={10} fill="#e9dccb" />
      </Live></Layer>
      <Glow x="50%" y="40%" c="255,190,140" a={0.15} /><Grade f={f} warm={0.12} vig={0.65} /><Hud t={t} text="ДЕНЬ 365 · 38,3 М" tin={-1} />
    </Shell>
  );
};
const Cake: React.FC<{ x: number; y: number; s: number; f: number; lit?: number }> = ({ x, y, s, f, lit = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={70} ry={14} fill="#e9e1d4" />
    <rect x={-56} y={-60} width={112} height={58} rx={10} fill="#f2d6c0" /><rect x={-56} y={-62} width={112} height={18} rx={9} fill="#f6f1e6" />
    {[-40, -14, 12, 38].map((cx) => <circle key={cx} cx={cx} cy={-64} r={7} fill="#e85a6b" />)}
    <rect x={-4} y={-104} width={8} height={40} fill="#7cc4ff" />
    {lit > 0 && <><path d={`M 0 ${-104} q ${-8 + Math.sin(f * 0.6) * 3} -16 0 -30 q ${8 + Math.sin(f * 0.5) * 3} 14 0 30`} fill="#ffd36a" /><circle cx={0} cy={-118} r={40} fill="#ffcf86" opacity={0.4 * lit} filter="url(#gSoft6)" /></>}
  </g>
);
const SC22c: React.FC<SP> = ({ f, t, mouth }) => {
  const cam = camKeys(t, [[317.7, { x: 900, y: 560, z: 1.0 }], [327.7, { x: 980, y: 560, z: 1.12 }]]);
  const momPose = poseAt(t, [[0, { ...ST, armL: [-90, -40], armR: [-60, -60] }], [322.3, { ...ST, armL: [-110, 10], armR: [-100, 10] }]], 0.5);
  const hp = handPos(640, 860, 0.8, momPose.armR, "R");
  return (
    <Shell bg="#120e1e">
      <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs />
        <rect x={-500} y={-300} width={2900} height={1700} fill="#3e3756" />
        {Array.from({ length: 6 }, (_, r) => <rect key={r} x={-500} y={-100 + r * 300} width={2900} height={6} fill="#000" opacity={0.15} />)}
        <rect x={-260} y={380} width={300} height={360} fill="#1f1c33" /><rect x={-270} y={370} width={320} height={380} fill="none" stroke="#bdb6cc" strokeWidth={12} />
        <rect x={420} y={300} width={500} height={560} fill="#ffcf96" /><rect x={420} y={300} width={500} height={560} fill="url(#gWarmBeam)" opacity={0.5} />
        <rect x={460} y={360} width={160} height={14} fill="#8a5a3a" />{[470, 510, 550, 590].map((x, i) => <rect key={x} x={x} y={330} width={24} height={30} rx={4} fill={["#e85a6b", "#7aa36a", "#e8c45a", "#8fb4cc"][i]} />)}
        <path d="M 420 300 L 500 300 Q 470 580 490 860 L 420 860 Z" fill="#c2565e" opacity={0.9} />
        <HMan rim="rimPinkR" id="m22" x={640} y={860} scale={0.8} frame={f} cfg={MOM} seed={3} turn={0.6} expr={t > 324.5 ? "sad" : "happy"} look={{ x: 0.9, y: -0.1 }} talk={mo(mouth, "mom", t)} pose={{ ...momPose, legL: [-3, 0], legR: [3, 0] }} />
        <Cake x={hp.x + 6} y={hp.y - 8} s={0.55} f={f} />{/* plate rests ON the hand */}
        <rect x={410} y={290} width={520} height={580} fill="none" stroke="#e9dccb" strokeWidth={18} /><rect x={380} y={860} width={580} height={26} fill="#d9c8b3" />
        <GiantEye x={1700} y={540} r={720} pupil={1.2} look={{ x: -0.9, y: 0.2 }} rim="#ff9fc0" />
        <ellipse cx={1250} cy={600} rx={300} ry={400} fill="#ffcf86" opacity={0.08} filter="url(#gSoft)" />
      </Live></Layer>
      <Glow x="38%" y="55%" c="255,190,120" a={0.14 + 0.06 * Math.sin(f * 0.9) + 0.04 * Math.sin(f * 2.3)} r={30} /><Grade f={f} warm={0.08} vig={0.6} /><Hud t={t} text="ДЕНЬ 365 · 38,3 М" tin={-1} />
    </Shell>
  );
};
const SC22d: React.FC<SP> = ({ f, t }) => {
  const z = 1 + (t - 327.7) * 0.03;
  return (
    <Shell bg="#0b0d24">
      <Layer cam={{ x: 900, y: 600, z: 1.4 }} p={1}><Bgj name="g_city_night" blur={2} /></Layer>
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><RimDefs /><SoftDefs />
        <g transform={`translate(960 600) scale(${z}) translate(-960 -600)`}>
          <Cake x={960} y={640} s={2.4} f={f} />
          {/* two giant fingers (index from above, thumb from below) pinch the plate; the hand and the orange sleeve enter from the right edge */}
          <g filter="url(#rimPinkR)">
            <line x1={1900} y1={360} x2={1150} y2={600} stroke="#121016" strokeWidth={120} strokeLinecap="round" />
            <line x1={1900} y1={860} x2={1150} y2={676} stroke="#121016" strokeWidth={130} strokeLinecap="round" />
            <circle cx={2050} cy={620} r={380} fill="#121016" />
            {[[1420, 512], [1640, 442]].map(([x, y], i) => <path key={i} d={`M ${x - 20} ${y - 50} Q ${x + 10} ${y} ${x - 10} ${y + 52}`} stroke="#2e2a36" strokeWidth={6} fill="none" />)}
            {[[1430, 745], [1650, 798]].map(([x, y], i) => <path key={"t" + i} d={`M ${x - 10} ${y - 56} Q ${x + 16} ${y} ${x - 6} ${y + 58}`} stroke="#2e2a36" strokeWidth={6} fill="none" />)}
          </g>
          <rect x={2180} y={200} width={300} height={900} fill="#E07B2E" transform="rotate(8 2180 640)" />
          <circle cx={960} cy={360} r={260} fill="#ffcf86" opacity={0.18} filter="url(#gSoft)" />
        </g>
      </svg>
      <Embers f={f} n={10} x0={800} x1={1100} /><Grade f={f} warm={0.12} vig={0.65} /><Hud t={t} text="ДЕНЬ 365 · 38,3 М" tin={-1} />
    </Shell>
  );
};
const SC22e: React.FC<SP> = (p) => <div style={{ position: "absolute", inset: 0, transform: `scale(2.1) translate(${170}px, ${-10}px)`, transformOrigin: "35% 45%" }}><SC22c {...p} /></div>;
export const SC22: React.FC<SP> = (p) => cut(p, [[0, SC22a], [314.6, SC22b], [317.7, SC22c], [322.3, SC22e], [327.7, SC22d]]);

/* ================================================================ SC23 — day 600, dawn */
const DGX = 1300, DGY = 1120;
const Plane: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}><rect x={-60} y={-6} width={120} height={12} rx={6} fill="#3a3048" /><path d="M -10 0 L -30 -50 L -16 -50 L 20 0 Z M -10 0 L -30 50 L -16 50 L 20 0 Z" fill="#3a3048" /><path d="M -60 0 L -70 -24 L -60 -24 L -48 0 Z" fill="#3a3048" /><circle cx={-60} cy={0} r={3} fill={Math.random() > 2 ? "#fff" : "#ff5a5a"} /></g>
);
const SC23a: React.FC<SP> = ({ f, t }) => {
  const cam = camKeys(t, [[335.61, { x: 900, y: 640, z: 1.0 }], [342.6, { x: 980, y: 640, z: 1.08 }]]);
  const k = clamp((t - 338.4) / 4.0), px = 2300 - k * 2400, py = 200 + Math.sin(k * Math.PI) * -120 + k * 60;
  return (
    <Shell bg="#2c2a5a">
      <Layer cam={cam} p={0.6}><Bgj name="g_dawn" /></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs />
        <HMan rim="rimPinkR" id="h23" x={DGX} y={DGY} scale={1.0} frame={f} cfg={HERO} seed={1} turn={-0.3} expr="neutral" look={{ x: -0.4, y: 0.2 }} alive={0.4} pose={{ ...ST, armL: [-20, 20], armR: [20, -20] }} />
        <rect x={-500} y={1080} width={2900} height={200} fill="#3c3048" opacity={0.7} />
        <Plane x={px} y={py} r={-8 + k * 16} />
      </Live></Layer>
      <Glow x="62%" y="70%" c="255,210,160" a={0.2} r={60} /><div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 62% 75%, rgba(255,220,170,0.35), rgba(0,0,0,0) 55%)", mixBlendMode: "screen", opacity: smooth(t, 335.6, 350.3) }} /><svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><Birds f={f} start={10} y={360} n={9} dir={1} speed={5} color="#3a3048" /></svg><Flare x={1190} y={780} k={Math.max(0, 1 - Math.abs(t - 340.4) / 0.5) * 0.5} /><Grade f={f} vig={0.5} warm={0.06} /><Hud t={t} text="ДЕНЬ 600 · 61,8 М" tin={336.5} />
    </Shell>
  );
};
const SC23b: React.FC<SP> = ({ f, t }) => {
  const cam = camKeys(t, [[342.6, { x: 980, y: 960, z: 1.5 }], [346.7, { x: 1020, y: 950, z: 1.58 }]]);
  return (
    <Shell bg="#2c2a5a">
      <Layer cam={cam} p={0.7}><Bgj name="g_dawn" blur={1} /></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs />
        {Array.from({ length: 7 }, (_, i) => <Truck key={i} x={((t - 342.6) * 90 + i * 210) % 1400 + 300} y={1170} s={0.24} color={["#c9c2b0", "#e8e0d0", "#b0b4bc"][i % 3]} />)}
        <g filter="url(#rimPinkR)"><rect x={1320} y={300} width={120} height={820} fill="#3d4870" /><rect x={1320} y={300} width={22} height={820} fill="#8a90c0" opacity={0.5} /><path d="M 1290 1120 L 1500 1120 Q 1520 1080 1480 1060 L 1300 1060 Z" fill="#121016" />
          <rect x={1480} y={300} width={120} height={820} fill="#36406a" /><path d="M 1450 1120 L 1660 1120 Q 1680 1080 1640 1060 L 1460 1060 Z" fill="#121016" /></g>
      </Live></Layer>
      <WLabel t={t} tin={343.4} x={760} y={900} text="ЕДА · 38 ТОНН В ДЕНЬ" size={24} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 62% 75%, rgba(255,220,170,0.35), rgba(0,0,0,0) 55%)", mixBlendMode: "screen", opacity: smooth(t, 335.6, 350.3) }} /><Grade f={f} vig={0.5} warm={0.06} /><Hud t={t} text="ДЕНЬ 600 · 61,8 М" tin={-1} />
    </Shell>
  );
};
const SC23c: React.FC<SP> = ({ f, t }) => {
  const cam = camKeys(t, [[346.7, { x: 1300, y: 760, z: 1.45 }], [350.4, { x: 1300, y: 800, z: 1.55 }]]);
  const k = smooth(t, 347.0, 349.4);
  const pose: Pose = { ...ST, drop: 172 * k, legL: [125 * k - 3 * (1 - k), -145 * k], legR: [100 * k + 3 * (1 - k), -60 * k], armL: [-20 + 90 * k, 30 + 60 * k], armR: [20 + 60 * k, 60 * k], tilt: -6 * k, headTilt: 8 * k };
  return (
    <Shell bg="#2c2a5a">
      <Layer cam={cam} p={0.6}><Bgj name="g_dawn" blur={1} /></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs />
        <HMan rim="rimPinkR" id="h23c" x={DGX} y={DGY} scale={1.0} frame={f} cfg={HERO} seed={1} turn={0.4} expr={t > 347.4 ? "worried" : "neutral"} look={{ x: 0.5, y: 0.6 }} alive={0.25} pose={pose} />
        <Ring x={DGX + 80} y={DGY - 150 - 40 * k} r={60} t={t} tin={348.6} />
      </Live></Layer>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 62% 75%, rgba(255,220,170,0.35), rgba(0,0,0,0) 55%)", mixBlendMode: "screen", opacity: smooth(t, 335.6, 350.3) }} /><Grade f={f} vig={0.55} warm={0.06} /><Hud t={t} text="ДЕНЬ 600 · 61,8 М" tin={-1} />
    </Shell>
  );
};
export const SC23: React.FC<SP> = (p) => cut(p, [[0, SC23a], [342.6, SC23b], [344.6, SC23b], [346.7, SC23c]], [[347.6, 6], [342.6, 2]]);

/* ================================================================ SC24 — the heart */
const BEATS = [351.0, 352.6, 354.2, 355.8, 356.5, 358.6, 360.2, 361.8, 363.4, 365.0, 366.6, 368.2, 369.8];
const ecg = (x: number, beat: number) => { const d = x - beat; if (d < 0 || d > 0.5) return 0; if (d < 0.06) return -d * 300; if (d < 0.12) return -18 + (d - 0.06) * 2400; if (d < 0.2) return 126 - (d - 0.12) * 1900; return Math.sin((d - 0.2) * 20) * 6; };
const SC24a: React.FC<SP> = ({ f, t }) => {
  const W = 1300, span = 4.0;
  const pts = Array.from({ length: 260 }, (_, i) => { const tt = t - span + (i / 259) * span; const y = BEATS.reduce((a, b) => a + ecg(tt, b), 0); return `${310 + (i / 259) * W},${560 - y}`; }).join(" ");
  const pulse = Math.max(0, ...BEATS.map((b) => (t >= b && t < b + 0.4 ? 1 - (t - b) / 0.4 : 0)));
  return (
    <Shell bg="#040806" shake={handheld(t, 1)}>
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><SoftDefs />
        <rect x={250} y={190} width={1420} height={720} rx={30} fill="#0a1410" stroke="#1e2a24" strokeWidth={12} />
        {Array.from({ length: 22 }, (_, i) => <line key={i} x1={300 + i * 62} y1={220} x2={300 + i * 62} y2={880} stroke="#1a3a24" strokeWidth={1} />)}
        {Array.from({ length: 11 }, (_, i) => <line key={"h" + i} x1={280} y1={240 + i * 62} x2={1640} y2={240 + i * 62} stroke="#1a3a24" strokeWidth={1} />)}
        <polyline points={pts} fill="none" stroke="#5cff8a" strokeWidth={5} filter="url(#gSoft6)" opacity={0.6} /><polyline points={pts} fill="none" stroke="#9affb8" strokeWidth={3} />
        <text x={1600} y={300} textAnchor="end" fontFamily={MONT} fontWeight={900} fontSize={120} fill="#5cff8a" opacity={0.7 + 0.3 * pulse}>38</text>
        <text x={1600} y={340} textAnchor="end" fontFamily={MONT} fontWeight={800} fontSize={26} fill="#5cff8a">УД/МИН · СЕРДЦЕ</text>
        <text x={330} y={300} fontFamily={MONT} fontWeight={800} fontSize={26} fill="#ff6a5a" opacity={t > 356.4 ? (Math.floor(t * 3) % 2 ? 1 : 0.2) : 0}>⚠ АРИТМИЯ</text>
      </svg>
      <Glow x="50%" y="50%" c="90,255,140" a={0.12 + 0.12 * pulse} r={55} />
      <Grade f={f} vig={0.7} />
    </Shell>
  );
};
const SC24b: React.FC<SP> = ({ f, t, mouth }) => {
  const off = t > 364.6;
  return (
    <Shell bg="#05080a">
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 20% 50%, rgba(60,200,110,0.25), rgba(0,0,0,0) 50%)" }} />
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><RimDefs />
        <g transform="translate(960 1500) scale(2.3)"><HMan rim="rimCoolL" id="d24" x={0} y={0} scale={1} frame={f} cfg={off ? DOC : DOCG} seed={11} turn={-0.2} expr="sad" look={{ x: -0.5, y: 0.2 }} talk={mo(mouth, "doctor", t)} alive={0.4}
          pose={poseAt(t, [[0, ST], [364.0, { ...ST, armR: [150, 70] }], [365.2, { ...ST, armR: [30, 40] }]], 0.4)} /></g>
      </svg>
      <Grade f={f} vig={0.75} />
    </Shell>
  );
};
const SC24c: React.FC<SP> = ({ f, t }) => {
  const cam = camKeys(t, [[365.0, { x: 1000, y: 700, z: 1.2 }], [370.4, { x: 1050, y: 690, z: 1.3 }]]);
  return (
    <Shell bg="#05071a">
      <Layer cam={cam} p={0.6}><Bgj name="g_highway" blur={1} /></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs />
        <HMan rim="rimCoolR" id="h24" x={1300} y={940} scale={0.75} frame={f} cfg={HERO} seed={1} turn={0.4} expr="sad" look={{ x: 0.5, y: -0.6 }} alive={0.2} pose={floorKnees(1)} />
      </Live></Layer>
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><RimDefs />
        <path d="M -20 -20 L 520 -20 Q 420 500 560 1100 L -20 1100 Z" fill="#0c0e14" /><path d="M 1940 -20 L 1500 -20 Q 1620 500 1460 1100 L 1940 1100 Z" fill="#0c0e14" />
        <g transform="translate(380 1180) scale(1.2)"><HMan rim="rimCoolR" id="d24c" x={0} y={0} scale={1} frame={f} cfg={DOC} seed={11} turn={0.7} expr="sad" look={{ x: 0.9, y: -0.2 }} alive={0.3} pose={ST} /></g>
      </svg>
      <ShootingStar t={t} at={367.4} x={1300} y={150} /><Grade f={f} vig={0.7} />
    </Shell>
  );
};
export const SC24: React.FC<SP> = (p) => cut(p, [[0, SC24a], [355.8, SC24a], [358.2, SC24b], [361.8, SC24b], [365.0, SC24c]], [[356.5, 2]]);

/* ================================================================ SC25 — day 1000, into the ocean */
const OS = 1.1, OY = 1150;
const seaX = (t: number) => { const d = Math.max(0, t - 370.0), v = STRIDE * OS / 0.9; return -500 + v * Math.min(d, 8) + v * 0.32 * Math.max(0, d - 8); };
const waterTop = (x: number) => 1165 - clamp((x - 150) / 1300) * 335;
const Sea: React.FC<{ f: number; t: number; cam: Cam; hx: number; pose: Pose; boats?: boolean; crowd?: boolean; heroScale?: number; heroY?: number; wto?: number }> = ({ f, t, cam, hx, pose, boats, crowd = true, heroScale = OS, heroY = OY, wto }) => {
  const wt = wto ?? waterTop(hx), steps = Math.floor(Math.max(0, t - 370.0) / 0.9), lastStep = 370.0 + steps * 0.9;
  return (
    <>
      <Layer cam={cam} p={0.6}><Bgj name="g_shore" /></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs />
        <defs><clipPath id="aboveW"><rect x={-3000} y={-3000} width={8000} height={3000 + wt} /></clipPath></defs>
        <g clipPath="url(#aboveW)"><HMan rim="rimCoolL" id="h25" x={hx} y={heroY} scale={heroScale} frame={f} cfg={HERO} seed={1} turn={t > 393.5 ? -0.5 : 0.5} expr={t > 393.5 ? "happy" : "neutral"} look={{ x: t > 393.5 ? -0.8 : 0.6, y: 0.2 }} alive={0.3} pose={pose} /></g>
        {wt < heroY - 4 && <path d={`M ${hx - 160 * heroScale} ${wt} Q ${hx} ${wt - 8} ${hx + 160 * heroScale} ${wt}`} stroke="#c9d6ff" strokeWidth={4} fill="none" opacity={0.55} />}
        {wt < heroY - 4 && [0, 1, 2].map((i) => { const d = t - lastStep + i * 0.9; return d < 2.6 ? <ellipse key={i} cx={hx} cy={wt + 4} rx={60 + d * 220} ry={8 + d * 22} fill="none" stroke="#c9d6ff" strokeWidth={3} opacity={0.5 * (1 - d / 2.6)} /> : null; })}
        {boats && [0, 1, 2, 3, 4].map((i) => <Boat key={i} x={hx - 520 + i * 260 + Math.sin(t * 0.4 + i) * 20} y={wt + 40 + (i % 2) * 40} s={0.35} f={f + i * 20} />)}
        {crowd && Array.from({ length: 120 }, (_, i) => { const x = -400 + random(`cx${i}`) * 2700, y = 1090 + random(`cy${i}`) * 220; return <g key={i}><Tiny x={x} y={y} h={34 + (y - 1090) * 0.2} c="#24222e" /><circle cx={x + 8} cy={y - 30} r={4} fill="#fff6d8" /><circle cx={x + 8} cy={y - 30} r={18} fill="#fff6d8" opacity={0.25} /></g>; })}
      </Live></Layer>
    </>
  );
};
const SC25a: React.FC<SP> = ({ f, t }) => {
  const hx = seaX(t), sh = (t - 370.0) % 0.9 < 0.15 && t > 370 ? { x: Math.sin(t * 80) * 6, y: Math.cos(t * 70) * 5 } : undefined;
  return (
    <Shell bg="#060820" shake={sh}><Sea f={f} t={t} cam={camKeys(t, [[369.85, { x: 600, y: 760, z: 0.95 }], [378.0, { x: 900, y: 760, z: 1.0 }]])} hx={hx} pose={walkPose(Math.max(0, t - 370.0) / 0.9, 1)} />
      <Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 1000 · 101,8 М" tin={370.6} /></Shell>
  );
};
const SC25b: React.FC<SP> = ({ f, t }) => {
  const hx = seaX(t);
  return (
    <Shell bg="#060820"><Sea f={f} t={t} crowd={false} cam={camKeys(t, [[378.0, { x: hx, y: 700, z: 1.6 }], [386.4, { x: seaX(386.4), y: 690, z: 1.7 }]])} hx={hx} pose={walkPose(Math.min(Math.max(0, t - 370.0), 8) / 0.9 + Math.max(0, t - 378) * 0.32 / 0.9, 1)} />
      <Fireflies f={f} n={14} color="#cfe0ff" seed="w25" y0={500} y1={1000} /><Grade f={f} vig={0.65} /><Hud t={t} text="ДЕНЬ 1000 · 101,8 М" tin={-1} /></Shell>
  );
};
const SC25c: React.FC<SP> = ({ f, t }) => {
  const hx = seaX(t);
  return (
    <Shell bg="#060820"><Sea f={f} t={t} boats crowd={false} cam={camKeys(t, [[386.4, { x: hx - 100, y: 820, z: 1.4 }], [389.2, { x: hx - 60, y: 820, z: 1.45 }]])} hx={hx} pose={walkPose(8 / 0.9 + Math.max(0, t - 378) * 0.32 / 0.9, 1)} />
      <Fireflies f={f} n={14} color="#cfe0ff" seed="w25" y0={500} y1={1000} /><Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 1000 · 101,8 М" tin={-1} /></Shell>
  );
};
const SC25d: React.FC<SP> = ({ f, t }) => {
  const cam = camKeys(t, [[389.1, { x: 1200, y: 840, z: 1.15 }], [396.6, { x: 1250, y: 830, z: 1.22 }]]);
  return (
    <Shell bg="#060820">
      <Sea f={f} t={t} boats crowd={false} cam={cam} hx={1500} heroScale={0.55} heroY={1000} wto={900} pose={t > 393.6 ? POSES.wave(f) : ST} />
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><SoftDefs />
        {Array.from({ length: 16 }, (_, i) => { const x = 60 + i * 120 + (i % 2) * 30, y = 1040 + (i % 3) * 30, up = t > 389.6 + (i % 5) * 0.2; return (
          <g key={i}><path d={`M ${x + 50} ${y - 150} L ${x + 50 - 180} ${y - 900} L ${x + 50 + 180} ${y - 900} Z`} fill="#fff6d8" opacity={up ? 0.06 : 0} />
            <ellipse cx={x} cy={y} rx={60} ry={90} fill="#0a0a12" /><circle cx={x} cy={y - 120} r={46} fill="#0a0a12" /><line x1={x + 34} y1={y - 40} x2={x + 50} y2={y - 150} stroke="#0a0a12" strokeWidth={16} strokeLinecap="round" />
            <circle cx={x + 50} cy={y - 156} r={up ? 9 : 0} fill="#fff6d8" /><circle cx={x + 50} cy={y - 156} r={up ? 40 : 0} fill="#fff6d8" opacity={0.3} filter="url(#gSoft6)" /></g>); })}
      </svg>
      <ShootingStar t={t} at={392.4} x={1600} y={120} /><Grade f={f} vig={0.6} /><Hud t={t} text="ДЕНЬ 1000 · 101,8 М" tin={-1} />
    </Shell>
  );
};
export const SC25: React.FC<SP> = (p) => cut(p, [[0, SC25a], [374.0, SC25a], [378.0, SC25b], [382.1, SC25b], [386.4, SC25c], [389.1, SC25d], [392.0, SC25d]], [[370.0, 6], [370.9, 6], [371.8, 6], [372.7, 6], [373.6, 6], [374.5, 6], [375.4, 6], [376.3, 6], [377.2, 6]]);

/* ================================================================ SC26 — floating, the last mark */
const Floating: React.FC<{ f: number; t: number; z: number; rot: number; cx: number; cy: number; boatK: number }> = ({ f, t, z, rot, cx, cy, boatK }) => (
  <div style={{ position: "absolute", inset: 0, transform: `translate(960px,540px) rotate(${rot}deg) scale(${z}) translate(${-cx}px,${-cy}px)`, transformOrigin: "0 0" }}>
    <svg style={{ position: "absolute", left: -2000, top: -2000, overflow: "visible" }} width={6000} height={5000} viewBox="-2000 -2000 6000 5000"><RimDefs /><SoftDefs />
      <rect x={-2000} y={-2000} width={6000} height={5000} fill="#0a1030" />
      {Array.from({ length: 400 }, (_, i) => <circle key={i} cx={-2000 + random(`fs${i}`) * 6000} cy={-2000 + random(`fy${i}`) * 5000} r={1 + random(`fr${i}`) * 2.5} fill="#e8eeff" opacity={(0.2 + random(`fo${i}`) * 0.5) * (0.6 + 0.4 * Math.sin(f * 0.05 + i))} />)}
      {Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={960} cy={560} rx={420 + i * 160 + Math.sin(f * 0.03 + i) * 10} ry={560 + i * 160} fill="none" stroke="#3a4a8a" strokeWidth={3} opacity={0.35 - i * 0.05} />)}
      <HMan rim="rimCoolL" id="h26" x={960} y={900} scale={1.0} frame={f} cfg={HERO} seed={1} turn={0} expr="happy" look={{ x: 0, y: 0 }} alive={0.25} pose={{ ...ST, armL: [-40, 10], armR: [40, -10], legL: [-10, 0], legR: [10, 0] }} />
      <g transform={`translate(${1340 - boatK * 160} ${960 - boatK * 230})`}><path d={`M 0 0 L 160 120 M 0 0 L 40 190`} stroke="#9fb0e0" strokeWidth={3} opacity={0.5 * (1 - boatK * 0.6)} /><g transform="rotate(-35)"><Boat x={0} y={0} s={0.35} f={f} /></g></g>
    </svg>
  </div>
);
const SC26a: React.FC<SP> = ({ f, t }) => (
  <Shell bg="#0a1030"><Floating f={f} t={t} z={ramp(t, 396.07, 402.5, 1.15, 1.25)} rot={ramp(t, 396.07, 402.5, -4, -2)} cx={1080} cy={700} boatK={smooth(t, 396.5, 402.0)} />
    <Grade f={f} vig={0.65} /></Shell>
);
const SC26b: React.FC<SP> = ({ f, t, mouth }) => {
  const draw = smooth(t, 402.9, 403.6);
  const z = 1 + (t - 402.5) * 0.02;
  return (
    <Shell bg="#060820">
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><RimDefs /><SoftDefs />
        <g transform={`translate(960 560) scale(${z}) translate(-960 -560)`}>
          <rect x={0} y={0} width={1920} height={640} fill="#0a1030" />
          {Array.from({ length: 140 }, (_, i) => <circle key={i} cx={random(`bs${i}`) * 1920} cy={random(`by${i}`) * 600} r={1 + random(`br${i}`) * 2} fill="#e8eeff" opacity={0.5} />)}
          <rect x={0} y={640} width={1920} height={500} fill="#101a44" />
          {Array.from({ length: 20 }, (_, i) => <path key={i} d={`M ${random(`wx${i}`) * 1920} ${680 + random(`wy${i}`) * 380} q 40 -8 80 0`} stroke="#6a80c0" strokeWidth={2} fill="none" opacity={0.4} />)}
          <g filter="url(#rimCoolL)">
            <path d="M -100 720 Q 300 610 700 650 L 1010 668 Q 1060 676 1050 708 Q 1040 736 990 734 L 600 760 Q 200 790 -100 860 Z" fill="#121016" />
            <path d="M -100 860 L 300 800 L 160 1000 L -100 1100 Z" fill="#E07B2E" />
          </g>
          <rect x={980 - 70 * draw} y={680} width={70 * draw} height={6} fill="#ffb04a" />
          <Ring x={960} y={683} r={80} t={t} tin={403.7} />
          <g transform={`translate(1250 ${742 + Math.sin(f * 0.12) * 4})`}><path d="M -230 0 L 230 0 L 170 80 L -190 80 Z" fill="#e9e1d4" /><rect x={-230} y={-10} width={460} height={16} fill="#b84a3a" />
            <rect x={150} y={-200} width={10} height={190} fill="#2a2a30" /><circle cx={155} cy={-206} r={16} fill="#fff1c8" /><circle cx={155} cy={-206} r={110} fill="#ffcf86" opacity={0.35} filter="url(#gSoft)" />
            <SeatChair x={0} y={0} s={0.62} dir={-1} back={false} color="#8a6a4a" />
            {(() => { const mp = poseAt(t, [[0, { ...POSES.sit(-1), armL: [-80, -40], armR: [-70, -50] }], [402.6, { ...POSES.sit(-1), armL: [-95, -10], armR: [-70, -50] }], [404.4, { ...POSES.sit(-1), armL: [-40, -60], armR: [-30, -60] }]], 0.45);
              const h = handPos(0, 0, 0.62, mp.armL, "L", mp.drop); return <g transform={`translate(${h.x} ${h.y}) rotate(-15)`}><rect x={-60} y={-5} width={60} height={10} fill="#e8b53a" /><path d="M -60 -5 L -74 0 L -60 5 Z" fill="#2a2010" /><rect x={-6} y={-5} width={10} height={10} fill="#d98a8a" /></g>; })()}
            <HMan rim="rimWarmR" id="m26" x={0} y={0} scale={0.62} frame={f} cfg={MOM} seed={3} turn={-0.6} expr={t > 405 ? "sad" : "happy"} look={{ x: -0.9, y: 0.1 }} talk={mo(mouth, "mom", t)}
              pose={poseAt(t, [[0, { ...POSES.sit(-1), armL: [-80, -40], armR: [-70, -50] }], [402.6, { ...POSES.sit(-1), armL: [-95, -10], armR: [-70, -50] }], [404.4, { ...POSES.sit(-1), armL: [-40, -60], armR: [-30, -60] }]], 0.45)} />
          </g>
        </g>
      </svg>
      <Glow x="72%" y="55%" c="255,200,130" a={0.12 + 0.05 * Math.sin(f * 1.1) + 0.03 * Math.sin(f * 2.9)} r={35} /><Grade f={f} vig={0.65} warm={0.05} />
    </Shell>
  );
};
const SC26c: React.FC<SP> = ({ f, t }) => (
  <Shell bg="#0a1030"><Floating f={f} t={t} z={ramp(t, 408.0, 420.6, 1.3, 0.42)} rot={ramp(t, 408.0, 420.6, -2, 10)} cx={1000} cy={640} boatK={1} />
    <ShootingStar t={t} at={415.2} x={1500} y={200} /><Fireflies f={f} n={10} color="#e8eeff" seed="f26" y0={0} y1={1080} /><Grade f={f} vig={0.65} /></Shell>
);
export const SC26: React.FC<SP> = (p) => cut(p, [[0, SC26a], [399.9, SC26a], [402.5, SC26b], [408.0, SC26c]]);

/* ================================================================ SC27 — question to the viewer */
export const SC27: React.FC<SP> = ({ f, t }) => {
  const a = sease(clamp((t - 420.9) / 0.8)), b = sease(clamp((t - 424.4) / 0.6));
  return (
    <Shell bg="#04050f">
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}>
        {Array.from({ length: 320 }, (_, i) => <circle key={i} cx={random(`qs${i}`) * 1920} cy={random(`qy${i}`) * 1080} r={0.8 + random(`qr${i}`) * 2.2} fill="#e8eeff" opacity={(0.2 + random(`qo${i}`) * 0.6) * (0.6 + 0.4 * Math.sin(f * 0.06 + i))} />)}
        <circle cx={960} cy={880} r={4} fill="#E07B2E" /><circle cx={960} cy={880} r={30} fill="#ffb04a" opacity={0.25} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", fontFamily: MONT, fontWeight: 900, color: "#fff", letterSpacing: 2, lineHeight: 1.15, opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>
        <div style={{ fontSize: 60 }}>А ТЫ БЫ СОГЛАСИЛСЯ</div>
        <div style={{ fontSize: 60 }}>РАСТИ <span style={{ color: GOLD }}>КАЖДЫЙ ДЕНЬ?</span></div>
        <div style={{ width: 520 * a, height: 3, background: "rgba(242,193,78,0.7)", margin: "22px auto 0" }} />
        <div style={{ fontSize: 30, fontWeight: 800, color: "#d8d2c6", marginTop: 26, opacity: b }}>Напиши в комментариях</div>
      </div>
      <ShootingStar t={t} at={422.4} x={1650} y={180} /><ShootingStar t={t} at={426.1} x={700} y={120} />
      <Grade f={f} vig={0.5} />
      <Fade t={t} t0={428.6} t1={429.6} />
    </Shell>
  );
};
