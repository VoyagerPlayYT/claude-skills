/* Dear Claude — horizontal long-form tutorial engine (1920x1080, 24fps).
   Config-driven: a timeline of segments (each tied to a narration chunk) renders a terminal, code that types in,
   chapter cards, bad/good splits, the 3-layer model, and the pixel Claude presenter. inputProps = projects/<slug>/long.json */
import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { useMont, MONT, GOLD } from "../../cine/CineTest";
import { ClaudeSprite } from "./ep";

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sease = (k: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(k));
const eob = (k: number, o = 1.6) => { const c = o + 1, x = clamp(k) - 1; return 1 + c * x * x * x + o * x * x; };
const MONO = "'Consolas', 'Courier New', monospace";
const GREEN = "#7CF29A", RED = "#FF6A5A", CODE = "#d6dcea", DIM = "#8aa0c8", BLUE = "#8CC8FF";

type Part = [string, string];
type Seg = {
  start: number; dur: number;
  type: "hook" | "model" | "title" | "code" | "split" | "point" | "outro";
  text?: string; sub?: string; num?: string; title?: string;
  file?: string; lines?: Part[][];
  blocks?: { label: string; color: string }[];
  left?: { label: string; lines: Part[][] }; right?: { label: string; lines: Part[][] };
};
export type Long = { part: string; total: number; segments: Seg[] };

/* ---- terminal window showing code that types in over the segment ---- */
const CodeRow: React.FC<{ txt: Part[]; y: number; size: number; reveal: number }> = ({ txt, y, size, reveal }) => {
  let cx = 70; const total = txt.reduce((a, [s]) => a + s.length, 0); let shown = Math.ceil(total * reveal);
  return <g>{txt.map(([s, c], i) => { const take = Math.max(0, Math.min(s.length, shown)); shown -= s.length; const el = <text key={i} x={cx} y={y} fontFamily={MONO} fontWeight={700} fontSize={size} fill={c}>{s.slice(0, take)}</text>; cx += s.length * size * 0.56; return el; })}</g>;
};
const Terminal: React.FC<{ f: number; x: number; y: number; w: number; h: number; file: string; lines: Part[][]; k: number }> = ({ f, x, y, w, h, file, lines, k }) => {
  const size = 34, rowH = 54;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={18} fill="#0a0e1c" stroke="#23324f" strokeWidth={5} />
      <rect x={x} y={y} width={w} height={46} rx={18} fill="#14203a" />
      {[0, 1, 2].map((i) => <circle key={i} cx={x + 34 + i * 30} cy={y + 23} r={8} fill={["#ff5f57", "#febc2e", "#28c840"][i]} />)}
      <text x={x + w / 2} y={y + 31} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={22} fill="#5b6b86">{file}</text>
      <g transform={`translate(${x} ${y + 90})`}>
        {lines.map((ln, i) => {
          const per = 1 / Math.max(1, lines.length);
          const rv = clamp((k - i * per) / per);
          if (rv <= 0) return null;
          const cursor = rv < 1 && Math.floor(f / 6) % 2 === 0;
          return <g key={i}><CodeRow txt={ln} y={i * rowH} size={size} reveal={rv} />{cursor && <rect x={70 + ln.reduce((a, [s]) => a + s.length, 0) * size * 0.56 * rv} y={i * rowH - size + 6} width={12} height={size} fill={GOLD} opacity={0.8} />}</g>;
        })}
      </g>
    </g>
  );
};

const Panel: React.FC<{ x: number; y: number; w: number; h: number; label: string; color: string; lines: Part[][]; f: number; k: number }> = ({ x, y, w, h, label, color, lines, f, k }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={16} fill={color === GREEN ? "#0d1a12" : "#1a0f14"} stroke={color} strokeWidth={4} />
    <text x={x + 28} y={y + 52} fontFamily={MONT} fontWeight={900} fontSize={30} fill={color} letterSpacing={1}>{label}</text>
    <g transform={`translate(${x} ${y + 92})`}>{lines.map((ln, i) => <CodeRow key={i} txt={ln} y={i * 48} size={28} reveal={clamp((k - 0.2) * 2 - i * 0.1)} />)}</g>
  </g>
);

/* ---- the stage renders the active segment ---- */
const Stage: React.FC<{ seg: Seg; t: number; f: number }> = ({ seg, t, f }) => {
  const lt = t - seg.start, k = clamp(lt / Math.max(0.6, seg.dur - 0.3));
  const inK = sease(clamp(lt / 0.4));
  if (seg.type === "title") return (
    <g opacity={inK}>
      <text x={960} y={430} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={260} fill={GOLD} opacity={0.22}>{seg.num}</text>
      <text x={960} y={560} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={96} fill="#fff" transform={`scale(${0.9 + 0.1 * eob(clamp(lt / 0.4))})`} style={{ transformBox: "fill-box", transformOrigin: "center" } as any}>{seg.title}</text>
      <rect x={960 - 220 * sease(clamp(lt / 0.5))} y={620} width={440 * sease(clamp(lt / 0.5))} height={5} fill={GOLD} />
    </g>
  );
  if (seg.type === "model") return (
    <g opacity={inK}>
      {(seg.blocks || []).map((b, i, arr) => {
        const n = arr.length, gap = 60, bw = (1560 - gap * (n - 1)) / n, bx = 180 + i * (bw + gap);
        const a = sease(clamp((lt - i * 0.25) / 0.4));
        return <g key={i} opacity={a} transform={`translate(0 ${(1 - a) * 30})`}>
          <rect x={bx} y={430} width={bw} height={200} rx={20} fill="#121a2e" stroke={b.color} strokeWidth={4} />
          <rect x={bx} y={430} width={bw} height={200} rx={20} fill={b.color} opacity={0.08} />
          <text x={bx + bw / 2} y={548} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={40} fill={b.color}>{b.label}</text>
        </g>;
      })}
      {seg.text && <text x={960} y={760} textAnchor="middle" fontFamily={MONT} fontWeight={800} fontSize={40} fill="#fff" opacity={sease(clamp((lt - 0.5) / 0.5))}>{seg.text}</text>}
    </g>
  );
  if (seg.type === "code") return <g opacity={inK}><Terminal f={f} x={200} y={240} w={1520} h={620} file={seg.file || "claude"} lines={seg.lines || []} k={k} /></g>;
  if (seg.type === "split") return (
    <g opacity={inK}>
      <Panel x={160} y={280} w={760} h={520} label={seg.left!.label} color={RED} lines={seg.left!.lines} f={f} k={k} />
      <Panel x={1000} y={280} w={760} h={520} label={seg.right!.label} color={GREEN} lines={seg.right!.lines} f={f} k={clamp(k - 0.25)} />
      <text x={960} y={560} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={54} fill={GOLD}>→</text>
    </g>
  );
  // hook / point / outro
  return (
    <g opacity={inK}>
      {seg.sub && <text x={960} y={400} textAnchor="middle" fontFamily={MONT} fontWeight={800} fontSize={34} letterSpacing={3} fill={GOLD} opacity={0.9}>{seg.sub}</text>}
      {(seg.text || "").split("|").map((line, i, arr) => (
        <text key={i} x={960} y={520 + i * 92 - (arr.length - 1) * 46} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={seg.type === "outro" ? 66 : 72} fill="#fff" style={{ transform: `scale(${0.94 + 0.06 * inK})` }}>{line}</text>
      ))}
    </g>
  );
};

export const DearLong: React.FC<Long> = ({ part, total, segments }) => {
  useMont();
  const f = useCurrentFrame();
  const t = f / 24;
  let idx = 0;
  for (let i = 0; i < segments.length; i++) if (t >= segments[i].start - 0.001) idx = i;
  const seg = segments[idx];
  const working = seg.type === "code" || seg.type === "split";
  return (
    <AbsoluteFill style={{ background: "#0b1024", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, #0a0d20 0%, #121636 55%, #1a1430 100%)" }} />
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}>
        <g opacity={0.045} fontFamily={MONO} fontSize={26} fill={BLUE}>
          {Array.from({ length: 16 }, (_, i) => <text key={i} x={40 + (i % 2) * 1000} y={((i * 120 + f * 0.5) % 1120) - 30}>{"claude> " + ["skills", "CLAUDE.md", "plan", "subagent", "mcp", "hook"][i % 6] + " ready // 0x" + (i * 9).toString(16)}</text>)}
        </g>
        {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={random(`bx${i}`) * 1920} cy={random(`by${i}`) * 1080} r={16 + random(`br${i}`) * 44} fill={i % 3 ? "#ffcf86" : "#9fc4ff"} opacity={0.04 + 0.03 * Math.sin(f * 0.04 + i)} />)}
        <Stage seg={seg} t={t} f={f} />
        {/* pixel Claude presenter, bottom-right, smaller */}
        <ClaudeSprite x={1760} y={940} s={0.62} f={f} active working={working} />
      </svg>
      {/* top bar */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 36, display: "flex", justifyContent: "center", gap: 18, alignItems: "center", fontFamily: MONT, fontWeight: 900, letterSpacing: 6, color: "#d8e2f4", opacity: 0.82 }}>
        <span style={{ fontSize: 30 }}>DEAR CLAUDE</span>
        <span style={{ fontSize: 22, color: GOLD, letterSpacing: 2, border: `2px solid ${GOLD}66`, borderRadius: 8, padding: "4px 12px" }}>{part}</span>
      </div>
      {/* letterbox + grade */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 40, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 40, background: "#000" }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(6,4,14,0.55) 100%)" }} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: sease(clamp((t - (total - 0.4)) / 0.4)) }} />
    </AbsoluteFill>
  );
};
