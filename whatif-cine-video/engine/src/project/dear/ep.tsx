/* Dear Claude — reusable vertical Short engine (1080x1920, 24fps).
   Claude is an original friendly glowing helper sprite (NOT a brand logo) who FIXES the problem live on screen:
   red broken code gets struck out and rewritten green, a metric flips from bad->good.
   One component for the whole series; each episode is a config object passed as inputProps (projects/<slug>/ep.json). */
import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { useMont, MONT, GOLD, RimDefs, CineMan } from "../../cine/CineTest";
import { POSES, poseAt, Pose, CharCfg } from "../../char/Stickman";

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sease = (k: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(k));
const eob = (k: number, o = 1.6) => { const c = o + 1, x = clamp(k) - 1; return 1 + c * x * x * x + o * x * x; };
const MONO = "'Consolas', 'Courier New', monospace";
const DEVCOL = "#F2A24A", CLACOL = "#FFC14E", GREEN = "#7CF29A", RED = "#FF6A5A";
const DEV: CharCfg = { body: "hoodie", color: "#CC7A36", pants: "#201d27", acc: [] };

/* ---- episode config (inputProps) ---- */
type Beat = { sp: "dev" | "cla"; start: number; end: number; cap: string };
type Part = [string, string];
type Line = { bad: Part[]; good: Part[]; tag: string };
export type Ep = {
  slug: string; total: number; fixAt: number;
  metric?: { label: string; from: string; to: string };
  lines: Line[];
  beats: Beat[];
};

const speaking = (beats: Beat[], sp: "dev" | "cla", t: number) => beats.some((b) => b.sp === sp && t >= b.start && t <= b.end);
const beatAt = (beats: Beat[], t: number) => { for (let k = beats.length - 1; k >= 0; k--) if (t >= beats[k].start - 0.2) return beats[k]; return null; };

/* ---------------------------------------------------------------- Claude: a retro pixel-art helper creature (orange invader) */
export const CLAUDE_ORANGE = "#D4774E", CLAUDE_EYE = "#F6ECDD";
export const ClaudeSprite: React.FC<{ x: number; y: number; s: number; f: number; active: boolean; working?: boolean }> = ({ x, y, s, f, active, working }) => {
  const bob = Math.sin(f * 0.12) * 6;
  const pulse = 0.5 + 0.5 * Math.sin(f * 0.2);
  const blink = Math.floor(f / 16) % 10 === 0;
  const eyeH = blink ? 10 : 58;
  const legJig = working ? Math.sin(f * 0.6) * 4 : 0;
  // pixel grid units ~ 22px each; creature ~ 300 wide x 300 tall, centered
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s})`} shapeRendering="crispEdges">
      <circle cx={0} cy={-6} r={120 + (active ? pulse * 16 : 0)} fill={GOLD} opacity={0.12 * (active ? 1.2 : 0.6)} />
      {/* main body */}
      <rect x={-110} y={-120} width={220} height={176} fill={CLAUDE_ORANGE} />
      {/* shoulders / side arms stepping out */}
      <rect x={-150} y={-66} width={300} height={66} fill={CLAUDE_ORANGE} />
      <rect x={-150} y={-44} width={44} height={66} fill={CLAUDE_ORANGE} />
      <rect x={106} y={-44} width={44} height={66} fill={CLAUDE_ORANGE} />
      {/* eyes (cut-out light slots) */}
      <rect x={-64} y={-86} width={28} height={eyeH} fill={CLAUDE_EYE} />
      <rect x={36} y={-86} width={28} height={eyeH} fill={CLAUDE_EYE} />
      {/* legs */}
      {[-84, -36, 28, 76].map((lx, i) => <rect key={i} x={lx} y={56 + (i % 2 ? legJig : -legJig)} width={22} height={54} fill={CLAUDE_ORANGE} />)}
      {/* antenna / typing cursor */}
      <rect x={-6} y={-150} width={12} height={30} fill={CLAUDE_ORANGE} opacity={active ? (Math.floor(f / 10) % 2 ? 1 : 0.45) : 0.8} />
      {/* working: tiny tool sparkles */}
      {working && [0, 1, 2].map((i) => { const a = f * 0.1 + i * 2.1; return <g key={i} transform={`translate(${Math.cos(a) * 150} ${Math.sin(a) * 110})`}><path d="M 0 -9 L 3 -3 L 9 0 L 3 3 L 0 9 L -3 3 L -9 0 L -3 -3 Z" fill="#fff3d0" opacity={0.85} /></g>; })}
    </g>
  );
};

/* ---------------------------------------------------------------- the terminal screen (config-driven problem -> live fix) */
const Row: React.FC<{ txt: Part[]; y: number; size?: number; strike?: number; reveal?: number }> = ({ txt, y, size = 29, strike = 0, reveal = 1 }) => {
  let cx = 96; const width = txt.reduce((a, [s]) => a + s.length * size * 0.56, 0);
  return (
    <g>
      <g clipPath={reveal < 1 ? undefined : undefined}>{txt.map(([s, c], i) => { const el = <text key={i} x={cx} y={y} fontFamily={MONO} fontWeight={700} fontSize={size} fill={c} opacity={reveal >= 1 ? 1 : (cx < 96 + width * reveal ? 1 : 0)}>{s}</text>; cx += s.length * size * 0.56; return el; })}</g>
      {strike > 0 && <line x1={90} y1={y - 9} x2={90 + width * strike} y2={y - 9} stroke={RED} strokeWidth={4} />}
    </g>
  );
};
const Screen: React.FC<{ f: number; t: number; ep: Ep }> = ({ f, t, ep }) => {
  const fix = ep.fixAt;
  const metricFixed = t > fix + 1.0;
  return (
    <g>
      {/* monitor frame */}
      <rect x={60} y={150} width={960} height={900} rx={22} fill="#0a0e1c" stroke="#23324f" strokeWidth={6} />
      <rect x={60} y={150} width={960} height={54} rx={22} fill="#14203a" />
      {[0, 1, 2].map((i) => <circle key={i} cx={100 + i * 34} cy={177} r={9} fill={["#ff5f57", "#febc2e", "#28c840"][i]} />)}
      <text x={540} y={186} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={24} fill="#5b6b86">{ep.slug} — zsh</text>

      {/* the big metric */}
      {ep.metric && <g>
        <text x={540} y={290} textAnchor="middle" fontFamily={MONT} fontWeight={800} fontSize={30} letterSpacing={2} fill="#8aa0c8">{ep.metric.label}</text>
        <g opacity={metricFixed ? 0 : 1}>
          <text x={540} y={400} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={110} fill={RED}>{ep.metric.from}</text>
        </g>
        {metricFixed && <g transform={`scale(${0.7 + 0.3 * eob(clamp((t - fix - 1.0) / 0.4))})`} style={{ transformBox: "fill-box", transformOrigin: "center" } as any}>
          <text x={540} y={400} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={110} fill={GREEN}>{ep.metric.to}</text>
        </g>}
      </g>}

      {/* the incriminating lines, rewritten green on the fix */}
      {ep.lines.map((ln, i) => {
        const y = (ep.metric ? 500 : 360) + i * 150;
        const tFix = fix + 0.4 + i * 0.6;                 // when Claude rewrites this line
        const strike = sease(clamp((t - tFix) / 0.3));
        const done = t > tFix + 0.35;
        const reveal = sease(clamp((t - tFix - 0.35) / 0.4));
        const col = done ? GREEN : RED;
        return (
          <g key={i}>
            <rect x={70} y={y - 42} width={940} height={100} rx={12} fill={done ? "#0d1a12" : "#1a0f14"} stroke={col} strokeWidth={3} opacity={0.9} />
            {!done ? <Row txt={ln.bad} y={y + 4} strike={strike} /> : <Row txt={ln.good} y={y + 4} reveal={reveal} />}
            <text x={990} y={y + 42} textAnchor="end" fontFamily={MONT} fontWeight={800} fontSize={21} fill={done ? GREEN : RED} letterSpacing={1}>{done ? "FIXED" : ln.tag}</text>
          </g>
        );
      })}

      {/* Claude's sweep of light across the screen as it fixes */}
      {t > fix && t < fix + 2.6 && (() => { const p = clamp((t - fix) / 2.0); return <rect x={66} y={156} width={948} height={888} rx={20} fill="url(#claudeBody)" opacity={0.12 * Math.sin(p * Math.PI)} />; })()}
      <rect x={60} y={150} width={960} height={900} rx={22} fill="none" stroke="#2a3a5a" strokeWidth={6} />
    </g>
  );
};

/* ---------------------------------------------------------------- caption */
const Caption: React.FC<{ beats: Beat[]; t: number; cutAt: number }> = ({ beats, t, cutAt }) => {
  if (t > cutAt) return null;
  const b = beatAt(beats, t); if (!b) return null;
  const k = sease(clamp((t - (b.start - 0.15)) / 0.3)) * (1 - sease(clamp((t - (b.end + 0.45)) / 0.3)));
  if (k <= 0.01) return null;
  const col = b.sp === "dev" ? DEVCOL : CLACOL;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1205, textAlign: "center", opacity: k }}>
      <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 26, letterSpacing: 4, color: col, opacity: 0.85, marginBottom: 10 }}>{b.sp === "dev" ? "YOU" : "CLAUDE"}</div>
      <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 56, lineHeight: 1.12, color: "#fff", textShadow: `0 3px 0 rgba(10,8,20,0.6), 0 0 26px ${col}66`, transform: `scale(${0.96 + 0.04 * k})` }}>{b.cap}</div>
    </div>
  );
};

/* ---------------------------------------------------------------- the episode */
export const DearEp: React.FC<Ep> = (ep) => {
  useMont();
  const f = useCurrentFrame();
  const t = f / 24;
  const fixing = t > ep.fixAt && t < ep.fixAt + 3.0;
  const devSpeak = speaking(ep.beats, "dev", t), claSpeak = speaking(ep.beats, "cla", t);
  const expr = t > ep.fixAt + 1.2 ? "happy" : t > ep.fixAt ? "neutral" : devSpeak && t < ep.fixAt ? "shock" : "worried";
  const devPose: Pose = poseAt(t, [
    [0, { ...POSES.stand(), armL: [-30, 50], armR: [30, -50] }],
    [1.0, { ...POSES.stand(), armL: [-42, 66], armR: [42, -66] }],
    [ep.fixAt + 1.2, { ...POSES.stand(), armL: [-26, 44], armR: [26, -44] }],
  ], 0.5);
  // Claude sprite rises toward the screen while fixing, else idles bottom-right
  const claIdleY = 1760, claFixY = 760;
  const claY = ep.fixAt ? claIdleY + (claFixY - claIdleY) * sease(clamp((t - (ep.fixAt - 0.4)) / 0.6)) * (t < ep.fixAt + 3.2 ? 1 : 1 - sease(clamp((t - ep.fixAt - 3.2) / 0.6))) : claIdleY;
  const claX = 840 + 120 * sease(clamp((t - (ep.fixAt - 0.4)) / 0.6)) * (t < ep.fixAt + 3.2 ? 1 : 1 - sease(clamp((t - ep.fixAt - 3.2) / 0.6)));
  const claScale = 1.0 - 0.25 * sease(clamp((t - (ep.fixAt - 0.4)) / 0.6)) * (t < ep.fixAt + 3.2 ? 1 : 0);
  const outro = clamp((t - (ep.total - 2.0)) / 0.5);
  const END = ep.total;
  return (
    <AbsoluteFill style={{ background: "#0b1024", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #0a0d20 0%, #121636 55%, #1a1430 100%)" }} />
      <svg style={{ position: "absolute", inset: 0 }} width={1080} height={1920}>
        <RimDefs />
        <g opacity={0.05} fontFamily={MONO} fontSize={26} fill="#9fc4ff">
          {Array.from({ length: 22 }, (_, i) => <text key={i} x={30 + (i % 2) * 540} y={((i * 90 + f * 0.6) % 1980) - 30}>{"await claude.fix(bug) // 0x" + (i * 7).toString(16)}</text>)}
        </g>
        {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={random(`bx${i}`) * 1080} cy={random(`by${i}`) * 1920} r={14 + random(`br${i}`) * 40} fill={i % 3 ? "#ffcf86" : "#9fc4ff"} opacity={0.05 + 0.04 * Math.sin(f * 0.04 + i)} />)}
        <Screen f={f} t={t} ep={ep} />
        <ellipse cx={540} cy={1150} rx={520} ry={220} fill="#2a3f6a" opacity={0.3} style={{ filter: "blur(30px)" }} />
        {/* the dev, head & shoulders bottom-left, looking up */}
        <CineMan rim={devSpeak ? "rimWarmCloseR" : "rimCoolL"} id="dev" x={360} y={2090} scale={1.12} frame={f} cfg={DEV} seed={1}
          turn={0.15} expr={expr as any} look={{ x: 0.2, y: -0.7 }} talk={devSpeak ? 0.7 : 0} alive={0.4} pose={devPose} />
        {/* Claude the helper sprite */}
        <ClaudeSprite x={claX} y={claY} s={claScale} f={f} active={claSpeak || fixing} working={fixing} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 54, textAlign: "center", fontFamily: MONT, fontWeight: 900, fontSize: 30, letterSpacing: 6, color: "#d8e2f4", opacity: 0.8 }}>DEAR CLAUDE</div>
      <Caption beats={ep.beats} t={t} cutAt={END - 2.1} />
      {t > END - 2.0 && <div style={{ position: "absolute", left: 50, right: 50, top: 1200, textAlign: "center", opacity: outro }}>
        <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 56, lineHeight: 1.12, color: "#fff", textShadow: `0 0 30px ${GOLD}77` }}>Claude fixed it in <span style={{ color: GREEN }}>seconds</span>.</div>
        <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 38, marginTop: 18, color: GOLD }}>Follow for more 👇</div>
      </div>}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 48%, rgba(6,4,14,0.6) 100%)" }} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: sease(clamp((t - (END - 0.3)) / 0.3)) }} />
    </AbsoluteFill>
  );
};
