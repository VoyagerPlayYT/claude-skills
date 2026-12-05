/* Baked backgrounds for the "cine" style: clean soft gradients, warm practical light, detailed props. */
import React from "react";
import { Grad, RGrad, rnd, shade } from "../v2/bake/kit";

const X0 = -480, Y0 = -270, W = 2880, H = 1620;

/* ---------------------------------------------------------- evening kitchen */
const Jar: React.FC<{ x: number; y: number; c: string; h?: number }> = ({ x, y, c, h = 46 }) => (
  <g><rect x={x - 14} y={y - h} width={28} height={h} rx={6} fill={c} opacity={0.9} /><rect x={x - 15} y={y - h - 8} width={30} height={10} rx={3} fill="#6b4a33" /><rect x={x - 9} y={y - h + 8} width={5} height={h - 16} rx={2} fill="#fff" opacity={0.25} /></g>
);
export const cine_kitchen_bg = () => (
  <g>
    <defs>
      <Grad id="ckwall" stops={[[0, "#6e4a3c"], [0.55, "#9a6a4e"], [1, "#7a523f"]]} />
      <Grad id="ckwall2" x2={1} y2={0} stops={[[0, "#000", 0.35], [0.45, "#000", 0], [1, "#000", 0.4]]} />
      <Grad id="cksky" stops={[[0, "#4b3f74"], [0.45, "#a3678a"], [0.75, "#e79a7e"], [1, "#f6c58e"]]} />
      <Grad id="ckfloor" stops={[[0, "#4a3029"], [1, "#2b1b18"]]} />
      <RGrad id="ckglow" cx={0.5} cy={0.45} r={0.5} stops={[[0, "#ffcf8a", 0.55], [1, "#ffcf8a", 0]]} />
      <Grad id="ckfridge" x2={1} y2={0} stops={[[0, "#c9c2b6"], [0.7, "#a59e94"], [1, "#7d776f"]]} />
    </defs>
    <rect x={X0} y={Y0} width={W} height={H} fill="url(#ckwall)" />
    {/* tiles behind the counter */}
    {Array.from({ length: 34 * 5 }, (_, k) => { const c = k % 34, r = Math.floor(k / 34); return <rect key={k} x={-200 + c * 62 + (r % 2) * 31} y={560 + r * 34} width={58} height={30} rx={3} fill="#c8a07c" opacity={0.18 + rnd(k, 3) * 0.08} />; })}
    {/* window with sunset */}
    <rect x={640} y={150} width={640} height={400} fill="url(#cksky)" />
    <circle cx={1080} cy={470} r={60} fill="#ffe2a8" opacity={0.95} filter="url(#soft14)" />
    {Array.from({ length: 14 }, (_, i) => { const w = 40 + rnd(i, 2) * 50, h = 60 + rnd(i, 3) * 140; return <rect key={i} x={640 + i * 48} y={550 - h} width={w} height={h} fill="#5a3f62" opacity={0.85} />; })}
    {[[760, 230, 1], [1010, 300, 2]].map(([x, y, s], i) => <ellipse key={i} cx={x} cy={y} rx={110} ry={18} fill="#f3b3a0" opacity={0.5} filter="url(#soft6)" />)}
    <rect x={630} y={140} width={660} height={420} fill="none" stroke="#e9dccb" strokeWidth={22} />
    <rect x={954} y={150} width={12} height={400} fill="#e9dccb" /><rect x={640} y={345} width={640} height={10} fill="#e9dccb" />
    <rect x={600} y={555} width={720} height={26} rx={6} fill="#d9c8b3" />
    <path d="M 610 140 Q 560 360 600 560 L 640 560 L 640 140 Z" fill="#b3483f" opacity={0.85} /><path d="M 1310 140 Q 1360 360 1320 560 L 1280 560 L 1280 140 Z" fill="#b3483f" opacity={0.85} />
    {/* sunlight from the window onto the wall */}
    <path d="M 640 560 L 1280 560 L 1500 1020 L 420 1020 Z" fill="#ffb27a" opacity={0.12} filter="url(#soft30)" />
    {/* upper cabinets left + shelf with jars right */}
    {[-420, -140].map((x, i) => <g key={i}><rect x={x} y={90} width={260} height={300} rx={8} fill="#5d3e31" /><rect x={x + 16} y={106} width={228} height={268} rx={6} fill="#6c4a3a" /><circle cx={x + 230} cy={240} r={8} fill="#d9b98a" /></g>)}
    <rect x={1460} y={330} width={520} height={18} rx={4} fill="#5d3e31" />
    {[1500, 1560, 1620, 1700, 1780, 1860, 1930].map((x, i) => <Jar key={i} x={x} y={330} c={["#d98a3c", "#7aa36a", "#e8c45a", "#b05a4a", "#8fb4cc", "#e0a07a", "#9a7ad0"][i]} h={36 + (i % 3) * 14} />)}
    <rect x={1460} y={180} width={520} height={18} rx={4} fill="#5d3e31" />
    {Array.from({ length: 9 }, (_, i) => <rect key={i} x={1490 + i * 40} y={110 - (i % 3) * 10} width={30} height={70 + (i % 3) * 10} rx={3} fill={["#7a4a3a", "#3e5a6e", "#a37a3f", "#5a3f62"][i % 4]} />)}
    <g transform="translate(1800 120)"><circle r={48} fill="#e9dccb" /><circle r={40} fill="#f6efe3" /><line x1={0} y1={0} x2={0} y2={-28} stroke="#2a1d1a" strokeWidth={6} strokeLinecap="round" /><line x1={0} y1={0} x2={22} y2={10} stroke="#2a1d1a" strokeWidth={5} strokeLinecap="round" /></g>
    {/* fridge with magnets */}
    <rect x={-440} y={380} width={300} height={640} rx={18} fill="url(#ckfridge)" />
    <rect x={-440} y={600} width={300} height={8} fill="#6d675f" /><rect x={-170} y={450} width={10} height={110} rx={4} fill="#7d776f" /><rect x={-170} y={640} width={10} height={160} rx={4} fill="#7d776f" />
    {[[-400, 440, "#e85a6b"], [-330, 470, "#f2c14e"], [-380, 520, "#7aa36a"]].map(([x, y, c], i) => <rect key={i} x={x as number} y={y as number} width={46} height={36} rx={4} fill={c as string} transform={`rotate(${(i - 1) * 6} ${x} ${y})`} />)}
    <rect x={-300} y={660} width={90} height={110} fill="#f3ede2" transform="rotate(4 -300 660)" />
    {/* counter + stove */}
    <rect x={-140} y={640} width={2400} height={380} fill="#4a3127" />
    <rect x={-150} y={620} width={2420} height={30} rx={6} fill="#cbb79c" />
    {Array.from({ length: 9 }, (_, i) => <g key={i}><rect x={-120 + i * 260} y={680} width={230} height={300} rx={8} fill="#563a2e" /><rect x={-120 + i * 260 + 95} y={700} width={40} height={8} rx={4} fill="#c9a77a" /></g>)}
    <rect x={180} y={560} width={300} height={70} rx={8} fill="#2e2a2a" /><ellipse cx={260} cy={572} rx={46} ry={10} fill="#1a1717" /><ellipse cx={400} cy={572} rx={46} ry={10} fill="#1a1717" />
    <g transform="translate(270 560)"><path d="M -40 0 Q -46 -70 0 -76 Q 46 -70 40 0 Z" fill="#d9573f" /><path d="M 38 -40 Q 70 -46 74 -70" stroke="#d9573f" strokeWidth={10} fill="none" /><rect x={-10} y={-90} width={20} height={14} rx={4} fill="#2a1d1a" /></g>
    {/* floor */}
    <rect x={X0} y={1010} width={W} height={400} fill="url(#ckfloor)" />
    {Array.from({ length: 30 }, (_, i) => <rect key={i} x={X0 + i * 100} y={1010} width={3} height={400} fill="#000" opacity={0.18} />)}
    {/* wall vignette & warm lamp pool */}
    <rect x={X0} y={Y0} width={W} height={H} fill="url(#ckwall2)" />
    <rect x={300} y={-200} width={1700} height={1300} fill="url(#ckglow)" />
  </g>
);
export const cine_kitchen_table = () => (
  <g>
    <defs><Grad id="cktable" stops={[[0, "#a8714c"], [1, "#7a4c33"]]} /></defs>
    <ellipse cx={1330} cy={1150} rx={620} ry={40} fill="#000" opacity={0.35} filter="url(#soft14)" />
    <rect x={760} y={800} width={1160} height={40} rx={8} fill="url(#cktable)" />
    <rect x={760} y={836} width={1160} height={16} fill="#5e3a27" />
    {[800, 1860].map((x) => <rect key={x} x={x} y={850} width={30} height={320} fill="#5e3a27" />)}
    <ellipse cx={1050} cy={796} rx={70} ry={12} fill="#efe6d8" /><rect x={1020} y={760} width={50} height={36} rx={8} fill="#efe6d8" /><path d="M 1068 770 q 22 4 0 20" stroke="#efe6d8" strokeWidth={7} fill="none" />
  </g>
);

/* ---------------------------------------------------------- night street */
export const cine_street_bg = () => (
  <g>
    <defs>
      <Grad id="csky" stops={[[0, "#0d0f26"], [0.5, "#1e1d45"], [0.85, "#40305e"], [1, "#6a4570"]]} />
      <Grad id="croad" stops={[[0, "#26233a"], [1, "#121120"]]} />
    </defs>
    <rect x={X0} y={Y0} width={W} height={H} fill="url(#csky)" />
    {Array.from({ length: 160 }, (_, i) => <circle key={i} cx={X0 + rnd(i, 1) * W} cy={Y0 + rnd(i, 2) * 700} r={1 + rnd(i, 3) * 2} fill="#fff" opacity={0.2 + rnd(i, 4) * 0.6} />)}
    <circle cx={1650} cy={60} r={60} fill="#fff4dc" /><circle cx={1650} cy={60} r={160} fill="#c9b6ff" opacity={0.12} filter="url(#soft30)" />
    {/* far skyline */}
    {Array.from({ length: 34 }, (_, i) => { const w = 80 + rnd(i, 5) * 120, h = 220 + rnd(i, 6) * 380; return <rect key={i} x={X0 + i * 88} y={700 - h} width={w} height={h + 200} fill="#2a2648" opacity={0.9} />; })}
    {Array.from({ length: 220 }, (_, i) => <rect key={i} x={X0 + rnd(i, 7) * W} y={360 + rnd(i, 8) * 320} width={8} height={11} fill="#ffcf7a" opacity={rnd(i, 9) < 0.5 ? 0.55 : 0} />)}
    <rect x={X0} y={560} width={W} height={260} fill="#6a4570" opacity={0.25} filter="url(#soft30)" />
    {/* mid-row buildings */}
    {Array.from({ length: 9 }, (_, i) => {
      const x = X0 + 40 + i * 330, w = 300, h = 430 + rnd(i, 11) * 200, top = 780 - h, col = ["#3a2f55", "#43355e", "#352a4d", "#4a3a62"][i % 4];
      return (
        <g key={i}>
          <rect x={x} y={top} width={w} height={h + 20} fill={col} />
          <rect x={x - 6} y={top - 12} width={w + 12} height={16} fill={shade(col, 1.25)} />
          {Array.from({ length: 3 * Math.floor(h / 110) }, (_, k) => {
            const c = k % 3, r = Math.floor(k / 3), lit = rnd(k, i + 30) < 0.42;
            return <g key={k}><rect x={x + 30 + c * 92} y={top + 40 + r * 110} width={60} height={72} rx={3} fill={lit ? "#ffcf86" : "#221c38"} />{lit && <rect x={x + 30 + c * 92} y={top + 40 + r * 110} width={60} height={72} fill="#ffcf86" opacity={0.35} filter="url(#soft14)" />}</g>;
          })}
          {i % 3 === 1 && <g><rect x={x + 20} y={700} width={w - 40} height={80} fill="#5a2f3a" /><rect x={x + 20} y={690} width={w - 40} height={18} fill="#c2565e" /><rect x={x + 40} y={712} width={w - 80} height={60} fill="#ffd9a0" opacity={0.75} /></g>}
        </g>
      );
    })}
    {/* sidewalk + road */}
    <rect x={X0} y={780} width={W} height={60} fill="#3c3552" />
    <rect x={X0} y={836} width={W} height={10} fill="#5c5276" />
    <rect x={X0} y={846} width={W} height={600} fill="url(#croad)" />
    {Array.from({ length: 16 }, (_, i) => <rect key={i} x={X0 + 60 + i * 200} y={1010} width={110} height={10} rx={4} fill="#d9cfb5" opacity={0.5} />)}
    {/* wet reflections of the windows */}
    {Array.from({ length: 40 }, (_, i) => <rect key={i} x={X0 + rnd(i, 21) * W} y={880 + rnd(i, 22) * 120} width={10} height={60 + rnd(i, 23) * 60} fill="#ffcf86" opacity={0.12} filter="url(#soft6)" />)}
  </g>
);

export const CINE_SETS: Record<string, () => React.ReactNode> = { cine_kitchen_bg, cine_kitchen_table, cine_street_bg };
