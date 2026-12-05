/* Dear Claude — vertical Short (1080x1920, 24fps): "Claude, why did my app get hacked instantly?"
   A tired dev talks to Claude (a calm glowing cursor, never a brand logo). Terminal on top, dev silhouette below. */
import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { useMont, MONT, GOLD, RimDefs, CineMan } from "../../cine/CineTest";
import { POSES, poseAt, Pose, CharCfg } from "../../char/Stickman";

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sease = (k: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(k));
const MONO = "'Consolas', 'Courier New', monospace";
const DEVCOL = "#F2A24A", CLACOL = "#8CC8FF", GREEN = "#7CF29A", RED = "#FF6A5A";
const DEV: CharCfg = { body: "hoodie", color: "#CC7A36", pants: "#201d27", acc: [] };

/* ---- dialogue beats (global seconds), from timeline.json ---- */
type Beat = { i: number; sp: "dev" | "cla"; start: number; end: number; cap: string };
const BEATS: Beat[] = [
  { i: 0, sp: "dev", start: 0.30, end: 4.52, cap: "I deployed my app an hour ago." },
  { i: 1, sp: "dev", start: 4.82, end: 9.53, cap: "It got hacked. The database is GONE." },
  { i: 2, sp: "cla", start: 10.03, end: 14.18, cap: "Your API keys were in the frontend." },
  { i: 3, sp: "cla", start: 14.53, end: 18.54, cap: "No auth. Every table was public." },
  { i: 4, sp: "cla", start: 18.89, end: 22.44, cap: "Your .env? Pushed to GitHub." },
  { i: 5, sp: "dev", start: 22.94, end: 25.48, cap: "So I did not build an app." },
  { i: 6, sp: "cla", start: 25.98, end: 29.25, cap: "You built an open door." },
  { i: 7, sp: "dev", start: 29.70, end: 31.67, cap: "...can we fix it?" },
  { i: 8, sp: "cla", start: 32.12, end: 36.53, cap: "Rotate keys. Add auth. Never trust the client." },
];
const END = 38.73;
const beatAt = (t: number) => { for (let k = BEATS.length - 1; k >= 0; k--) if (t >= BEATS[k].start - 0.2) return BEATS[k]; return null; };
const speaking = (sp: "dev" | "cla", t: number) => BEATS.some((b) => b.sp === sp && t >= b.start && t <= b.end);

/* ---------------------------------------------------------------- the monitor screen */
const CodeLine: React.FC<{ x: number; y: number; parts: [string, string][]; size?: number; k?: number }> = ({ x, y, parts, size = 30, k = 1 }) => {
  let cx = x;
  return <g opacity={k}>{parts.map(([txt, col], i) => { const el = <text key={i} x={cx} y={y} fontFamily={MONO} fontWeight={700} fontSize={size} fill={col}>{txt}</text>; cx += txt.length * size * 0.56; return el; })}</g>;
};
const Flag: React.FC<{ y: number; code: [string, string][]; label: string; t: number; tin: number }> = ({ y, code, label, t, tin }) => {
  const k = sease(clamp((t - tin) / 0.4)); if (k <= 0) return null;
  return (
    <g opacity={k} transform={`translate(${(1 - k) * -30} 0)`}>
      <rect x={70} y={y - 40} width={940} height={96} rx={12} fill="#1a0f14" stroke={RED} strokeWidth={3} opacity={0.9} />
      <CodeLine x={96} y={y + 2} parts={code} size={29} />
      <text x={990} y={y + 40} textAnchor="end" fontFamily={MONT} fontWeight={800} fontSize={22} fill={RED} letterSpacing={1}>{label}</text>
    </g>
  );
};
const Check: React.FC<{ y: number; text: string; t: number; tin: number }> = ({ y, text, t, tin }) => {
  const on = t >= tin; const k = sease(clamp((t - tin) / 0.3));
  return (
    <g opacity={sease(clamp((t - tin + 0.3) / 0.4))}>
      <rect x={96} y={y - 34} width={34} height={34} rx={8} fill="none" stroke={on ? GREEN : "#3a4a44"} strokeWidth={4} />
      {on && <path d={`M 102 ${y - 18} l 9 10 l 16 -20`} stroke={GREEN} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={k} />}
      <text x={150} y={y - 4} fontFamily={MONT} fontWeight={800} fontSize={34} fill={on ? "#eaf2ee" : "#5a6a64"}>{text}</text>
    </g>
  );
};
const Screen: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const curse = Math.floor(f / 12) % 2 === 0;           // blinking cursor
  const glitch = t > 5.2 && t < 9.5 && Math.floor(t * 10) % 2 === 0;
  const dropped = t > 5.6;
  return (
    <g>
      {/* monitor frame */}
      <rect x={60} y={150} width={960} height={900} rx={22} fill="#0a0e1c" stroke="#23324f" strokeWidth={6} />
      <rect x={60} y={150} width={960} height={54} rx={22} fill="#14203a" />
      {[0, 1, 2].map((i) => <circle key={i} cx={100 + i * 34} cy={177} r={9} fill={["#ff5f57", "#febc2e", "#28c840"][i]} />)}
      <text x={540} y={186} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={24} fill="#5b6b86">my-saas — zsh</text>
      <g transform={`translate(0 ${glitch ? (random(`gx${f}`) - 0.5) * 8 : 0})`}>
        {/* ACT 1: deploy then catastrophe */}
        {t < 10.0 && <>
          <CodeLine x={96} y={280} parts={[["$ ", "#5b6b86"], ["vercel --prod", "#d6dcea"]]} />
          {t > 1.0 && <CodeLine x={96} y={330} parts={[["✓ Deployed: ", GREEN], ["my-saas.app", "#d6dcea"]]} k={sease(clamp((t - 1.0) / 0.3))} />}
          {t > 1.9 && !dropped && <CodeLine x={96} y={380} parts={[["▌ waiting for users...", "#5b6b86"]]} k={curse ? 1 : 0.3} />}
          {dropped && <>
            <CodeLine x={96} y={392} parts={[["> ", RED], ["DROP TABLE users; ", RED], ["--ok", "#5b6b86"]]} k={sease(clamp((t - 5.6) / 0.2))} />
            <CodeLine x={96} y={436} parts={[["> ", RED], ["DROP TABLE *; ", RED], ["--ok", "#5b6b86"]]} k={sease(clamp((t - 6.2) / 0.2))} />
            <rect x={120} y={520} width={840} height={360} rx={16} fill="#2a0d10" stroke={RED} strokeWidth={4} opacity={0.9 * sease(clamp((t - 6.8) / 0.4))} />
            <g opacity={sease(clamp((t - 6.8) / 0.4))}>
              <text x={540} y={690} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={88} fill={RED} letterSpacing={2}>DATABASE</text>
              <text x={540} y={790} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={88} fill={RED} letterSpacing={6}>DROPPED</text>
            </g>
          </>}
        </>}
        {/* ACT 2: the diagnosis */}
        {t >= 10.0 && t < 25.5 && <>
          <Flag t={t} tin={10.1} y={320} label="IN THE FRONTEND" code={[["const key = ", "#8aa0c8"], ['"sk-live-9f2c..."', GOLD]]} />
          <Flag t={t} tin={14.6} y={470} label="NO AUTH" code={[["policy: ", "#8aa0c8"], ["PUBLIC", RED], [" — all rows", "#8aa0c8"]]} />
          <Flag t={t} tin={19.0} y={620} label="SECRETS LEAKED" code={[["git push ", "#8aa0c8"], ["(.env)", RED]]} />
          {t > 22.9 && <text x={540} y={840} textAnchor="middle" fontFamily={MONT} fontWeight={800} fontSize={30} fill="#8aa0c8" opacity={sease(clamp((t - 22.9) / 0.5))}>3 doors. all unlocked.</text>}
        </>}
        {/* ACT 3: the open door */}
        {t >= 25.5 && t < 32.0 && <g opacity={sease(clamp((t - 25.6) / 0.4))}>
          <rect x={360} y={360} width={320} height={460} rx={8} fill="#121a2e" stroke="#2a3a58" strokeWidth={5} />
          <g transform="translate(520 360)"><rect x={0} y={0} width={168} height={460} rx={6} fill="#070a14" transform="skewY(-8)" /><circle cx={28} cy={250} r={10} fill={GOLD} /></g>
          <path d="M 300 560 q 40 -120 120 -120" stroke="none" fill="none" />
          <circle cx={250} cy={640} r={46} fill="#05070e" /><rect x={214} y={690} width={72} height={150} rx={20} fill="#05070e" />
          <text x={540} y={900} textAnchor="middle" fontFamily={MONT} fontWeight={800} fontSize={30} fill={RED}>someone walked in.</text>
        </g>}
        {/* ACT 4: the fix */}
        {t >= 32.0 && <g opacity={sease(clamp((t - 32.1) / 0.4))}>
          <text x={96} y={300} fontFamily={MONT} fontWeight={900} fontSize={40} fill={GREEN}>THE FIX</text>
          <Check t={t} tin={32.6} y={420} text="Rotate every key" />
          <Check t={t} tin={33.6} y={510} text="Add real auth + RLS" />
          <Check t={t} tin={34.6} y={600} text="Never trust the client" />
        </g>}
      </g>
      <rect x={60} y={150} width={960} height={900} rx={22} fill="none" stroke="#2a3a5a" strokeWidth={6} />
    </g>
  );
};

/* ---------------------------------------------------------------- Claude = a calm glowing cursor */
const ClaudeCursor: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const active = speaking("cla", t);
  const pulse = 0.5 + 0.5 * Math.sin(f * 0.18);
  const a = active ? 0.9 : 0.4;
  return (
    <g transform="translate(560 1110)">
      <circle cx={0} cy={0} r={26 + (active ? pulse * 8 : 0)} fill={GOLD} opacity={0.16 * (active ? 1 : 0.5)} />
      <rect x={-5} y={-30} width={10} height={60} rx={4} fill={GOLD} opacity={active ? (Math.floor(f / 10) % 2 ? 1 : 0.5) : a * 0.6} />
    </g>
  );
};

/* ---------------------------------------------------------------- caption band */
const Caption: React.FC<{ t: number }> = ({ t }) => {
  if (t > 36.5) return null;                       // clear the band before the outro
  const b = beatAt(t); if (!b) return null;
  const k = sease(clamp((t - (b.start - 0.15)) / 0.3)) * (1 - sease(clamp((t - (b.end + 0.45)) / 0.3)));
  if (k <= 0.01) return null;
  const col = b.sp === "dev" ? DEVCOL : CLACOL;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1200, textAlign: "center", opacity: k }}>
      <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 26, letterSpacing: 4, color: col, opacity: 0.85, marginBottom: 10 }}>{b.sp === "dev" ? "YOU" : "CLAUDE"}</div>
      <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 58, lineHeight: 1.12, color: "#fff", textShadow: `0 3px 0 rgba(10,8,20,0.6), 0 0 26px ${col}66`, transform: `scale(${0.96 + 0.04 * k})` }}>{b.cap}</div>
    </div>
  );
};

export const DearShort: React.FC = () => {
  useMont();
  const f = useCurrentFrame();
  const t = f / 24;
  // dev expression arc
  const expr = t > 32 ? "neutral" : t > 29.6 ? "worried" : t > 22.9 ? "sad" : t > 4.8 ? "shock" : "neutral";
  const devPose: Pose = poseAt(t, [
    [0, { ...POSES.stand(), armL: [-30, 50], armR: [30, -50] }],
    [4.8, { ...POSES.stand(), armL: [-44, 70], armR: [44, -70] }],   // hands up in panic
    [10, { ...POSES.stand(), armL: [-24, 40], armR: [24, -40] }],
  ], 0.5);
  const outro = clamp((t - 36.9) / 0.5);
  return (
    <AbsoluteFill style={{ background: "#0b1024", overflow: "hidden" }}>
      {/* vertical night gradient + vignette */}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #0a0d20 0%, #121636 55%, #1a1430 100%)" }} />
      <svg style={{ position: "absolute", inset: 0 }} width={1080} height={1920}>
        <RimDefs />
        {/* faint scrolling code in the far background */}
        <g opacity={0.05} fontFamily={MONO} fontSize={26} fill="#9fc4ff">
          {Array.from({ length: 22 }, (_, i) => <text key={i} x={30 + (i % 2) * 540} y={((i * 90 + f * 0.6) % 1980) - 30}>{"const x = await claude(req) // 0x" + (i * 7).toString(16)}</text>)}
        </g>
        {/* bokeh */}
        {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={random(`bx${i}`) * 1080} cy={random(`by${i}`) * 1920} r={14 + random(`br${i}`) * 40} fill={i % 3 ? "#ffcf86" : "#9fc4ff"} opacity={0.05 + 0.04 * Math.sin(f * 0.04 + i)} />)}
        {/* the screen */}
        <Screen f={f} t={t} />
        {/* screen glow spilling down onto the dev */}
        <ellipse cx={540} cy={1150} rx={520} ry={220} fill="#2a3f6a" opacity={0.3} style={{ filter: "blur(30px)" }} />
        <ClaudeCursor f={f} t={t} />
        {/* the dev, head & shoulders, backlit, looking up at the screen */}
        <g>
          <CineMan rim={speaking("dev", t) ? "rimWarmCloseR" : "rimCoolL"} id="dev" x={540} y={2070} scale={1.18} frame={f} cfg={DEV} seed={1}
            turn={0} expr={expr as any} look={{ x: 0.05, y: -0.75 }} talk={speaking("dev", t) ? 0.7 : 0} alive={0.4} pose={devPose} />
        </g>
      </svg>
      {/* channel tag */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 54, textAlign: "center", fontFamily: MONT, fontWeight: 900, fontSize: 30, letterSpacing: 6, color: "#d8e2f4", opacity: 0.8 }}>DEAR CLAUDE</div>
      <Caption t={t} />
      {/* outro call to action */}
      {t > 36.9 && <div style={{ position: "absolute", left: 50, right: 50, top: 1190, textAlign: "center", opacity: outro }}>
        <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 60, lineHeight: 1.1, color: "#fff", textShadow: `0 0 30px ${RED}77` }}>What got into <span style={{ color: RED }}>YOUR</span> database?</div>
        <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 40, marginTop: 20, color: GOLD }}>Tell me below 👇</div>
      </div>}
      {/* grade: vignette + grain */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 48%, rgba(6,4,14,0.6) 100%)" }} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: sease(clamp((t - (END - 0.3)) / 0.3)) }} />
    </AbsoluteFill>
  );
};
