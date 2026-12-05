/* Look test v2: hook first (power in action, fast cuts), punchy title, then story with constant motion and a real walk cycle */
import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { Cam, Layer, Live } from "../v2/core";
import { POSES, poseAt, Pose, CharCfg } from "../char/Stickman";
import { Car } from "../v2/bake/kit";
import { clamp, vnoise } from "../lib/anim";
import { camKeys, sease, smooth, ramp, easeOutBack } from "../v3/kit";
import { CFPS, MONT, GOLD, useMont, RimDefs, CineMan, HERO, MOM, Hud, Letterbox, Grade, Bg, Phone, Kitchen, StreetLamp } from "./CineTest";

const ST = POSES.stand();
export type SP = { f: number; t: number };

/* ---------------------------------------------------------------- walk cycle with planted feet */
// one step = 0.5 s; keys for the leading leg (A) over one step; leg B is the same curve half a cycle later
const LEG: [number, number, number][] = [ // phase, hip, knee
  [0, 24, 0], [0.25, 12, -8], [0.5, -4, 0], [0.75, -16, -6], [1, -24, -12],
  [1.25, -10, -48], [1.5, 4, -72], [1.75, 20, -26], [2, 24, 0],
];
const legAt = (p: number): [number, number] => {
  const q = ((p % 2) + 2) % 2;
  for (let i = 0; i < LEG.length - 1; i++) {
    const [p0, h0, k0] = LEG[i], [p1, h1, k1] = LEG[i + 1];
    if (q <= p1) { const e = sease((q - p0) / (p1 - p0)); return [h0 + (h1 - h0) * e, k0 + (k1 - k0) * e]; }
  }
  return [24, 0];
};
/** dir = +1 walks to the right; phase in steps (1 = one step) */
export const walkPose = (phase: number, dir = 1, arms = 1): Pose => {
  const [hA, kA] = legAt(phase), [hB, kB] = legAt(phase + 1);
  const swing = Math.sin((phase * Math.PI)) * 22 * arms;
  const bob = Math.cos(phase * Math.PI * 2) * 5; // down on contact, up on passing
  return {
    legL: [hA * dir, kA * dir], legR: [hB * dir, kB * dir],
    armL: [(-8 + swing) * dir, (14 + Math.max(0, swing) * 0.6) * dir], armR: [(8 - swing) * dir, (14 + Math.max(0, -swing) * 0.6) * dir],
    drop: 4 + bob, tilt: 3 * dir, headTilt: Math.sin(phase * Math.PI * 2) * 1.5,
  };
};
/** stride per step in world units for a given scale (two 100-unit leg segments, 24 deg) */
const STRIDE = 2 * 200 * Math.sin((24 * Math.PI) / 180);

/* ---------------------------------------------------------------- small visual helpers */
const handheld = (t: number, amp = 3): { x: number; y: number } => ({ x: vnoise(t * 1.3) * amp, y: vnoise(t * 1.1 + 9) * amp });
const Ring: React.FC<{ x: number; y: number; r: number; t: number; tin: number; color?: string }> = ({ x, y, r, t, tin, color = "#F7A64A" }) => {
  const k = clamp((t - tin) / 0.35); if (k <= 0) return null;
  const rr = r * (1.6 - 0.6 * sease(k));
  return (
    <g opacity={sease(k)}>
      <circle cx={x} cy={y} r={rr} fill="none" stroke={color} strokeWidth={4} />
      <circle cx={x} cy={y} r={rr + 14} fill="none" stroke={color} strokeWidth={1.5} opacity={0.5} strokeDasharray="6 10" transform={`rotate(${t * 40} ${x} ${y})`} />
    </g>
  );
};
const Flash: React.FC<{ t: number; at: number[] }> = ({ t, at }) => {
  const v = Math.max(0, ...at.map((a) => (t >= a && t < a + 0.12 ? 1 - (t - a) / 0.12 : 0)));
  return v > 0 ? <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: v * 0.55 }} /> : null;
};
const Shell: React.FC<{ bg?: string; children: React.ReactNode; shake?: { x: number; y: number } }> = ({ bg = "#0d0a10", children, shake }) => (
  <AbsoluteFill style={{ background: bg, overflow: "hidden" }}><AbsoluteFill style={{ transform: shake ? `translate(${shake.x}px, ${shake.y}px)` : undefined }}>{children}</AbsoluteFill></AbsoluteFill>
);
const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");

/* ================================================================ HOOK */
/* H1 0.0–1.25: extreme close-up — eyes snap open in the phone's blue glow */
export const H1: React.FC<SP> = ({ f, t }) => {
  const z = 5.2 + t * 0.5;
  const cam: Cam = { x: 1490, y: 650, z };
  const open = t > 0.35;
  return (
    <Shell shake={handheld(t, 2)}>
      <Kitchen f={f} t={t} cam={cam} blurBg={20} momOn={false} hero={
        <CineMan rim="rimCoolL" id="h1" x={1520} y={1105} scale={1.05} frame={f} cfg={HERO} seed={1} turn={-0.2} expr={open ? "shock" : "sleep"} look={{ x: -0.1, y: 0.5 }} pose={POSES.sit(-1)} alive={0.3} />} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 45% 95%, rgba(110,180,255,${open ? 0.45 : 0.15}), rgba(0,0,0,0) 55%)`, mixBlendMode: "screen" }} />
      <Grade f={f} vig={0.75} />
    </Shell>
  );
};
/* H2 1.25–2.45: phone detail — the counter explodes upward, focus ring, notifications */
export const H2: React.FC<SP> = ({ f, t }) => {
  const k = clamp((t - 1.3) / 1.0);
  const n = 1024 * Math.pow(2, 10 * (k * k));
  const notes = [1.45, 1.6, 1.72, 1.85, 1.95, 2.05, 2.15, 2.25];
  return (
    <Shell bg="#110c12" shake={handheld(t, 3)}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 55%, rgba(120,170,255,0.25), rgba(0,0,0,0) 55%)" }} />
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><RimDefs />
        <g transform={`translate(960 600) scale(${1.9 + (t - 1.25) * 0.35}) rotate(${-4 + (t - 1.25) * 3}) translate(-960 -600)`}>
          <Phone x={960} y={560} s={1} views={fmt(n)} glow={0.6} />
        </g>
        <Ring x={960} y={720} r={190} t={t} tin={1.5} />
        {notes.map((a, i) => {
          const p = t - a; if (p < 0) return null;
          const side = i % 2 ? 1 : -1, x = 960 + side * (420 + random(`nx${i}`) * 300), y = 820 - p * 520;
          return <g key={i} transform={`translate(${x} ${y}) scale(${easeOutBack(clamp(p / 0.25))})`} opacity={clamp(1.4 - p)}><rect x={-80} y={-26} width={160} height={52} rx={26} fill="#1d2233" stroke="#7cc4ff" strokeWidth={3} /><text x={0} y={10} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={26} fill="#fff">+{fmt(1000 * (i + 1) * (i + 1))}</text></g>;
        })}
      </svg>
      <Grade f={f} vig={0.7} />
    </Shell>
  );
};
/* H3 2.45–3.75: top-down — he lies on the bed, notifications rain around him, camera spins slowly */
export const H3: React.FC<SP> = ({ f, t }) => {
  const lt = t - 2.45;
  return (
    <Shell bg="#1b1626">
      <div style={{ position: "absolute", inset: 0, transform: `rotate(${-6 + lt * 5}deg) scale(${1.15 + lt * 0.12})` }}>
        <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><RimDefs />
          <rect x={-200} y={-200} width={2400} height={1500} fill="#3a2c3e" />
          {Array.from({ length: 24 }, (_, i) => <rect key={i} x={-200 + i * 110} y={-200} width={4} height={1500} fill="#2c2030" />)}
          <rect x={560} y={220} width={800} height={640} rx={30} fill="#e9e1d4" /><rect x={560} y={500} width={800} height={360} rx={30} fill="#5f7fb8" />
          <rect x={620} y={250} width={300} height={170} rx={60} fill="#fff" />
          <g transform="translate(1330 560) rotate(-90)"><CineMan rim="rimCoolR" id="h3" x={0} y={0} scale={0.95} frame={f} cfg={HERO} seed={4} expr="laugh" look={{ x: 0, y: -0.2 }} pose={{ ...ST, armL: [-150, -40], armR: [150, 40] }} /></g>
          <g transform="translate(700 560)"><Phone x={0} y={0} s={0.42} rot={90} views={fmt(2_000_000 + lt * 3_000_000)} glow={1} /></g>
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * Math.PI * 2 + lt * 0.8, r = 300 + ((lt * 260 + i * 37) % 360);
            const p = clamp((lt - i * 0.05) / 0.2);
            return <g key={i} transform={`translate(${960 + Math.cos(a) * r} ${540 + Math.sin(a) * r * 0.7}) scale(${p})`}><circle r={30} fill={["#e8454f", "#7cc4ff", "#f2c14e"][i % 3]} /><path d="M -12 2 L -3 11 L 13 -9" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /></g>;
          })}
        </svg>
      </div>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 42%, rgba(120,180,255,0.35), rgba(0,0,0,0) 40%)", mixBlendMode: "screen" }} />
      <Grade f={f} vig={0.7} />
    </Shell>
  );
};
/* H4 3.75–5.0: night street — a crowd of phones and flashes around him */
export const H4: React.FC<SP> = ({ f, t }) => {
  const lt = t - 3.75;
  const cam: Cam = { x: 960 - lt * 60, y: 560, z: 1.55 + lt * 0.1 };
  const flashes = [3.85, 4.1, 4.3, 4.45, 4.7, 4.85];
  return (
    <Shell bg="#070612" shake={handheld(t, 3)}>
      <Layer cam={cam} p={0.6} blur={6}><Bg name="cine_street_bg.jpg" /></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs />
        <CineMan rim="rimCoolL" id="h4" x={960} y={860} scale={0.7} frame={f} cfg={HERO} seed={2} expr="shock" look={{ x: 0, y: 0 }} pose={{ ...ST, armL: [-40, -100], armR: [40, 100] }} />
      </Live></Layer>
      <Layer cam={cam} p={1.35}><Live><RimDefs />
        {Array.from({ length: 11 }, (_, i) => {
          const x = 240 + i * 150 + (i % 2) * 40, y = 790 + (i % 3) * 30;
          const lit = flashes.some((a) => t >= a && t < a + 0.12) && i % 2 === (Math.floor(t * 8) % 2);
          return (
            <g key={i} filter="url(#rimWarmR)">
              <ellipse cx={x} cy={y + 120} rx={80} ry={90} fill="#141218" /><circle cx={x} cy={y - 10} r={62} fill="#141218" />
              <line x1={x + 50} y1={y + 60} x2={x + 70} y2={y - 90} stroke="#141218" strokeWidth={18} strokeLinecap="round" />
              <rect x={x + 48} y={y - 160} width={44} height={74} rx={8} fill="#1a1a22" /><rect x={x + 54} y={y - 154} width={32} height={58} rx={4} fill={lit ? "#ffffff" : "#8fc8ff"} opacity={0.9} />
            </g>
          );
        })}
      </Live></Layer>
      <Flash t={t} at={flashes} />
      <Grade f={f} vig={0.6} />
    </Shell>
  );
};
/* T 5.0–6.6: title slams in, then shrinks into the corner as the counter label */
export const Title: React.FC<SP> = ({ f, t }) => {
  const k = clamp((t - 5.0) / 0.35), pop = 0.82 + 0.18 * easeOutBack(k, 2);
  const out = smooth(t, 6.15, 6.6);
  return (
    <Shell bg="#0b0809">
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 60%, rgba(170,100,45,${0.5 + 0.2 * Math.sin(t * 8)}) 0%, rgba(0,0,0,0) 60%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 400, textAlign: "center", opacity: clamp(k * 2) * (1 - out), transform: `scale(${pop * (1 + out * 0.3)})`, filter: out > 0 ? `blur(${out * 10}px)` : undefined, fontFamily: MONT, fontWeight: 900, color: "#fff", letterSpacing: 2, lineHeight: 1.1 }}>
        <div style={{ fontSize: 70 }}>ЧТО ЕСЛИ ТВОИ ПРОСМОТРЫ</div>
        <div style={{ fontSize: 70 }}>РОСЛИ В <span style={{ color: GOLD, fontSize: 96 }}>×2</span> КАЖДЫЙ ДЕНЬ?</div>
      </div>
      <Grade f={f} vig={0.5} />
    </Shell>
  );
};

/* ================================================================ STORY */
const momWalkX = (t: number) => 2100 - Math.max(0, t - 6.6) * (STRIDE * 0.82 / 0.5);
/* S1 6.6–9.2: kitchen, day 1 — mom walks in (real walk), camera dollies in */
export const S1: React.FC<SP> = ({ f, t }) => {
  const cam = camKeys(t, [[6.6, { x: 1150, y: 600, z: 1.12 }], [9.4, { x: 1260, y: 620, z: 1.3 }]]);
  const mx = Math.max(1740, momWalkX(t));
  const walking = momWalkX(t) > 1740;
  const phase = (2100 - momWalkX(t)) / STRIDE;
  return (
    <Shell>
      <Kitchen f={f} t={t} cam={cam} momOn={false} hero={<>
        <CineMan rim="rimWarmL" id="s1" x={1450} y={1105} scale={1.05} frame={f} cfg={HERO} seed={1} turn={0.6} expr="neutral" look={{ x: 0.2, y: 0.8 }}
          pose={{ ...POSES.sit(1), armL: [60, 50], armR: [70, 40] }} handFx={{ R: <Phone x={20} y={-30} s={0.3} rot={60} views="100" /> }} />
        <CineMan rim="rimWarmL" id="mom1" x={mx} y={1060} scale={0.82} frame={f} cfg={MOM} seed={3} turn={-0.7} expr={walking ? "neutral" : "skeptic"} look={{ x: -0.8, y: 0.3 }}
          pose={walking ? walkPose(phase, -1) : poseAt(t, [[0, ST], [8.3, { ...ST, armL: [-40, -100], armR: [40, 100] }]], 0.4)} />
      </>} />
      <Grade f={f} warm={0.12} />
      <Hud t={t} text="ДЕНЬ 1 · 100 ПРОСМОТРОВ" tin={6.8} />
    </Shell>
  );
};
/* S2 9.2–10.6: the phone flips 100 -> 200 with a focus ring */
export const S2: React.FC<SP> = ({ f, t }) => {
  const flip = t > 9.7;
  return (
    <Shell bg="#120c10" shake={handheld(t, 2)}>
      <Kitchen f={f} t={t} cam={{ x: 1300, y: 620, z: 1.6 }} blurBg={22} momOn={false} hero={null} />
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><RimDefs />
        <g transform={`translate(960 560) scale(${1.5 + (t - 9.2) * 0.25}) translate(-960 -560)`}><Phone x={960} y={560} s={1} rot={-5} views={flip ? "200" : "100"} glow={flip ? 1 : 0.3} /></g>
        <Ring x={960} y={640} r={150} t={t} tin={9.75} />
      </svg>
      <Grade f={f} vig={0.7} />
      <Hud t={t} text={flip ? "ДЕНЬ 2 · 200 ПРОСМОТРОВ" : "ДЕНЬ 1 · 100 ПРОСМОТРОВ"} tin={-1} />
    </Shell>
  );
};
/* S3 10.6–12.2: reaction — slow push on his face, a smirk */
export const S3: React.FC<SP> = ({ f, t }) => {
  const cam = camKeys(t, [[10.6, { x: 1360, y: 690, z: 2.3 }], [12.3, { x: 1400, y: 670, z: 2.75 }]]);
  return (
    <Shell>
      <Kitchen f={f} t={t} cam={cam} blurBg={16} momOn={false} hero={
        <CineMan rim="rimWarmCloseR" id="s3" x={1450} y={1105} scale={1.05} frame={f} cfg={HERO} seed={1} turn={0.4} expr={t > 11.1 ? "smug" : "neutral"} look={{ x: -0.5, y: 0.1 }} pose={{ ...POSES.sit(1), armL: [40, 40], armR: [50, 30] }} />} />
      <Grade f={f} warm={0.1} vig={0.65} />
      <Hud t={t} text="ДЕНЬ 2 · 200 ПРОСМОТРОВ" tin={-1} />
    </Shell>
  );
};
/* S4 12.2–16.2: night street tracking shot — he walks, lamps zip past in the foreground, a car passes */
const SPEED = (STRIDE * 0.62) / 0.5; // world units / s for scale 0.62
const heroX = (t: number) => 300 + (t - 12.2) * SPEED;
export const S4: React.FC<SP> = ({ f, t }) => {
  const hx = heroX(t);
  const cam: Cam = { x: hx + 260, y: 600, z: 1.2 };
  const phase = (t - 12.2) * 2;
  const carX = ramp(t, 14.0, 15.6, 2600 + hx, -600 + hx);
  const underLamp = [200, 900, 1600, 2300, 3000].some((lx) => Math.abs(hx - (lx + 60)) < 220);
  return (
    <Shell bg="#070612">
      <Layer cam={cam} p={0.55}><Bg name="cine_street_bg.jpg" /></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs />
        <defs><linearGradient id="scone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd9a0" stopOpacity={0.5} /><stop offset="1" stopColor="#ffd9a0" stopOpacity={0.02} /></linearGradient></defs>
        {[200, 900, 1600, 2300, 3000].map((x) => <StreetLamp key={x} x={x} f={f} />)}
        <ellipse cx={hx} cy={852} rx={60} ry={9} fill="#000" opacity={0.35} />
        <CineMan rim="rimWarmL" id="s4" x={hx} y={850} scale={0.62} frame={f} cfg={HERO} seed={2} turn={0.5} expr="happy" look={{ x: 0.7, y: 0.1 }} pose={walkPose(phase, 1)} alive={0.4} />
      </Live></Layer>
      <Layer cam={cam} p={1.25}><Live>
        <g transform={`translate(${carX} 1010) scale(-1.15 1.15)`}><Car x={0} y={0} s={1} color="#2f3a5a" /><path d="M 190 -40 L 760 -120 L 760 40 Z" fill="#fff3c4" opacity={0.18} /><circle cx={185} cy={-52} r={18} fill="#fff6d8" /></g>
      </Live></Layer>
      <Layer cam={cam} p={1.9} blur={7}><Live>
        {Array.from({ length: 8 }, (_, i) => <g key={i}><rect x={i * 700 - 200} y={-200} width={36} height={1600} fill="#0b0912" /><circle cx={i * 700 - 182} cy={60} r={70} fill="#ffcf86" opacity={0.35} /></g>)}
      </Live></Layer>
      <Grade f={f} vig={0.6} />
      <Hud t={t} text="ДЕНЬ 2 · 200 ПРОСМОТРОВ" tin={-1} />
    </Shell>
  );
};
/* S5 16.2–17.8: a girl at the bus stop recognises him — head turn and point */
const GIRL: CharCfg = { body: "hoodie", color: "#C2577F", pants: "#2b2533", acc: ["ponytail"], accColor: { ponytail: "#141218" } };
export const S5: React.FC<SP> = ({ f, t }) => {
  const cam = camKeys(t, [[16.2, { x: 1000, y: 640, z: 2.3 }], [17.9, { x: 1030, y: 630, z: 2.6 }]]);
  const turn = ramp(t, 16.55, 16.85, 0.7, -0.6);
  return (
    <Shell bg="#070612">
      <Layer cam={cam} p={0.55} blur={14}><Bg name="cine_street_bg.jpg" /></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs />
        <CineMan rim="rimPinkR" id="s5" x={1000} y={980} scale={0.75} frame={f} cfg={GIRL} seed={9} turn={turn} expr={t > 16.85 ? "shock" : "neutral"} look={{ x: turn, y: 0 }}
          pose={poseAt(t, [[0, ST], [17.0, { ...ST, armL: [-95, -5] }]], 0.3)} />
      </Live></Layer>
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}><Ring x={900} y={420} r={170} t={t} tin={16.9} color="#ff9fc0" /></svg>
      <Grade f={f} vig={0.65} />
      <Hud t={t} text="ДЕНЬ 2 · 200 ПРОСМОТРОВ" tin={-1} />
    </Shell>
  );
};
/* S6 17.8–20.0: he stops, turns to camera with a grin; cut to black on the beat */
export const S6: React.FC<SP> = ({ f, t }) => {
  const cam = camKeys(t, [[17.8, { x: 1500, y: 620, z: 1.9 }], [19.6, { x: 1500, y: 600, z: 2.3 }]]);
  const hx = 1500;
  const stop = smooth(t, 17.8, 18.3);
  return (
    <Shell bg="#070612">
      <Layer cam={cam} p={0.55} blur={10}><Bg name="cine_street_bg.jpg" /></Layer>
      <Layer cam={cam} p={1}><Live><RimDefs />
        <StreetLamp x={1380} f={f} />
        <CineMan rim="rimWarmL" id="s6" x={hx} y={850} scale={0.62} frame={f} cfg={HERO} seed={2} turn={ramp(t, 18.2, 18.6, 0.6, 0)} expr={t > 18.6 ? "smug" : "happy"} look={t > 18.6 ? { x: 0, y: 0 } : { x: -0.8, y: 0 }}
          pose={stop < 1 ? walkPose(1 + stop * 0.5, 1, 1 - stop) : poseAt(t, [[0, ST], [18.9, { ...ST, armR: [150, 30] }]], 0.35)} />
      </Live></Layer>
      <Grade f={f} vig={0.6} />
      <Hud t={t} text="ДЕНЬ 2 · 200 ПРОСМОТРОВ" tin={-1} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: t > 19.75 ? 1 : 0 }} />
    </Shell>
  );
};

const SHOTS: [number, number, React.FC<SP>][] = [[0, 1.25, H1], [1.25, 2.45, H2], [2.45, 3.75, H3], [3.75, 5.0, H4], [5.0, 6.6, Title], [6.6, 9.2, S1], [9.2, 10.6, S2], [10.6, 12.2, S3], [12.2, 16.2, S4], [16.2, 17.8, S5], [17.8, 20.0, S6]];
export const CineTest2: React.FC = () => {
  useMont();
  const f = useCurrentFrame(); const t = f / CFPS;
  const sh = SHOTS.find(([a, b]) => t >= a && t < b) ?? SHOTS[SHOTS.length - 1];
  const C = sh[2];
  return <AbsoluteFill style={{ background: "#000" }}><C f={f} t={t} /><Letterbox /></AbsoluteFill>;
};
