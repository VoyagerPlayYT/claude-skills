/* grow-10cm · HOOK v2 (0–13.62 s): hand-animated feel — characters on twos with line boil, motivated light and shadow,
   camera with intent (rack focus, whip-pan, dutch angle), living world (steam, clouds, birds, windows, breath on glass). */
import React from "react";
import { SeatChair } from "../../cine/handmade";
import { AbsoluteFill, random } from "remotion";
import { Cam, Layer, Live } from "../../v2/core";
import { POSES, poseAt, Pose } from "../../char/Stickman";
import { Car } from "../../v2/bake/kit";
import { Birds } from "../../fx/Fx";
import { clamp, vnoise } from "../../lib/anim";
import { camKeys, sease, smooth, ramp, easeOutBack } from "../../v3/kit";
import { MONT, GOLD, RimDefs, CineMan, Grade, Bg, KitchenDefs } from "../../cine/CineTest";
import { SP, HERO, GIRL, ST, Shell, Bgj, Bgp, SoftDefs } from "./kit";
import { handPos } from "./scenes1";
import { two, BoilDefs, camShake, Flare, Bokeh, CloudBand, EyeV2, Steam } from "../../cine/handmade";

/* ================================================================ H1 0–1.4: the kitchen, moonlight gets blocked */
const headX = (t: number) => { const k = clamp((t - 0.35) / 0.6); return 1950 - 950 * (k < 1 ? 1 - Math.pow(1 - k, 3) : 1) - Math.sin(clamp((t - 0.95) / 0.3) * Math.PI) * 18; };
const girlPose = (t: number): Pose => poseAt(t, [
  [0, { ...POSES.sit(-1), armL: [-80, -40], armR: [-70, -50] }],
  [0.12, { ...POSES.sit(-1), armL: [-80, -40], armR: [-150, -100] }],
  [0.62, { ...POSES.sit(-1), armL: [-60, -60], armR: [-150, -100], drop: 108, headTilt: -6 }],
  [0.74, { ...POSES.sit(-1), armL: [-40, -100], armR: [-40, -20], tilt: 6 }],
  [1.05, { ...POSES.sit(-1), armL: [-30, -120], armR: [-25, -110], tilt: 9, headTilt: 8 }],
], 0.22);
const girlTurn = (t: number) => t < 0.86 ? -0.25 : t < 0.94 ? -0.12 : ramp(t, 0.94, 1.18, -0.12, -0.95);
const Steam: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g opacity={0.35}>{[0, 1, 2].map((i) => { const p = (t * 0.45 + i / 3) % 1; return <path key={i} d={`M ${x + i * 8} ${y - p * 120} q ${12 + Math.sin(t * 3 + i) * 10} -22 0 -44 q -12 -22 0 -44`} stroke="#e9eef8" strokeWidth={5} fill="none" opacity={1 - p} strokeLinecap="round" />; })}</g>
);
const Kitchen1: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const { f2, t2 } = two(f, t);
  const occl = smooth(t, 0.45, 0.98);
  const cam: Cam = camKeys(t, [[0, { x: 1180, y: 600, z: 1.2 }], [0.6, { x: 1160, y: 580, z: 1.26 }], [1.4, { x: 1080, y: 520, z: 1.4 }]]);
  const sh = camShake(t, [[0.62, 9]]);
  const swing = Math.sin(t * 2.2) * 1.0 + (t > 0.62 ? 9 * Math.exp(-(t - 0.62) * 1.6) * Math.sin((t - 0.62) * 6) : 0);
  const GYY = 985, GSS = 0.82;
  const gp = girlPose(t2), hp = handPos(1450, GYY, GSS, gp.armR, "R", 100);
  const spoonFall = t > 0.76;
  const sk = clamp((t - 0.76) / 0.22), bounce = t > 0.98 ? Math.abs(Math.sin((t - 0.98) * 14)) * Math.exp(-(t - 0.98) * 7) * 24 : 0;
  const spoon = spoonFall ? { x: hp.x + (1290 - hp.x) * sk, y: hp.y + (790 - hp.y) * sk * sk - bounce, r: sk * 200 } : { x: hp.x, y: hp.y, r: -30 };
  const jump = t > 0.62 && t < 0.8 ? Math.sin(((t - 0.62) / 0.18) * Math.PI) * 7 : 0;
  return (
    <Shell bg="#05060f" shake={sh}>
      <Layer cam={cam} p={1}>
        <Bg name="cine_kitchen_bg.jpg" />
        <Live><RimDefs /><KitchenDefs /><SoftDefs /><BoilDefs f={f} />
          {/* night outside + the head sliding into the window */}
          <defs><clipPath id="win1"><rect x={640} y={150} width={640} height={400} /></clipPath>
            <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b0e2a" /><stop offset="1" stopColor="#2a2550" /></linearGradient></defs>
          <g clipPath="url(#win1)">
            <rect x={640} y={150} width={640} height={400} fill="url(#nightSky)" />
            {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={650 + random(`ws${i}`) * 620} cy={160 + random(`wy${i}`) * 220} r={1.5} fill="#fff" opacity={0.4 + 0.4 * Math.sin(f * 0.2 + i)} />)}
            {Array.from({ length: 10 }, (_, i) => { const h = 80 + random(`wb${i}`) * 140; return <g key={i}><rect x={640 + i * 66} y={550 - h} width={58} height={h} fill="#1c1838" />{Array.from({ length: 6 }, (_, k) => <rect key={k} x={648 + i * 66 + (k % 2) * 24} y={560 - h + Math.floor(k / 2) * 30} width={10} height={12} fill={random(`wl${i}${k}`) < 0.45 ? "#ffcf7a" : "#14122a"} />)}</g>; })}
            <circle cx={headX(t)} cy={470} r={560} fill="#121016" />
            <circle cx={headX(t)} cy={470} r={560} fill="none" stroke="#9fc4ff" strokeWidth={8} opacity={0.5} />
            {[-157, 157].map((dx) => <path key={dx} d={`M ${headX(t) + dx - 80} 440 Q ${headX(t) + dx} 490 ${headX(t) + dx + 80} 440`} stroke="#e9e4da" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.85} />)}
            <ellipse cx={headX(t) - 300} cy={330} rx={160} ry={90} fill="#9fc4ff" opacity={0.08} />
          </g>
          <rect x={630} y={140} width={660} height={420} fill="none" stroke="#e9dccb" strokeWidth={22} /><rect x={954} y={150} width={12} height={400} fill="#e9dccb" /><rect x={640} y={345} width={640} height={10} fill="#e9dccb" />
          {/* moonlight through the panes, blocked as the head arrives */}
          <g transform="matrix(1,0,0.9,0.35,125,790)" opacity={(1 - occl) * 0.28} style={{ mixBlendMode: "screen" }}>
            {[[640, 150, 314, 195], [966, 150, 314, 195], [640, 355, 314, 195], [966, 355, 314, 195]].map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} fill="#bcd6ff" />)}
          </g>
          <path d="M 640 555 L 1280 555 L 1640 980 L 900 980 Z" fill="#bcd6ff" opacity={(1 - occl) * 0.07} filter="url(#gSoft)" />
          {/* girl's soft shadow on the wall (from the lamp) */}
          <g transform="translate(1660 960) skewX(-28) scale(1.05 0.95) translate(-1450 -985)" filter="url(#toShadow)"><CineMan rim="rimWarmL" id="gsh" x={1450} y={GYY} scale={GSS} frame={f2} cfg={GIRL} seed={5} turn={girlTurn(t2)} pose={gp} alive={0.2} /></g>
          <SeatChair x={1450} y={GYY} s={GSS} dir={-1} kind="stool" color="#4a3428" />
          <g><CineMan rim={occl > 0.5 ? "rimWarmR" : "rimCoolL"} id="girl" x={1450} y={GYY} scale={GSS} frame={f2} cfg={GIRL} seed={5} turn={girlTurn(t2)}
            expr={t2 > 1.08 ? "shock" : t2 > 0.66 ? "worried" : "neutral"} look={t2 > 1.0 ? { x: -0.95, y: -0.7 } : { x: -0.2, y: 0.6 }} alive={0.2} pose={gp} /></g>
          {/* pendant lamp swings after the thud */}
          <g transform={`rotate(${swing} 1330 -300)`}>
            <line x1={1330} y1={-300} x2={1330} y2={290} stroke="#1a1414" strokeWidth={5} />
            <path d="M 810 1000 L 1260 340 L 1400 340 L 1850 1000 Z" fill="url(#cone)" opacity={0.42} />
            <path d="M 1250 330 Q 1330 240 1410 330 Z" fill="#2b2420" /><ellipse cx={1330} cy={332} rx={80} ry={12} fill="#ffe6b0" />
            <circle cx={1330} cy={344} r={95} fill="#ffd08a" opacity={0.38} filter="url(#gSoft)" />
          </g>
        </Live>
        <Bg name="cine_kitchen_table.png" />
        <Live><SoftDefs /><BoilDefs f={f} />
          <g transform={`translate(0 ${-jump})`}>
            <ellipse cx={1300} cy={800} rx={70} ry={14} fill="#d9e4ef" /><path d="M 1232 790 Q 1300 850 1368 790 Z" fill="#c9d6e4" /><ellipse cx={1300} cy={792} rx={64} ry={10} fill="#f2d48a" />
            {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={1250 + i * 14} cy={792 - (t > 0.62 && t < 1.0 ? Math.sin(((t - 0.62) / 0.38) * Math.PI) * (10 + (i % 3) * 12) : 0)} r={5} fill="#e8b44a" />)}
            <rect x={1150} y={760} width={50} height={38} rx={8} fill="#efe6d8" /><path d="M 1198 770 q 22 4 0 20" stroke="#efe6d8" strokeWidth={7} fill="none" />
          </g>
          <Steam x={1175} y={755} t={t} />
          <g transform={`translate(${spoon.x} ${spoon.y}) rotate(${spoon.r})`}><rect x={-3} y={-34} width={6} height={50} rx={3} fill="#cfd4dc" /><ellipse cx={0} cy={-38} rx={10} ry={14} fill="#cfd4dc" /></g>
        </Live>
      </Layer>
      <div style={{ position: "absolute", inset: 0, background: "rgba(8,10,40,0.30)" }} />
      <Grade f={f} warm={0.12} vig={0.62} />
    </Shell>
  );
};

/* ================================================================ H2 1.4–2.9: the eye opens behind the glass */
const H2: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const lt = t - 1.4;
  const lidOpen = t < 1.5 ? 1 : t < 1.8 ? 1 - sease((t - 1.5) / 0.3) * 1.08 : -0.08 + 0.08 * sease((t - 1.8) / 0.15);
  const pupil = t < 1.95 ? 1.35 : ramp(t, 1.95, 2.2, 1.35, 0.72);
  const look = t < 2.25 ? { x: vnoise(t * 3) * 0.08, y: 0 } : { x: 0.75, y: 0.6 };
  const focus = smooth(t, 1.45, 1.75);
  const cam: Cam = { x: 960 + lt * 10, y: 380 + lt * 6, z: 2.25 + lt * 0.22 };
  const fog = smooth(t, 2.32, 2.6) * (1 - 0.3 * smooth(t, 2.6, 2.9));
  return (
    <Shell bg="#05060f" shake={camShake(t, [])}>
      <Layer cam={cam} p={1} blur={(1 - focus) * 7}><Live><SoftDefs />
        <rect x={640} y={150} width={640} height={400} fill="#0b0e2a" />
        <EyeV2 x={1000} y={470} r={560} lid={lidOpen} pupil={pupil} look={look} />
        <ellipse cx={980} cy={470} rx={430} ry={260} fill="#ffcf86" opacity={0.1} />
      </Live></Layer>
      <Layer cam={cam} p={1.12} blur={focus * 6}><Live><SoftDefs />
        <path d="M 700 160 L 760 160 L 660 540 L 640 540 Z" fill="#fff" opacity={0.07} />
        <ellipse cx={1010} cy={540} rx={260 * (0.6 + 0.4 * fog)} ry={90} fill="#e8eef8" opacity={0.28 * fog} filter="url(#gSoft)" />
        <rect x={630} y={140} width={660} height={420} fill="none" stroke="#e9dccb" strokeWidth={22} /><rect x={954} y={150} width={12} height={400} fill="#e9dccb" /><rect x={640} y={345} width={640} height={10} fill="#e9dccb" />
        <rect x={600} y={555} width={720} height={26} rx={6} fill="#d9c8b3" />
      </Live></Layer>
      <svg style={{ position: "absolute", inset: 0, filter: "blur(14px)" }} width={1920} height={1080}><circle cx={1700} cy={1130} r={300} fill="#08070c" /><ellipse cx={1430} cy={1080} rx={60} ry={130} fill="#08070c" transform="rotate(18 1430 1080)" /></svg>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 70% 85%, rgba(255,200,120,0.18), rgba(0,0,0,0) 45%)", mixBlendMode: "screen" }} />
      <Grade f={f} vig={0.78} />
    </Shell>
  );
};

/* ================================================================ H3 2.9–4.36: whip-pan down the facade to the street */
const FLOOR = 220, STREET = 2900;
const camYAt = (t: number) => t < 2.9 ? 300 : t < 3.55 ? 300 + (2760 - 300) * sease((t - 2.9) / 0.65) : 2760 + 40 * Math.sin(clamp((t - 3.55) / 0.35) * Math.PI) * Math.exp(-(t - 3.55) * 3) + (t - 3.55) * 30;
const H3: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const { f2, t2 } = two(f, t);
  const y = camYAt(t), v = Math.abs(camYAt(t + 0.02) - camYAt(t - 0.02)) / 0.04, vb = Math.min(46, v / 110);
  const alarm = t > 3.62 && Math.floor(t * 4) % 2 === 0;
  const cat = clamp((t - 3.62) / 0.6);
  const sh = camShake(t, [[3.55, 12]]);
  return (
    <Shell bg="#0a0b1e" shake={sh}>
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><RimDefs /><SoftDefs /><BoilDefs f={f} amt={3} />
        <defs><filter id="vblur" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation={`0 ${vb}`} /></filter>
          <linearGradient id="fac" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3a3354" /><stop offset="1" stopColor="#2c2744" /></linearGradient></defs>
        <g transform={`translate(0 ${540 - y})`} filter={vb > 1 ? "url(#vblur)" : undefined}>
          <rect x={-100} y={-400} width={2200} height={STREET + 400} fill="#151430" />
          <rect x={420} y={STREET - 12 * FLOOR - 20} width={1600} height={12 * FLOOR + 20} fill="url(#fac)" />
          {Array.from({ length: 12 * 6 }, (_, k) => {
            const c = k % 6, r = Math.floor(k / 6), wx = 500 + c * 240, wy = STREET - (r + 1) * FLOOR + 40;
            const on = random(`fw${k}`) < 0.35 || (random(`fz${k}`) < 0.3 && t > 3.0 + random(`ft${k}`) * 0.8);
            return <g key={k}><rect x={wx} y={wy} width={150} height={140} fill={on ? "#ffcf86" : "#1a1730"} /><rect x={wx} y={wy} width={150} height={140} fill="none" stroke="#bdb6cc" strokeWidth={6} /><rect x={wx + 72} y={wy} width={6} height={140} fill="#bdb6cc" />
              {on && random(`fp${k}`) < 0.5 && <g><circle cx={wx + 40} cy={wy + 70} r={18} fill="#141218" /><rect x={wx + 24} y={wy + 88} width={32} height={52} fill="#141218" /></g>}
              <rect x={wx - 10} y={wy + 140} width={170} height={10} fill="#5a5470" /></g>;
          })}
          {/* the giant beside the building: head, hoodie, arm, jeans, shoe */}
          <g>
            <circle cx={60} cy={300} r={360} fill="#121016" /><circle cx={60} cy={300} r={360} fill="none" stroke="#ffb36b" strokeWidth={6} opacity={0.5} />
            <path d={`M -200 640 L 330 640 Q 380 640 380 700 L 380 1900 L -200 1900 Z`} fill="#E07B2E" /><rect x={260} y={640} width={120} height={1260} fill="#000" opacity={0.18} />
            <path d="M 340 700 L 420 700 L 410 1500 L 350 1500 Z" fill="#c4661f" /><ellipse cx={385} cy={1560} rx={56} ry={74} fill="#121016" />
            <rect x={-140} y={1900} width={440} height={880} fill="#3a4568" /><rect x={120} y={1900} width={4} height={880} fill="#e8c45a" opacity={0.35} /><rect x={300} y={1900} width={8} height={880} fill="#ffb36b" opacity={0.6} /><rect x={220} y={1900} width={80} height={880} fill="#000" opacity={0.2} />
            <path d={`M -260 ${STREET - 220} L 320 ${STREET - 220} Q 620 ${STREET - 200} 640 ${STREET - 40} L 640 ${STREET} L -260 ${STREET} Z`} fill="#121016" />
            <path d={`M 320 ${STREET - 220} Q 620 ${STREET - 200} 640 ${STREET - 40}`} stroke="#ffb36b" strokeWidth={8} fill="none" opacity={0.8} /><rect x={-260} y={STREET - 34} width={900} height={34} fill="#e9e4da" opacity={0.85} /><path d={`M 420 ${STREET - 150} Q 560 ${STREET - 140} 600 ${STREET - 60}`} stroke="#e9e4da" strokeWidth={10} fill="none" opacity={0.5} />{[0, 1, 2, 3].map((i) => <line key={i} x1={150 + i * 50} y1={STREET - 215 + i * 4} x2={190 + i * 50} y2={STREET - 170 + i * 4} stroke="#e9e4da" strokeWidth={8} strokeLinecap="round" opacity={0.8} />)}
          </g>
          {/* street */}
          <rect x={-100} y={STREET} width={2200} height={100} fill="#3c3552" /><rect x={-100} y={STREET + 100} width={2200} height={600} fill="#1a1828" />
          {Array.from({ length: 10 }, (_, i) => <rect key={i} x={i * 240} y={STREET + 300} width={120} height={8} fill="#d9cfb5" opacity={0.4} />)}
          <g><rect x={1494} y={STREET - 520} width={12} height={520} fill="#141218" /><path d={`M 1500 ${STREET - 510} Q 1510 ${STREET - 540} 1560 ${STREET - 536}`} stroke="#141218" strokeWidth={10} fill="none" />
            <path d={`M 1300 ${STREET + 100} L 1540 ${STREET - 500} L 1600 ${STREET - 500} L 1820 ${STREET + 100} Z`} fill="url(#gWarmBeam)" opacity={0.5} /><circle cx={1565} cy={STREET - 495} r={60} fill="#ffcf86" opacity={0.45} filter="url(#gSoft)" /></g>
          <ellipse cx={1150} cy={STREET + 200} rx={260} ry={26} fill="#ffcf86" opacity={0.18} />
          <g transform={`translate(0 ${t > 3.55 && t < 3.75 ? -Math.sin(((t - 3.55) / 0.2) * Math.PI) * 10 : 0})`}><Car x={1000} y={STREET + 160} s={1.15} color="#5a6a8a" /></g>
          {alarm && <><circle cx={1215} cy={STREET + 90} r={14} fill="#ffb03a" /><circle cx={790} cy={STREET + 90} r={14} fill="#ffb03a" /><circle cx={1000} cy={STREET + 80} r={260} fill="#ffb03a" opacity={0.12} filter="url(#gSoft)" /></>}
          {t > 3.6 && <g opacity={smooth(t, 3.6, 3.9)} transform={`translate(${620 + cat * 900} ${STREET + 240 - Math.abs(Math.sin(cat * 18)) * 20})`}><ellipse cx={0} cy={0} rx={34} ry={16} fill="#121016" /><circle cx={30} cy={-14} r={13} fill="#121016" /><path d="M 24 -24 l 4 -12 l 6 10 M 34 -24 l 6 -10 l 2 12" fill="#121016" /><path d="M -32 -4 q -30 -20 -20 -40" stroke="#121016" strokeWidth={6} fill="none" /></g>}
          {t > 3.55 && Array.from({ length: 12 }, (_, i) => { const d = t - 3.55; return <circle key={i} cx={640 + (random(`dz${i}`) - 0.2) * 300 * (0.4 + d)} cy={STREET - random(`dy${i}`) * 90 * d} r={20 + d * 40} fill="#4a4460" opacity={Math.max(0, 0.45 - d * 0.5)} filter="url(#gSoft)" />; })}
        </g>
      </svg>
      <Grade f={f} vig={0.62} />
    </Shell>
  );
};

/* ================================================================ H4 4.36–5.6: between his feet, looking up */
const H4: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const lt = t - 4.36, r = -6 + lt * 3.2, z = 1.05 + lt * 0.06;
  const beam = { x: 960 + Math.sin(lt * 1.6) * 40, y: 235 };
  return (
    <Shell bg="#07081a" shake={camShake(t, [])}>
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><SoftDefs /><BoilDefs f={f} amt={3} />
        <defs><linearGradient id="h4sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#090b24" /><stop offset="1" stopColor="#2a2350" /></linearGradient>
          <linearGradient id="leg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#1a1d2c" /><stop offset="1" stopColor="#2a3048" /></linearGradient></defs>
        <g transform={`translate(960 540) rotate(${r}) scale(${z}) translate(-960 -540)`}>
          <rect x={-300} y={-300} width={2520} height={1680} fill="url(#h4sky)" />
          {Array.from({ length: 120 }, (_, i) => <circle key={i} cx={-200 + random(`h4s${i}`) * 2300} cy={-200 + random(`h4y${i}`) * 900} r={1 + random(`h4r${i}`) * 2} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(f * 0.07 + i))} />)}
          <circle cx={1420} cy={120} r={70} fill="#fff4dc" /><circle cx={1420} cy={120} r={220} fill="#c9b6ff" opacity={0.18} filter="url(#gSoft)" />
          {/* converging blocks */}
          {[[-300, 0, 300, 1], [1620, 1920, 2220, -1]].map(([a, b, c, s], i) => (
            <g key={i}><path d={`M ${a} 1300 L ${c} 1300 L ${b + s * 120} -200 L ${a + s * 250} -200 Z`} fill={i ? "#2c2744" : "#342e4e"} />
              {Array.from({ length: 30 }, (_, k) => { const row = Math.floor(k / 3), col = k % 3, yy = 1200 - row * 140, sx = 1 - row * 0.07; const cx = (a + c) / 2 + s * row * 30 + (col - 1) * 120 * sx; return <rect key={k} x={cx - 30 * sx} y={yy} width={60 * sx} height={80 * sx} fill={random(`h4w${i}${k}`) < 0.4 ? "#ffcf86" : "#1a1730"} />; })}</g>
          ))}
          {/* the giant towering above: legs from the bottom corners, hoodie, head */}
          <g>
            <path d="M 360 1300 L 840 1300 L 950 560 L 880 560 Z" fill="#3a4568" /><path d="M 1080 1300 L 1560 1300 L 1040 560 L 970 560 Z" fill="#33405f" />
            <path d="M 360 1300 L 880 560" stroke="#9fc4ff" strokeWidth={6} opacity={0.7} /><path d="M 1560 1300 L 1040 560" stroke="#ffb36b" strokeWidth={6} opacity={0.7} />
            <path d="M 860 575 L 1060 575 L 1030 300 L 890 300 Z" fill="#E07B2E" /><path d="M 1030 300 L 1060 575 L 1025 575 Z" fill="#000" opacity={0.25} /><path d="M 890 300 L 860 575" stroke="#9fc4ff" strokeWidth={4} opacity={0.7} />
            <path d="M 870 330 L 820 520 L 845 525 L 893 340 Z" fill="#c4661f" /><path d="M 1048 330 L 1100 520 L 1075 525 L 1027 340 Z" fill="#c4661f" />
            <circle cx={960} cy={235} r={72} fill="#121016" /><circle cx={960} cy={235} r={72} fill="none" stroke="#9fc4ff" strokeWidth={4} opacity={0.9} />
            <ellipse cx={938} cy={250} rx={11} ry={13} fill="#F4EFE6" /><ellipse cx={982} cy={250} rx={11} ry={13} fill="#F4EFE6" /><circle cx={938} cy={255} r={6} fill="#141218" /><circle cx={982} cy={255} r={6} fill="#141218" />
            <path d="M 240 1300 Q 280 1150 520 1140 L 780 1140 Q 880 1150 880 1300 Z" fill="#0d0c12" /><path d="M 1040 1300 Q 1040 1150 1140 1140 L 1400 1140 Q 1640 1150 1680 1300 Z" fill="#0d0c12" />
          </g>
          <path d={`M 140 60 L ${beam.x - 70} ${beam.y} L ${beam.x + 70} ${beam.y} Z`} fill="url(#gBeam)" opacity={0.5} /><circle cx={beam.x} cy={beam.y} r={90} fill="#eef4ff" opacity={0.25} filter="url(#gSoft)" />
          <g transform="translate(140 60) scale(0.5)"><ellipse rx={70} ry={34} fill="#14141c" /><rect x={-150 + Math.sin(f * 2.1) * 30} y={-52} width={300} height={6} fill="#2a2a34" /></g>
          <CloudBand f={f} y={640} o={0.32} speed={2.4} seed={4} />
          <Birds f={f} start={0} y={360} n={7} dir={-1} speed={9} scale={1.1} color="#0d0c18" />
        </g>
      </svg>
      <Grade f={f} vig={0.6} />
    </Shell>
  );
};

/* ================================================================ H5–H7: helicopter pass, the face, the reveal */
const GX = 880, GY = 1186, GS = 1.28;
const GiantWide: React.FC<{ f: number; t: number; cam: Cam; look: { x: number; y: number }; expr?: any; turn?: number; clouds?: boolean; bgBlur?: 0 | 1 | 2; rim?: string }> = ({ f, t, cam, look, expr = "neutral", turn = 0.3, clouds, bgBlur = 0, rim = "rimCoolL" }) => {
  const { f2, t2 } = two(f, t);
  const breathe = Math.sin(t * 1.6) * 0.012;
  return (
    <>
      <Layer cam={cam} p={0.5}><Bgj name="g_city_night" blur={bgBlur} /></Layer>
      <Layer cam={cam} p={0.75}><Live><SoftDefs />{clouds && <CloudBand f={f} y={330} o={0.22} speed={1.2} seed={7} color="#8f8ab8" />}</Live></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs /><BoilDefs f={f} />
        <g transform={`translate(${GX} ${GY}) scale(1 ${1 + breathe}) translate(${-GX} ${-GY})`}>
          <CineMan rim={rim} id="hk" x={GX} y={GY} scale={GS} frame={f2} cfg={HERO} seed={1} turn={turn} expr={expr} look={look} alive={0.6} pose={{ ...ST, armL: [-10, 6], armR: [12, -8] }} />
        </g>
      </Live><Bgp name="g_city_fg" /></Layer>
      <Layer cam={cam} p={1.15}><Live><SoftDefs />{clouds && <CloudBand f={f} y={640} o={0.3} speed={2.2} seed={9} color="#a8b0d8" />}</Live></Layer>
    </>
  );
};
const H5: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const lt = t - 5.6;
  const cam: Cam = { x: 920 - lt * 30, y: 640, z: 1.75 + lt * 0.08 };
  const hx = 2300 - lt * 2600, beamX = 760 + lt * 520;
  const flare = Math.max(0, 1 - Math.abs(t - 6.15) / 0.18);
  return (
    <Shell bg="#0b0d24" shake={camShake(t, [])}>
      <GiantWide f={f} t={t} cam={cam} look={{ x: ramp(t, 5.7, 6.2, 0.4, -0.5), y: -0.4 }} turn={ramp(t, 5.7, 6.2, 0.5, -0.3)} />
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><SoftDefs />
        <path d={`M ${hx} 760 L ${beamX - 140} 1080 L ${beamX + 140} 1080 Z`} fill="url(#gBeam)" opacity={0.5} />
        <defs><filter id="hblur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4 0.5" /></filter></defs>
        <g filter="url(#hblur)" transform={`translate(${hx} 780) scale(2.2)`}>
          <ellipse rx={70} ry={34} fill="#07070b" /><rect x={50} y={-10} width={130} height={14} rx={6} fill="#07070b" /><rect x={-170} y={-54} width={340} height={8} fill="#1a1a22" opacity={0.6} /><rect x={-50} y={30} width={100} height={6} fill="#07070b" /><circle cx={-60} cy={20} r={6} fill="#ff3a3a" /><path d="M -40 -6 Q -30 -26 0 -26 L 10 -6 Z" fill="#7ab0d0" opacity={0.7} /><circle cx={-68} cy={6} r={8} fill="#f4f8ff" /><circle cx={-68} cy={6} r={30} fill="#eef4ff" opacity={0.4} /><ellipse cx={0} cy={-50} rx={180} ry={10} fill="#3a3a48" opacity={0.35} />
        </g>
      </svg>
      <Flare x={beamX} y={760} k={flare} />
      <Grade f={f} vig={0.6} />
    </Shell>
  );
};
const H6: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const lt = t - 6.7;
  const out = smooth(t, 9.38, 9.6);
  const cam: Cam = { x: GX + vnoise(t) * 6, y: 548, z: 3.0 + lt * 0.2 - out * 1.6 }; // lint-ok: hook close-up of the face, face fully in frame
  const look = t < 7.78 ? { x: -0.55 + vnoise(t * 2) * 0.05, y: -0.55 } : t < 7.84 ? { x: -0.2, y: -0.2 } : { x: 0.02 + vnoise(t * 3) * 0.04, y: 0.05 };
  const blink = t > 8.55 && t < 8.68;
  return (
    <Shell bg="#0b0d24">
      <div style={{ position: "absolute", inset: 0, filter: out > 0.05 ? `blur(${out * 8}px)` : undefined }}>
        <GiantWide f={f} t={t} cam={cam} look={look} expr={blink ? "sleep" : t > 8.9 ? "sad" : "neutral"} turn={t < 7.8 ? -0.3 : 0} bgBlur={2} rim="rimPinkR" />
        <Bokeh f={f} />{/* lint-ok: small lights deep behind the blurred city, never over the face */}
        <svg style={{ position: "absolute", inset: 0, filter: "blur(18px)" }} width={1920} height={1080}>
          {Array.from({ length: 5 }, (_, i) => { const x = 2200 - ((t - 6.7) * (420 + i * 90) + i * 500) % 2800; return <ellipse key={i} cx={x} cy={300 + i * 160} rx={360} ry={70} fill="#c8d0f0" opacity={0.16} />; })}
        </svg>
      </div>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 25% 30%, rgba(160,200,255,0.18), rgba(0,0,0,0) 45%)", mixBlendMode: "screen" }} />
      <Grade f={f} vig={0.7} />
    </Shell>
  );
};
const H7: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const cam = camKeys(t, [[9.6, { x: 900, y: 640, z: 1.45 }], [11.62, { x: 940, y: 740, z: 1.0 }]]);
  return (
    <Shell bg="#0b0d24" shake={camShake(t, [[9.6, 5]])}>
      <GiantWide f={f} t={t} cam={cam} look={{ x: 0, y: 0.15 }} expr="neutral" turn={0.05} clouds />
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><Birds f={f - 0} start={Math.round((9.9 - 9.6) * 24)} y={300} n={9} dir={1} speed={7} scale={1} color="#0d0c18" /></svg>
      <Grade f={f} vig={0.6} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: smooth(t, 11.15, 11.6) }} />
    </Shell>
  );
};

/* ---------------------------------------------------------------- the hook as one continuous piece (SC01–SC03 cover 0–11.62) */
export const HookAll: React.FC<SP> = ({ f, t }) => {
  const gf = Math.round(t * 24);
  const S = t < 1.4 ? <Kitchen1 f={gf} t={t} /> : t < 2.9 ? <H2 f={gf} t={t} /> : t < 4.36 ? <H3 f={gf} t={t} /> : t < 5.6 ? <H4 f={gf} t={t} /> : t < 6.7 ? <H5 f={gf} t={t} /> : t < 9.6 ? <H6 f={gf} t={t} /> : <H7 f={gf} t={t} />;
  return S;
};
export const SC01 = HookAll, SC02 = HookAll, SC03 = HookAll;

/* ================================================================ SC04 — title with a slam, a light sweep and embers */
export const SC04: React.FC<SP> = ({ f, t }) => {
  const k = clamp((t - 11.72) / 0.28), pop = 0.78 + 0.22 * easeOutBack(k, 2.4);
  const out = smooth(t, 13.15, 13.62), line = sease(clamp((t - 12.0) / 0.5));
  const sh = camShake(t, [[11.72, 14]]);
  const sweep = clamp((t - 12.05) / 0.8) * 160 - 30;
  const txt = (gold: boolean) => (
    <>
      <div style={{ fontSize: 72 }}>ЧТО ЕСЛИ ТЫ РОС НА</div>
      <div style={{ fontSize: 72 }}><span style={{ color: gold ? GOLD : undefined, fontSize: 108 }}>10 СМ</span> КАЖДЫЙ ДЕНЬ?</div>
    </>
  );
  return (
    <Shell bg="#0b0809" shake={sh}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 58%, rgba(170,100,45,${0.45 + 0.25 * Math.exp(-Math.max(0, t - 11.72) * 3)}) 0%, rgba(0,0,0,0) 60%)` }} />
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}>
        {Array.from({ length: 40 }, (_, i) => { const p = ((t - 11.62) * (0.12 + random(`em${i}`) * 0.2) + random(`eo${i}`)) % 1; return <circle key={i} cx={random(`ex${i}`) * 1920 + Math.sin(t * 2 + i) * 20} cy={1080 - p * 1080} r={1.5 + random(`er${i}`) * 2.5} fill="#ffb04a" opacity={(1 - p) * 0.7} />; })}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 350, textAlign: "center", opacity: clamp(k * 3) * (1 - out), transform: `scale(${pop * (1 + out * 0.25)}) rotate(${(1 - k) * -2}deg)`, filter: out > 0 ? `blur(${out * 12}px)` : undefined, fontFamily: MONT, fontWeight: 900, color: "#fff", letterSpacing: 2, lineHeight: 1.12 }}>
        {txt(true)}
        <div style={{ width: 760 * line, height: 3, background: "rgba(242,193,78,0.75)", margin: "24px auto 0" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 350, textAlign: "center", opacity: (1 - out) * clamp(k * 3), transform: `scale(${pop * (1 + out * 0.25)})`, fontFamily: MONT, fontWeight: 900, letterSpacing: 2, lineHeight: 1.12,
        background: `linear-gradient(105deg, rgba(255,255,255,0) ${sweep - 12}%, rgba(255,236,190,0.95) ${sweep}%, rgba(255,255,255,0) ${sweep + 12}%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
        {txt(false)}
      </div>
      <Grade f={f} vig={0.5} />
    </Shell>
  );
};
