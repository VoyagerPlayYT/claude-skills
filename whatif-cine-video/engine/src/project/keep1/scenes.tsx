/* keep-1min · "What if you could only keep what you gave away?" — 1-minute cinematic cut.
   Hand-made cine style: rim-lit silhouettes, baked backgrounds, motivated light, a gold KEPT counter.
   Scene windows (global seconds):
   SC01 0.00-11.14 hook (the rule)   SC02 11.14-15.52 title   SC03 15.52-26.72 coffee to a stranger
   SC04 26.72-33.92 money / wallet    SC05 33.92-40.74 clutch dissolves, letting-go remains
   SC06 40.74-55.96 empty hands, full heart, the question */
import React from "react";
import { random } from "remotion";
import { Cam, Layer, Live } from "../../v2/core";
import { camKeys, sease, smooth, easeOutBack } from "../../v3/kit";
import { MONT, GOLD, RimDefs, Grade, Hud } from "../../cine/CineTest";
import { HMan, handPos, camShake, Fireflies, CloudBand, Flare, HMDefs } from "../../cine/handmade";
import { POSES, poseAt, Pose, CharCfg } from "../../char/Stickman";
import { SP, Shell, Bgj, SoftDefs, Ring, Fade, Glow, Smoke } from "../grow10/kit";

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ST = POSES.stand();
/* a warm hero, one outfit colour all the way through */
const HERO: CharCfg = { body: "hoodie", color: "#CC7A36", pants: "#201d27", acc: [] };
const STRANGER: CharCfg = { body: "coat", color: "#4E6E8E", pants: "#262a34", acc: ["beanie"], accColor: { beanie: "#9FB4C8" } };

/* a mug drawn at a character's hand (hand = local origin) */
const Mug: React.FC<{ steam?: number }> = ({ steam = 1 }) => (
  <g>
    <rect x={-26} y={-30} width={52} height={46} rx={9} fill="#E8DFD0" />
    <rect x={-26} y={-30} width={52} height={10} rx={5} fill="#cfc4b2" />
    <path d="M 26 -22 q 24 2 22 24 q -2 18 -22 16" stroke="#E8DFD0" strokeWidth={8} fill="none" />
    {steam > 0 && [0, 1, 2].map((i) => <path key={i} d={`M ${-10 + i * 10} -34 q 10 -16 0 -32`} stroke="#fff1dd" strokeWidth={4} fill="none" opacity={0.3 * steam} strokeLinecap="round" />)}
  </g>
);

/* a rising warm mote field that "stays with you" */
const Kept: React.FC<{ f: number; t: number; at: number; x: number; y: number; n?: number; color?: string }> = ({ f, t, at, x, y, n = 14, color = "#ffd58a" }) => {
  if (t < at) return null;
  const a = sease(clamp((t - at) / 0.8));
  return (
    <g opacity={a}>
      {Array.from({ length: n }, (_, i) => {
        const p = ((t - at) * (0.18 + random(`k${i}`) * 0.2) + random(`ko${i}`)) % 1;
        const px = x + (random(`kx${i}`) - 0.5) * 230 + Math.sin((t + i) * 1.3) * 16;
        const py = y - p * 300;
        return <g key={i}><circle cx={px} cy={py} r={3 + random(`kr${i}`) * 3} fill={color} opacity={(1 - p) * 0.9} /><circle cx={px} cy={py} r={14} fill={color} opacity={(1 - p) * 0.18} /></g>;
      })}
    </g>
  );
};

/* ================================================================ SC01 — the rule */
const GY = 1000, HX = 900;
const roomPose = (t: number): Pose => poseAt(t, [
  [0, { ...ST, armL: [-14, 12], armR: [14, -12] }],
  [7.6, { ...ST, armL: [-14, 12], armR: [36, -96] }],   // opens right hand, palm up
], 0.6);
export const SC01: React.FC<SP> = ({ f, t }) => {
  const cam = camKeys(t, [
    [0, { x: 1000, y: 600, z: 1.02 }],
    [3.3, { x: 980, y: 600, z: 1.14 }],
    [7.4, { x: 940, y: 560, z: 1.34 }],
    [11.14, { x: 930, y: 540, z: 1.46 }],
  ]);
  const vanish = clamp((t - 3.4) / 2.6);              // objects you "keep" dim away
  const palm = handPos(HX, GY, 1.06, roomPose(t).armR, "R", 0);
  const expr = t > 7.5 ? "neutral" : t > 3.4 ? "worried" : "neutral";
  return (
    <Shell bg="#0b0a12">
      <Layer cam={cam} p={1}><Bgj name="g_room" /><Live><RimDefs /><SoftDefs /><HMDefs />
        {/* a shelf of "kept" things that quietly dissolve */}
        <g opacity={1 - vanish}>
          {[[1360, 470], [1430, 540], [1300, 560]].map(([x, y], i) => <rect key={i} x={x} y={y} width={46} height={64} rx={6} fill="#5a4636" opacity={0.9} />)}
        </g>
        {vanish > 0 && vanish < 1 && <Smoke f={f} x={1360} y={560} w={160} n={8} color="#2a2430" rise={420} />}
        <HMan rim="rimWarmL" id="h1" x={HX} y={GY} scale={1.06} frame={f} cfg={HERO} seed={1} turn={0.2}
          expr={expr} look={{ x: 0.3, y: t > 7.5 ? 0.4 : 0.05 }} alive={0.35} pose={roomPose(t)}
          shadow={{ dx: 250, dy: -36, skew: -22, o: 0.55 }} />
        {/* the warm thing that forms in the open palm on "keep only what you give away" */}
        {t > 7.8 && <g opacity={sease(clamp((t - 7.8) / 0.9))}><circle cx={palm.x} cy={palm.y - 14} r={26} fill="#ffd58a" opacity={0.9} /><circle cx={palm.x} cy={palm.y - 14} r={70} fill="#ffcf86" opacity={0.3} filter="url(#gSoft)" /></g>}
        <Ring x={palm.x} y={palm.y - 14} r={70} t={t} tin={8.2} />
      </Live></Layer>
      <Glow x="48%" y="46%" c="255,200,130" a={0.08 + 0.06 * smooth(t, 7.6, 9.2)} />
      <Grade f={f} warm={0.12} vig={0.62} />
      <Hud t={t} text="KEEP: EVERYTHING YOU GIVE" tin={1.0} />
    </Shell>
  );
};

/* ================================================================ SC02 — title slam */
export const SC02: React.FC<SP> = ({ f, t }) => {
  const k = clamp((t - 11.34) / 0.3), pop = 0.8 + 0.2 * easeOutBack(k, 2.2);
  const line = sease(clamp((t - 11.8) / 0.6));
  const out = smooth(t, 14.9, 15.52);
  const sh = camShake(t, [[11.34, 12]]);
  const sweep = clamp((t - 11.7) / 0.9) * 160 - 30;
  const txt = (gold: boolean) => (
    <>
      <div style={{ fontSize: 60 }}>WHAT IF YOU COULD ONLY KEEP</div>
      <div style={{ fontSize: 60 }}><span style={{ color: gold ? GOLD : undefined, fontSize: 82 }}>WHAT YOU GAVE AWAY?</span></div>
    </>
  );
  return (
    <Shell bg="#0a0809" shake={sh}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 56%, rgba(170,105,45,${0.42 + 0.22 * Math.exp(-Math.max(0, t - 11.34) * 3)}) 0%, rgba(0,0,0,0) 60%)` }} />
      <Fireflies f={f} n={22} color="#ffc277" y0={200} y1={1000} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 400, textAlign: "center", opacity: clamp(k * 3) * (1 - out), transform: `scale(${pop * (1 + out * 0.22)}) rotate(${(1 - k) * -2}deg)`, filter: out > 0 ? `blur(${out * 12}px)` : undefined, fontFamily: MONT, fontWeight: 900, color: "#fff", letterSpacing: 2, lineHeight: 1.16 }}>
        {txt(true)}
        <div style={{ width: 820 * line, height: 3, background: "rgba(242,193,78,0.75)", margin: "26px auto 0" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 400, textAlign: "center", opacity: (1 - out) * clamp(k * 3), transform: `scale(${pop * (1 + out * 0.22)})`, fontFamily: MONT, fontWeight: 900, letterSpacing: 2, lineHeight: 1.16,
        background: `linear-gradient(105deg, rgba(255,255,255,0) ${sweep - 12}%, rgba(255,236,190,0.95) ${sweep}%, rgba(255,255,255,0) ${sweep + 12}%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
        {txt(false)}
      </div>
      <Grade f={f} vig={0.5} />
    </Shell>
  );
};

/* ================================================================ SC03 — the coffee, given away, stays warm */
const CXH = 720, CXS = 1190, CGY = 1000;
export const SC03: React.FC<SP> = ({ f, t }) => {
  // give moment at ~22.0 (on "it leaves your cup"): hero's arm reaches out, mug passes to the stranger, warmth stays on the hero
  const give = clamp((t - 21.4) / 1.4);
  const heroPose = poseAt(t, [
    [15.52, { ...ST, armL: [-12, 10], armR: [16, -70] }],   // holding mug up
    [21.4, { ...ST, armL: [-12, 10], armR: [70, 8] }],      // reaches across to give
    [24.0, { ...ST, armL: [-12, 10], armR: [30, -30] }],    // hand returns, empty
  ], 0.5);
  const strPose = poseAt(t, [
    [15.52, { ...ST, armL: [-30, -40], armR: [20, -20] }],
    [21.8, { ...ST, armL: [-74, -10], armR: [20, -20] }],   // reaches to receive
    [24.2, { ...ST, armL: [-30, -50], armR: [20, -20] }],
  ], 0.5);
  const hHand = handPos(CXH, CGY, 1.0, heroPose.armR, "R", 0);
  const sHand = handPos(CXS, CGY, 1.0, strPose.armL, "L", 0);
  const mug = { x: hHand.x + (sHand.x - hHand.x) * give, y: hHand.y - Math.sin(give * Math.PI) * 60 + (sHand.y - hHand.y) * give };
  const cam = camKeys(t, [
    [15.52, { x: 820, y: 620, z: 1.08 }],
    [21.0, { x: 955, y: 640, z: 1.2 }],
    [26.72, { x: 980, y: 640, z: 1.3 }],
  ]);
  return (
    <Shell bg="#2a2450">
      <Layer cam={cam} p={0.7}><Bgj name="g_dawn" blur={1} /></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs /><HMDefs />
        <HMan rim="rimPinkR" id="h3" x={CXH} y={CGY} scale={1.0} frame={f} cfg={HERO} seed={1} turn={0.5}
          expr={t > 24 ? "happy" : "neutral"} look={{ x: 0.5, y: 0.1 }} alive={0.3} pose={heroPose} />
        <HMan rim="rimCoolL" id="s3" x={CXS} y={CGY} scale={1.0} frame={f} cfg={STRANGER} seed={4} turn={-0.5}
          expr={t > 23 ? "happy" : "neutral"} look={{ x: -0.5, y: 0.1 }} alive={0.3} pose={strPose} />
        {/* the mug travelling from hero to stranger */}
        <g transform={`translate(${mug.x} ${mug.y})`}><Mug steam={1 - give * 0.4} /></g>
        {/* the warmth that stays with the hero after the cup is gone */}
        <Kept f={f} t={t} at={22.4} x={hHand.x} y={CGY - 120} n={16} />
      </Live></Layer>
      <Glow x="62%" y="70%" c="255,210,160" a={0.16} r={58} />
      <Flare x={1200} y={760} k={Math.max(0, 1 - Math.abs(t - 22.6) / 0.5) * 0.4} />
      <Grade f={f} warm={0.08} vig={0.55} />
      <Hud t={t} text={t > 23 ? "KEPT: WARMTH" : "KEEP: EVERYTHING YOU GIVE"} tin={16.2} />
    </Shell>
  );
};

/* ================================================================ SC04 — money given, wallet empties, the name remains */
export const SC04: React.FC<SP> = ({ f, t }) => {
  const give = clamp((t - 27.4) / 1.6);                 // coins leave the hand
  const pose = poseAt(t, [
    [26.72, { ...ST, armL: [-14, 12], armR: [40, -86] }], // holds wallet up
    [27.4, { ...ST, armL: [-14, 12], armR: [66, -20] }],  // tips it out
    [31.0, { ...ST, armL: [-14, 12], armR: [30, -40] }],
  ], 0.5);
  const hand = handPos(1150, 1010, 1.0, pose.armR, "R", 0);
  const cam = camKeys(t, [
    [26.72, { x: 1150, y: 640, z: 1.18 }],
    [30.6, { x: 1160, y: 620, z: 1.4 }],
    [33.92, { x: 1160, y: 610, z: 1.5 }],
  ]);
  return (
    <Shell bg="#0c0a10">
      <Layer cam={cam} p={1}><Bgj name="g_corridor" blur={0} /><Live><RimDefs /><SoftDefs /><HMDefs />
        {/* cover a Russian wall calendar baked into the set with a neutral framed picture (channel is English) */}
        <g>
          <rect x={1724} y={286} width={236} height={392} rx={6} fill="#5a4231" />
          <rect x={1744} y={306} width={196} height={300} rx={4} fill="#3b2d22" stroke="#7a5c43" strokeWidth={8} />
          <path d="M 1760 560 L 1820 470 L 1864 520 L 1904 450 L 1922 560 Z" fill="#2a3340" opacity={0.9} />
          <circle cx={1812} cy={360} r={22} fill="#caa85e" opacity={0.8} />
        </g>
        <HMan rim="rimWarmR" id="h4" x={1150} y={1010} scale={1.0} frame={f} cfg={HERO} seed={1} turn={0.3}
          expr="neutral" look={{ x: 0.4, y: 0.2 }} alive={0.3} pose={pose}
          shadow={{ dx: -180, dy: -16, skew: 20, o: 0.55 }} />
        {/* coins falling out of the wallet, dissolving to gold light as they leave */}
        {give > 0 && Array.from({ length: 12 }, (_, i) => {
          const p = clamp((t - 27.4 - i * 0.06) / 1.3);
          if (p <= 0) return null;
          const cx = hand.x + (random(`cx${i}`) - 0.5) * 120 * p, cy = hand.y + p * p * 300 + random(`cd${i}`) * 40;
          return <circle key={i} cx={cx} cy={cy} r={9 * (1 - p * 0.4)} fill="#f2c14e" opacity={(1 - p) * 0.95} />;
        })}
        {/* a small wallet in the hand */}
        <g transform={`translate(${hand.x} ${hand.y}) rotate(${-20 + give * 40})`}><rect x={-30} y={-20} width={60} height={40} rx={7} fill="#3a2a22" /><rect x={-30} y={-20} width={60} height={12} rx={6} fill="#4a3528" /></g>
        {/* the warmth that stays */}
        <Kept f={f} t={t} at={28.2} x={hand.x - 40} y={940} n={14} />
      </Live></Layer>
      <Glow x="60%" y="50%" c="245,193,78" a={0.08 + 0.07 * smooth(t, 27.4, 29.5)} />
      <Grade f={f} warm={0.1} vig={0.6} />
      <Hud t={t} text="KEPT: YOUR NAME" tin={31.2} />
    </Shell>
  );
};

/* ================================================================ SC05 — clutch dissolves, letting-go remains */
export const SC05: React.FC<SP> = ({ f, t }) => {
  // split frame: a clenched fist (what you clutch) crumbles to ash; an open palm (what you let go) keeps a warm light
  const clutch = clamp((t - 34.6) / 3.2);
  const open = clamp((t - 37.0) / 2.4);
  const cam = camKeys(t, [[33.92, { x: 960, y: 620, z: 1.06 }], [40.74, { x: 960, y: 620, z: 1.14 }]]);
  return (
    <Shell bg="#080712">
      <Layer cam={cam} p={0.9}><Bgj name="g_room" blur={2} /></Layer>
      <div style={{ position: "absolute", inset: 0, background: "rgba(8,6,16,0.52)" }} />
      <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs /><HMDefs />
        {/* LEFT: a clenched fist, crumbling to ash */}
        <g opacity={sease(clamp((t - 33.92) / 0.6))}>
          <text x={560} y={380} textAnchor="middle" fontFamily={MONT} fontWeight={800} fontSize={34} letterSpacing={2} fill="#9a90a8" opacity={0.85 - clutch * 0.6}>CLUTCH</text>
          <g transform="translate(560 680)" opacity={1 - clutch * 0.9} filter="url(#rimCoolL)">
            <path d="M -90 40 Q -96 -70 -40 -84 L 70 -84 Q 118 -78 118 -20 L 118 50 Q 112 96 60 96 L -40 96 Q -90 92 -90 40 Z" fill="#141218" />
            {[-52, -14, 24, 62].map((x, i) => <rect key={i} x={x} y={-92 + (i % 2) * 6} width={32} height={46} rx={14} fill="#141218" />)}
            <rect x={-96} y={-18} width={46} height={44} rx={16} fill="#141218" transform="rotate(-18 -96 0)" />
          </g>
          {clutch > 0.05 && <Smoke f={f} x={560} y={650} w={170} n={12} color="#39323f" rise={560} />}
        </g>
        {/* RIGHT: an open palm, a warm light that stays */}
        <g opacity={sease(clamp((t - 36.4) / 0.6))}>
          <text x={1360} y={380} textAnchor="middle" fontFamily={MONT} fontWeight={800} fontSize={34} letterSpacing={2} fill={GOLD} opacity={0.55 + open * 0.45}>LET GO</text>
          <g transform="translate(1360 700)" filter="url(#rimWarmR)">
            {/* palm */}
            <path d="M -86 -30 Q -92 40 -40 60 L 60 60 Q 104 54 104 0 Q 104 -40 60 -44 L -40 -40 Q -80 -42 -86 -30 Z" fill="#141218" />
            {/* four fingers reaching up */}
            {[-54, -16, 22, 60].map((x, i) => <rect key={i} x={x} y={-150 + [6, -8, -6, 4][i]} width={30} height={120} rx={15} fill="#141218" />)}
            {/* thumb */}
            <rect x={-104} y={-30} width={30} height={70} rx={15} fill="#141218" transform="rotate(-32 -104 0)" />
          </g>
          {/* the warm orb resting above the open palm */}
          <circle cx={1360} cy={560 - open * 20} r={34 + open * 10} fill="#ffd58a" opacity={0.55 + open * 0.4} />
          <circle cx={1360} cy={560 - open * 20} r={110} fill="#ffcf86" opacity={0.28 * open} filter="url(#gSoft)" />
          <Kept f={f} t={t} at={37.4} x={1360} y={520} n={14} />
        </g>
        {/* dividing light */}
        <rect x={958} y={-200} width={4} height={1600} fill="#2a2636" opacity={0.55} />
      </Live></Layer>
      <Grade f={f} warm={0.06} vig={0.64} />
    </Shell>
  );
};

/* ================================================================ SC06 — empty hands, full heart, the question */
const SGY = 1120, SHX = 900;
export const SC06: React.FC<SP> = ({ f, t }) => {
  const turnBack = t > 50.0;                            // turns to us for the question
  const pose = poseAt(t, [
    [40.74, { ...ST, armL: [-18, 16], armR: [18, -16] }],
    [45.0, { ...ST, armL: [-44, -20], armR: [44, 20] }],  // opens both empty hands
    [50.2, { ...ST, armL: [-20, 14], armR: [20, -14] }],
  ], 0.6);
  const cam = camKeys(t, [
    [40.74, { x: 700, y: 760, z: 0.95 }],
    [48.0, { x: 820, y: 740, z: 1.02 }],
    [55.96, { x: 880, y: 720, z: 1.1 }],
  ]);
  const q = clamp((t - 49.0) / 0.5);
  return (
    <Shell bg="#171a3a">
      <Layer cam={cam} p={0.6}><Bgj name="g_shore" /></Layer>
      <Layer cam={cam} p={0.8}><Live><SoftDefs /><CloudBand f={f} y={320} o={0.2} speed={1.0} seed={5} color="#9aa0d0" /></Live></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs /><SoftDefs /><HMDefs />
        <HMan rim="rimPinkR" id="h6" x={SHX} y={SGY} scale={1.08} frame={f} cfg={HERO} seed={1}
          turn={turnBack ? -0.35 : 0.5} expr={turnBack ? "happy" : "neutral"} look={{ x: turnBack ? -0.3 : 0.6, y: 0.1 }} alive={0.4} pose={pose} />
        {/* the warmth of everything given, now all around */}
        <Kept f={f} t={t} at={41.2} x={SHX} y={SGY - 160} n={22} color="#ffd9a0" />
      </Live></Layer>
      <Glow x="55%" y="64%" c="255,215,165" a={0.2} r={60} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 56% 70%, rgba(255,220,175,0.3), rgba(0,0,0,0) 55%)", mixBlendMode: "screen" }} />
      <Fireflies f={f} n={16} color="#ffe0a8" y0={400} y1={980} />
      {/* the question */}
      {t > 49.0 && <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, textAlign: "center", opacity: q * (1 - smooth(t, 55.4, 55.96)), fontFamily: MONT, fontWeight: 900, color: "#fff", letterSpacing: 1.5, textShadow: "0 3px 0 rgba(20,10,30,0.55), 0 0 30px rgba(255,200,120,0.4)" }}>
        <div style={{ fontSize: 52, transform: `scale(${0.8 + 0.2 * easeOutBack(q, 1.6)})` }}>What would you give away first?</div>
        <div style={{ fontSize: 30, marginTop: 14, color: GOLD, opacity: clamp((t - 51.2) / 0.6) }}>Tell me below.</div>
      </div>}
      <Grade f={f} warm={0.08} vig={0.5} />
      <Fade t={t} t0={55.5} t1={55.96} />
    </Shell>
  );
};
