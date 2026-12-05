/* Baked backgrounds for "Что если ты рос на 10 см каждый день?" — cine style: soft gradients, practical light, detailed props. */
import React from "react";
import { Grad, RGrad, rnd, shade, Plant, Shelf } from "../../v2/bake/kit";

const X0 = -480, Y0 = -270, W = 2880, H = 1620;
const full = (fill: string) => <rect x={X0} y={Y0} width={W} height={H} fill={fill} />;
const stars = (n: number, ymax: number, seed = 1) => Array.from({ length: n }, (_, i) => <circle key={i} cx={X0 + rnd(i, seed) * W} cy={Y0 + rnd(i, seed + 1) * (ymax - Y0)} r={0.8 + rnd(i, seed + 2) * 2.2} fill="#fff" opacity={0.15 + rnd(i, seed + 3) * 0.6} />);

/* panel block: windows grid, some lit */
const Block: React.FC<{ x: number; base: number; w: number; floors: number; fh: number; col: string; seed: number; lit?: number; win?: string }> = ({ x, base, w, floors, fh, col, seed, lit = 0.35, win = "#1d1a33" }) => {
  const top = base - floors * fh, cols = Math.max(3, Math.round(w / (fh * 0.9)));
  const cw = w / cols;
  return (
    <g>
      <rect x={x} y={top} width={w} height={floors * fh + 40} fill={col} />
      <rect x={x + w * 0.74} y={top} width={w * 0.26} height={floors * fh + 40} fill="#000" opacity={0.16} />
      <rect x={x - 6} y={top - 14} width={w + 12} height={16} fill={shade(col, 0.8)} />
      {Array.from({ length: floors * cols }, (_, k) => {
        const c = k % cols, r = Math.floor(k / cols), on = rnd(k, seed) < lit;
        const wx = x + c * cw + cw * 0.22, wy = top + r * fh + fh * 0.24, ww = cw * 0.56, wh = fh * 0.5;
        return <g key={k}><rect x={wx} y={wy} width={ww} height={wh} rx={2} fill={on ? (rnd(k, seed + 5) < 0.3 ? "#ffe2b0" : "#ffc978") : win} />{on && <rect x={wx - 4} y={wy - 4} width={ww + 8} height={wh + 8} fill="#ffcf86" opacity={0.25} filter="url(#soft6)" />}</g>;
      })}
    </g>
  );
};

/* ================================================================ NIGHT CITY (12-storey blocks) */
export const g_city_night = () => (
  <g>
    <defs>
      <Grad id="gcn_sky" stops={[[0, "#0b0d24"], [0.45, "#1d1c47"], [0.78, "#4a3466"], [1, "#7a4a6e"]]} />
      <RGrad id="gcn_glow" cx={0.5} cy={0.9} r={0.6} stops={[[0, "#ff9d6a", 0.35], [1, "#ff9d6a", 0]]} />
    </defs>
    {full("url(#gcn_sky)")}
    {stars(180, 500, 3)}
    <circle cx={1880} cy={40} r={56} fill="#fff4dc" /><circle cx={1880} cy={40} r={170} fill="#c9b6ff" opacity={0.14} filter="url(#soft30)" />
    <rect x={X0} y={Y0} width={W} height={H} fill="url(#gcn_glow)" />
    {Array.from({ length: 30 }, (_, i) => { const w = 90 + rnd(i, 5) * 140, h = 200 + rnd(i, 6) * 330; return <rect key={i} x={X0 + i * 100} y={980 - h} width={w} height={h + 300} fill="#2a2650" opacity={0.85} />; })}
    {Array.from({ length: 260 }, (_, i) => <rect key={i} x={X0 + rnd(i, 7) * W} y={560 + rnd(i, 8) * 420} width={7} height={10} fill="#ffcf7a" opacity={rnd(i, 9) < 0.45 ? 0.5 : 0} />)}
    <rect x={X0} y={820} width={W} height={260} fill="#7a4a6e" opacity={0.3} filter="url(#soft30)" />
    {[[-460, 360, 12, "#3b3358"], [-60, 300, 9, "#443a62"], [1450, 340, 12, "#3e355c"], [1840, 380, 10, "#463b64"], [2250, 300, 12, "#3a3157"]].map(([x, w, fl, c], i) => (
      <Block key={i} x={x as number} base={1170} w={w as number} floors={fl as number} fh={58} col={c as string} seed={i + 11} lit={0.32} />
    ))}
    <rect x={X0} y={1160} width={W} height={300} fill="#17142a" />
    {Array.from({ length: 30 }, (_, i) => <rect key={i} x={X0 + i * 100 + 20} y={1230} width={60} height={6} fill="#d9cfb5" opacity={0.25} />)}
  </g>
);
/* foreground blocks (transparent layer) to stand the giant BETWEEN buildings */
export const g_city_fg = () => (
  <g>
    <Block x={240} base={1190} w={380} floors={12} fh={60} col="#2f2848" seed={31} lit={0.4} />
    <Block x={1150} base={1190} w={330} floors={9} fh={60} col="#352c50" seed={32} lit={0.4} />
    <rect x={X0} y={1185} width={W} height={200} fill="#100e1e" />
  </g>
);

/* ================================================================ CORRIDOR with the doorframe */
export const g_corridor = () => (
  <g>
    <defs>
      <Grad id="gco_wall" stops={[[0, "#5b3f37"], [0.6, "#7c5848"], [1, "#5c4034"]]} />
      <RGrad id="gco_lamp" cx={0.28} cy={0.3} r={0.5} stops={[[0, "#ffcf8a", 0.5], [1, "#ffcf8a", 0]]} />
      <RGrad id="gco_kit" cx={0.5} cy={0.5} r={0.6} stops={[[0, "#ffe0a8"], [1, "#d98a52"]]} />
      <Grad id="gco_floor" stops={[[0, "#5a3a2a"], [1, "#2e1d16"]]} />
    </defs>
    {full("url(#gco_wall)")}
    {/* wallpaper stripes */}
    {Array.from({ length: 48 }, (_, i) => <rect key={i} x={X0 + i * 60} y={Y0} width={22} height={1270} fill="#000" opacity={0.06} />)}
    {/* wainscot */}
    <rect x={X0} y={690} width={W} height={320} fill="#4a3127" /><rect x={X0} y={680} width={W} height={18} fill="#8a634a" />
    {Array.from({ length: 16 }, (_, i) => <rect key={i} x={X0 + 40 + i * 190} y={730} width={150} height={240} rx={6} fill="none" stroke="#5e4033" strokeWidth={6} />)}
    {/* open kitchen doorway with warm light */}
    <rect x={1000} y={300} width={300} height={710} fill="url(#gco_kit)" />
    <rect x={1060} y={380} width={150} height={140} fill="#f6c58e" opacity={0.6} />
    <rect x={1000} y={300} width={300} height={710} fill="#000" opacity={0.08} />
    <path d="M 1000 1010 L 1300 1010 L 1500 1300 L 760 1300 Z" fill="#ffcf86" opacity={0.18} filter="url(#soft30)" />
    {/* frame (posts drawn bright, marks are live) */}
    <rect x={970} y={280} width={34} height={730} fill="#e9dccb" /><rect x={1296} y={280} width={34} height={730} fill="#e9dccb" /><rect x={970} y={270} width={360} height={36} fill="#e9dccb" />
    <rect x={1322} y={280} width={8} height={730} fill="#000" opacity={0.12} />
    {/* left: coat hooks + mirror + sconce */}
    <rect x={-60} y={380} width={300} height={22} rx={6} fill="#6b4a33" />
    {[0, 1, 2].map((i) => <g key={i}><circle cx={-20 + i * 110} cy={414} r={9} fill="#d9b98a" /><path d={`M ${-60 + i * 110} 420 Q ${-20 + i * 110} 400 ${20 + i * 110} 420 L ${30 + i * 110} 640 L ${-70 + i * 110} 640 Z`} fill={["#3e5a6e", "#8a3a3a", "#5a5a40"][i]} /></g>)}
    <ellipse cx={560} cy={460} rx={120} ry={170} fill="#7a5235" /><ellipse cx={560} cy={460} rx={100} ry={150} fill="#9fb2c6" opacity={0.75} /><path d="M 500 360 L 540 330 L 520 520 Z" fill="#fff" opacity={0.2} />
    <g transform="translate(330 420)"><rect x={-8} y={-10} width={16} height={40} fill="#3a2a20" /><path d="M -40 -10 L 40 -10 L 26 -60 L -26 -60 Z" fill="#f2d6a0" /><circle cx={0} cy={-36} r={70} fill="#ffcf86" opacity={0.4} filter="url(#soft14)" /></g>
    <rect x={X0} y={Y0} width={W} height={H} fill="url(#gco_lamp)" />
    {/* right: shoe rack + calendar */}
    <rect x={1600} y={900} width={420} height={110} fill="#4a3127" /><rect x={1590} y={890} width={440} height={16} fill="#8a634a" />
    {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={1650 + i * 80} cy={1004} rx={34} ry={12} fill={["#222", "#7a3a2a", "#334", "#a87a3a", "#222"][i]} />)}
    <rect x={1700} y={380} width={180} height={220} fill="#f3ede2" /><rect x={1700} y={380} width={180} height={50} fill="#c2565e" /><text x={1790} y={416} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={28} fill="#fff">МАРТ</text>
    {Array.from({ length: 20 }, (_, i) => <rect key={i} x={1714 + (i % 5) * 32} y={445 + Math.floor(i / 5) * 36} width={22} height={22} fill="#c9bfae" />)}
    <rect x={X0} y={1010} width={W} height={400} fill="url(#gco_floor)" />
    {Array.from({ length: 40 }, (_, i) => <rect key={i} x={X0 + i * 74} y={1010} width={3} height={400} fill="#000" opacity={0.2} />)}
    <rect x={X0} y={1006} width={W} height={10} fill="#3a2418" />
  </g>
);

/* ================================================================ BASKETBALL COURT at dusk */
export const g_court = () => (
  <g>
    <defs>
      <Grad id="gct_sky" stops={[[0, "#24204a"], [0.45, "#5b3f78"], [0.75, "#c06f7e"], [1, "#f0a777"]]} />
      <Grad id="gct_floor" stops={[[0, "#3a4458"], [1, "#1c2130"]]} />
    </defs>
    {full("url(#gct_sky)")}
    {stars(40, 200, 5)}
    {/* houses far */}
    {Array.from({ length: 14 }, (_, i) => { const x = X0 + i * 220, h = 200 + rnd(i, 3) * 180; return <g key={i}><rect x={x} y={860 - h} width={200} height={h + 100} fill={shade("#3a2f55", 0.9 + rnd(i, 4) * 0.2)} />{Array.from({ length: 8 }, (_, k) => <rect key={k} x={x + 24 + (k % 4) * 44} y={880 - h + Math.floor(k / 4) * 70} width={26} height={34} fill={rnd(k, i) < 0.4 ? "#ffcf86" : "#2a2444"} />)}</g>; })}
    {/* trees */}
    {Array.from({ length: 10 }, (_, i) => <g key={i}><circle cx={X0 + 80 + i * 310} cy={820} r={110 + rnd(i, 8) * 40} fill="#2c2a40" /><circle cx={X0 + 160 + i * 310} cy={840} r={90} fill="#262338" /></g>)}
    {/* chain-link fence */}
    <rect x={X0} y={560} width={W} height={440} fill="#000" opacity={0.08} />
    {Array.from({ length: 150 }, (_, i) => <line key={i} x1={X0 + i * 22} y1={560} x2={X0 + i * 22 + 220} y2={1000} stroke="#9aa0b8" strokeWidth={1.4} opacity={0.35} />)}
    {Array.from({ length: 150 }, (_, i) => <line key={"b" + i} x1={X0 + i * 22} y1={560} x2={X0 + i * 22 - 220} y2={1000} stroke="#9aa0b8" strokeWidth={1.4} opacity={0.35} />)}
    {Array.from({ length: 11 }, (_, i) => <rect key={i} x={X0 + i * 300} y={540} width={12} height={470} fill="#4a4e64" />)}
    <rect x={X0} y={540} width={W} height={10} fill="#4a4e64" />
    {/* court */}
    <rect x={X0} y={1000} width={W} height={400} fill="url(#gct_floor)" />
    <path d={`M ${X0} 1060 L 2400 1060`} stroke="#e9e1d4" strokeWidth={6} opacity={0.6} />
    <ellipse cx={1500} cy={1160} rx={520} ry={70} fill="none" stroke="#e9e1d4" strokeWidth={6} opacity={0.5} />
    <rect x={1200} y={1060} width={600} height={300} fill="#b8513f" opacity={0.25} />
  </g>
);

/* ================================================================ LIVING ROOM (night) */
export const g_room = () => (
  <g>
    <defs>
      <Grad id="grm_wall" stops={[[0, "#3d4a5c"], [1, "#2c3442"]]} />
      <Grad id="grm_sky" stops={[[0, "#0e1230"], [1, "#3a2f5e"]]} />
      <Grad id="grm_floor" stops={[[0, "#4a3428"], [1, "#24170f"]]} />
    </defs>
    {full("url(#grm_wall)")}
    {Array.from({ length: 30 }, (_, i) => Array.from({ length: 14 }, (_, k) => <circle key={i + "_" + k} cx={X0 + 50 + i * 100 + (k % 2) * 50} cy={Y0 + 60 + k * 90} r={6} fill="#fff" opacity={0.05} />))}
    <rect x={X0} y={160} width={W} height={20} fill="#e2d6c4" opacity={0.6} />
    {/* window with night city */}
    <rect x={1380} y={300} width={520} height={480} fill="url(#grm_sky)" />
    {Array.from({ length: 12 }, (_, i) => { const h = 120 + rnd(i, 2) * 240; return <rect key={i} x={1380 + i * 44} y={780 - h} width={40} height={h} fill="#262246" />; })}
    {Array.from({ length: 60 }, (_, i) => <rect key={i} x={1385 + rnd(i, 3) * 510} y={560 + rnd(i, 4) * 210} width={6} height={8} fill="#ffcf7a" opacity={rnd(i, 5) < 0.5 ? 0.7 : 0} />)}
    <rect x={1370} y={290} width={540} height={500} fill="none" stroke="#d9cdb8" strokeWidth={18} /><rect x={1632} y={300} width={14} height={480} fill="#d9cdb8" />
    <path d="M 1330 260 Q 1300 520 1340 800 L 1380 800 L 1380 260 Z" fill="#6d3a4a" /><path d="M 1950 260 Q 1980 520 1940 800 L 1900 800 L 1900 260 Z" fill="#6d3a4a" />
    {/* bookshelf */}
    <rect x={-380} y={300} width={420} height={700} fill="#4d3528" />
    {[0, 1, 2, 3].map((r) => <Shelf key={r} x={-370} y={440 + r * 160} w={400} wood="#6b4a33" seed={r + 3} items="books" />)}
    {/* sofa */}
    <rect x={260} y={760} width={620} height={200} rx={40} fill="#6a5a7a" /><rect x={230} y={700} width={80} height={260} rx={30} fill="#5d4e6c" /><rect x={830} y={700} width={80} height={260} rx={30} fill="#5d4e6c" />
    <rect x={300} y={640} width={540} height={170} rx={40} fill="#7a6a8a" /><rect x={360} y={700} width={140} height={90} rx={20} fill="#d9a050" />
    {/* small table + lamp */}
    <rect x={980} y={880} width={240} height={20} fill="#6b4a33" /><rect x={1000} y={900} width={14} height={110} fill="#4a3127" /><rect x={1186} y={900} width={14} height={110} fill="#4a3127" />
    <g transform="translate(1100 880)"><rect x={-6} y={-90} width={12} height={90} fill="#2a2420" /><path d="M -50 -90 L 50 -90 L 34 -150 L -34 -150 Z" fill="#f2d6a0" /><circle cx={0} cy={-110} r={90} fill="#ffcf86" opacity={0.35} filter="url(#soft14)" /></g>
    {/* bed in the right corner */}
    <rect x={2000} y={820} width={500} height={160} fill="#7a8db0" /><rect x={2000} y={780} width={500} height={60} rx={20} fill="#e9e1d4" /><rect x={1980} y={700} width={40} height={300} fill="#5a3f30" />
    {/* rug + floor */}
    <rect x={X0} y={1000} width={W} height={400} fill="url(#grm_floor)" />
    {Array.from({ length: 40 }, (_, i) => <rect key={i} x={X0 + i * 80} y={1000} width={3} height={400} fill="#000" opacity={0.2} />)}
    <ellipse cx={700} cy={1120} rx={700} ry={70} fill="#8a3a3a" opacity={0.55} />
    <rect x={X0} y={994} width={W} height={14} fill="#1e140e" />
  </g>
);

/* ================================================================ CLINIC office (cool light) */
export const g_clinic = () => (
  <g>
    <defs>
      <Grad id="gcl_wall" stops={[[0, "#2c4a56"], [1, "#1e3540"]]} />
      <Grad id="gcl_floor" stops={[[0, "#3a4a50"], [1, "#1a2428"]]} />
      <RGrad id="gcl_win" cx={0.75} cy={0.4} r={0.5} stops={[[0, "#bfe3ff", 0.3], [1, "#bfe3ff", 0]]} />
    </defs>
    {full("url(#gcl_wall)")}
    <rect x={X0} y={660} width={W} height={350} fill="#24404a" /><rect x={X0} y={650} width={W} height={14} fill="#7aa0ac" opacity={0.6} />
    {/* window with blinds */}
    <rect x={1460} y={180} width={560} height={480} fill="#a8c8dc" />
    {Array.from({ length: 22 }, (_, i) => <rect key={i} x={1460} y={180 + i * 22} width={560} height={13} fill="#dbe8ef" opacity={0.85} />)}
    <rect x={1450} y={170} width={580} height={500} fill="none" stroke="#c9d6dc" strokeWidth={14} />
    <path d="M 1460 660 L 2020 660 L 2300 1010 L 1100 1010 Z" fill="#bfe3ff" opacity={0.12} filter="url(#soft30)" />
    <rect x={X0} y={Y0} width={W} height={H} fill="url(#gcl_win)" />
    {/* cabinets */}
    <rect x={-400} y={300} width={520} height={700} fill="#d6dde0" /><rect x={-380} y={320} width={230} height={330} fill="#bfd0d6" /><rect x={-130} y={320} width={230} height={330} fill="#bfd0d6" />
    {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-370 + (i % 5) * 44} y={360 + Math.floor(i / 5) * 130} width={30} height={80} rx={4} fill={["#7aa36a", "#e8c45a", "#8fb4cc", "#c2565e", "#e0e0e0"][i % 5]} />)}
    <rect x={-380} y={680} width={480} height={300} fill="#c4ccd0" /><rect x={-150} y={760} width={40} height={8} rx={4} fill="#7a8a90" />
    {/* desk */}
    <rect x={1100} y={760} width={600} height={24} fill="#b0bcc0" /><rect x={1120} y={784} width={20} height={226} fill="#7a8a90" /><rect x={1660} y={784} width={20} height={226} fill="#7a8a90" />
    <rect x={1300} y={640} width={220} height={130} rx={8} fill="#1a2226" /><rect x={1310} y={650} width={200} height={110} fill="#4a8ab0" opacity={0.6} /><rect x={1400} y={770} width={20} height={20} fill="#1a2226" />
    <Plant x={1980} y={1010} s={1.6} pot="#7a8a90" leaf="#4f8a6a" seed={4} />
    {/* eye chart */}
    <rect x={240} y={240} width={150} height={220} fill="#f3f3ee" />{["Ш", "Б", "М Н К", "Ы М Б Ш"].map((s, i) => <text key={i} x={315} y={290 + i * 44} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={40 - i * 8} fill="#222">{s}</text>)}
    <rect x={X0} y={1010} width={W} height={400} fill="url(#gcl_floor)" />
    {Array.from({ length: 30 }, (_, i) => <rect key={i} x={X0 + i * 100} y={1010} width={2} height={400} fill="#fff" opacity={0.06} />)}
  </g>
);

/* ================================================================ OFFICE open space (evening) */
export const g_office = () => (
  <g>
    <defs>
      <Grad id="gof_sky" stops={[[0, "#1c2a52"], [0.7, "#4a5a8a"], [1, "#d98a6e"]]} />
      <Grad id="gof_floor" stops={[[0, "#3a3e4a"], [1, "#1c1e26"]]} />
    </defs>
    {full("#2e3240")}
    {/* panorama windows */}
    <rect x={X0} y={120} width={W} height={620} fill="url(#gof_sky)" />
    {Array.from({ length: 28 }, (_, i) => { const h = 160 + rnd(i, 2) * 300; return <rect key={i} x={X0 + i * 104} y={740 - h} width={90} height={h} fill="#2a2e50" />; })}
    {Array.from({ length: 200 }, (_, i) => <rect key={i} x={X0 + rnd(i, 3) * W} y={460 + rnd(i, 4) * 270} width={6} height={9} fill="#ffcf7a" opacity={rnd(i, 5) < 0.45 ? 0.7 : 0} />)}
    {Array.from({ length: 10 }, (_, i) => <rect key={i} x={X0 + i * 300} y={120} width={14} height={620} fill="#1e2230" />)}
    <rect x={X0} y={100} width={W} height={24} fill="#1e2230" /><rect x={X0} y={736} width={W} height={20} fill="#1e2230" />
    {/* ceiling lights */}
    {Array.from({ length: 8 }, (_, i) => <g key={i}><rect x={X0 + 100 + i * 380} y={-20} width={240} height={18} rx={6} fill="#e8f0ff" /><rect x={X0 + 60 + i * 380} y={-10} width={320} height={80} fill="#e8f0ff" opacity={0.12} filter="url(#soft14)" /></g>)}
    {/* desk rows with monitors and chairs */}
    {Array.from({ length: 7 }, (_, i) => { const x = X0 + 80 + i * 420; return (
      <g key={i}>
        <rect x={x} y={860} width={360} height={18} fill="#c9ccd4" /><rect x={x + 10} y={878} width={14} height={130} fill="#6a6e78" /><rect x={x + 336} y={878} width={14} height={130} fill="#6a6e78" />
        <rect x={x + 90} y={740} width={180} height={110} rx={6} fill="#14161c" /><rect x={x + 98} y={748} width={164} height={94} fill={rnd(i, 7) < 0.5 ? "#3a6a9a" : "#2a3a5a"} /><rect x={x + 170} y={850} width={20} height={12} fill="#14161c" />
        <rect x={x + 30} y={846} width={50} height={14} fill="#e9e1d4" />
        <path d={`M ${x + 140} 940 L ${x + 220} 940 L ${x + 230} 880 L ${x + 130} 880 Z`} fill="#2a2c34" /><rect x={x + 176} y={940} width={8} height={60} fill="#1a1c22" />
      </g>); })}
    <rect x={X0} y={1006} width={W} height={400} fill="url(#gof_floor)" />
    {Array.from({ length: 30 }, (_, i) => <rect key={i} x={X0 + i * 100} y={1006} width={2} height={400} fill="#fff" opacity={0.05} />)}
  </g>
);

/* ================================================================ YARD of a panel building (night) */
export const g_yard = () => (
  <g>
    <defs>
      <Grad id="gyd_sky" stops={[[0, "#0b0e26"], [0.6, "#232048"], [1, "#3e2f5c"]]} />
      <Grad id="gyd_ground" stops={[[0, "#2a2a3a"], [1, "#14141e"]]} />
    </defs>
    {full("url(#gyd_sky)")}
    {stars(120, 200, 8)}
    {/* big panel building wall: base y=1050, floor 330 units (U=110) */}
    <rect x={-480} y={-270} width={2900} height={1330} fill="#4a4560" />
    {Array.from({ length: 4 * 9 }, (_, k) => {
      const c = k % 9, r = Math.floor(k / 9), x = -420 + c * 320, y = 1050 - (r + 1) * 330 + 70, on = rnd(k, 21) < 0.45;
      return (
        <g key={k}>
          <rect x={x} y={y} width={170} height={190} fill={on ? "#ffcf86" : "#1f1c33"} />
          {on && <rect x={x - 12} y={y - 12} width={194} height={214} fill="#ffcf86" opacity={0.3} filter="url(#soft14)" />}
          <rect x={x} y={y} width={170} height={190} fill="none" stroke="#bdb6cc" strokeWidth={8} /><rect x={x + 81} y={y} width={8} height={190} fill="#bdb6cc" />
          <rect x={x - 10} y={y + 190} width={190} height={12} fill="#6a6480" />
          {on && rnd(k, 22) < 0.5 && <path d={`M ${x} ${y} L ${x + 50} ${y} Q ${x + 30} ${y + 100} ${x + 40} ${y + 190} L ${x} ${y + 190} Z`} fill="#c2565e" opacity={0.8} />}
        </g>
      );
    })}
    {Array.from({ length: 5 }, (_, r) => <rect key={r} x={-480} y={1050 - r * 330} width={2900} height={6} fill="#000" opacity={0.15} />)}
    {/* entrance with lamp */}
    <rect x={1700} y={830} width={240} height={220} fill="#2a2638" /><rect x={1690} y={810} width={260} height={24} fill="#6a6480" />
    <circle cx={1820} cy={790} r={14} fill="#fff1c8" /><circle cx={1820} cy={800} r={110} fill="#ffcf86" opacity={0.3} filter="url(#soft14)" />
    {/* ground + playground */}
    <rect x={X0} y={1050} width={W} height={400} fill="url(#gyd_ground)" />
    <g transform="translate(-200 1050)"><path d="M 0 0 L 90 -260 L 180 0" stroke="#7a3a3a" strokeWidth={14} fill="none" /><path d="M 300 0 L 390 -260 L 480 0" stroke="#7a3a3a" strokeWidth={14} fill="none" /><rect x={80} y={-268} width={320} height={14} fill="#7a3a3a" /><line x1={200} y1={-260} x2={200} y2={-90} stroke="#9a9a9a" strokeWidth={4} /><line x1={280} y1={-260} x2={280} y2={-90} stroke="#9a9a9a" strokeWidth={4} /><rect x={190} y={-92} width={100} height={14} fill="#c9a050" /></g>
    {Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx={X0 + 200 + i * 380} cy={1060} rx={90} ry={18} fill="#1e2a20" />)}
  </g>
);

/* ================================================================ HANGAR interior */
export const g_hangar = () => (
  <g>
    <defs>
      <Grad id="ghg_wall" stops={[[0, "#14161e"], [0.5, "#232634"], [1, "#2e3140"]]} />
      <Grad id="ghg_floor" stops={[[0, "#3a3c46"], [1, "#16171c"]]} />
      <Grad id="ghg_beam" stops={[[0, "#e8f0ff", 0.35], [1, "#e8f0ff", 0]]} />
    </defs>
    {full("url(#ghg_wall)")}
    {/* arched ribs */}
    {Array.from({ length: 9 }, (_, i) => { const x = X0 + 40 + i * 360; return <g key={i}><rect x={x} y={Y0} width={34} height={1400} fill="#0e1016" /><rect x={x + 34} y={Y0} width={6} height={1400} fill="#5a6070" opacity={0.4} /></g>; })}
    {Array.from({ length: 6 }, (_, r) => <rect key={r} x={X0} y={Y0 + 60 + r * 200} width={W} height={10} fill="#0e1016" opacity={0.7} />)}
    {/* corrugated back wall panels */}
    {Array.from({ length: 140 }, (_, i) => <rect key={i} x={X0 + i * 21} y={300} width={6} height={800} fill="#000" opacity={0.12} />)}
    {/* big doors partially open: night outside */}
    <rect x={720} y={60} width={480} height={1040} fill="#0b0e26" /><circle cx={1050} cy={220} r={30} fill="#fff4dc" opacity={0.9} />
    {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={730 + rnd(i, 4) * 460} cy={80 + rnd(i, 5) * 600} r={1.5} fill="#fff" opacity={0.6} />)}
    <rect x={700} y={40} width={20} height={1060} fill="#4a4e5a" /><rect x={1200} y={40} width={20} height={1060} fill="#4a4e5a" />
    {/* catwalk */}
    <rect x={X0} y={260} width={W} height={16} fill="#3a3e4a" />{Array.from({ length: 90 }, (_, i) => <rect key={i} x={X0 + i * 32} y={210} width={4} height={50} fill="#3a3e4a" />)}<rect x={X0} y={206} width={W} height={6} fill="#3a3e4a" />
    {/* spotlights and beams */}
    {[-200, 420, 1500, 2100].map((x, i) => <g key={i}><path d={`M ${x} 280 L ${x - 260} 1100 L ${x + 260} 1100 Z`} fill="url(#ghg_beam)" opacity={0.6} /><rect x={x - 30} y={268} width={60} height={30} rx={8} fill="#c9d0dc" /><circle cx={x} cy={300} r={40} fill="#f2f6ff" opacity={0.7} filter="url(#soft14)" /></g>)}
    {/* equipment racks */}
    {[-420, -300, 1640, 1760, 1880].map((x, i) => <g key={i}><rect x={x} y={860} width={100} height={240} fill="#1c1e26" />{Array.from({ length: 6 }, (_, k) => <rect key={k} x={x + 12} y={880 + k * 36} width={76} height={20} fill="#2a2e3a" />)}{Array.from({ length: 6 }, (_, k) => <circle key={k} cx={x + 80} cy={890 + k * 36} r={4} fill={rnd(k, i) < 0.5 ? "#6fe08a" : "#e85a6b"} />)}</g>)}
    <rect x={X0} y={1100} width={W} height={300} fill="url(#ghg_floor)" />
    <rect x={X0} y={1150} width={W} height={10} fill="#e8c45a" opacity={0.4} />
    {Array.from({ length: 20 }, (_, i) => <rect key={i} x={X0 + i * 150} y={1100} width={2} height={300} fill="#fff" opacity={0.05} />)}
  </g>
);

/* ================================================================ HIGHWAY at night */
export const g_highway = () => (
  <g>
    <defs>
      <Grad id="ghw_sky" stops={[[0, "#070a1e"], [0.6, "#16183a"], [0.9, "#3a2a4e"], [1, "#6a3a4e"]]} />
      <Grad id="ghw_field" stops={[[0, "#1c2030"], [1, "#0c0e16"]]} />
    </defs>
    {full("url(#ghw_sky)")}
    {stars(220, 650, 21)}
    <circle cx={300} cy={60} r={50} fill="#fff4dc" /><circle cx={300} cy={60} r={160} fill="#c9b6ff" opacity={0.12} filter="url(#soft30)" />
    {/* far city glow on horizon */}
    <ellipse cx={1900} cy={820} rx={900} ry={140} fill="#ff9d6a" opacity={0.25} filter="url(#soft30)" />
    {Array.from({ length: 40 }, (_, i) => { const h = 20 + rnd(i, 2) * 70; return <rect key={i} x={1200 + i * 32} y={820 - h} width={26} height={h} fill="#2a2440" />; })}
    {Array.from({ length: 60 }, (_, i) => <rect key={i} x={1200 + rnd(i, 3) * 1280} y={760 + rnd(i, 4) * 50} width={4} height={5} fill="#ffcf7a" opacity={0.6} />)}
    <rect x={X0} y={820} width={W} height={600} fill="url(#ghw_field)" />
    {/* power line poles */}
    {Array.from({ length: 6 }, (_, i) => { const x = X0 + 200 + i * 560; return <g key={i}><rect x={x} y={560} width={10} height={270} fill="#14141e" /><rect x={x - 50} y={580} width={110} height={8} fill="#14141e" /></g>; })}
    {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M ${X0 + 205 + i * 560} 584 Q ${X0 + 485 + i * 560} 640 ${X0 + 765 + i * 560} 584`} stroke="#14141e" strokeWidth={2} fill="none" />)}
    {/* road */}
    <rect x={X0} y={960} width={W} height={150} fill="#22222c" />
    <rect x={X0} y={956} width={W} height={6} fill="#c9c2a8" opacity={0.4} /><rect x={X0} y={1108} width={W} height={6} fill="#c9c2a8" opacity={0.4} />
    {Array.from({ length: 22 }, (_, i) => <rect key={i} x={X0 + i * 140} y={1032} width={80} height={6} fill="#e8e0c8" opacity={0.55} />)}
    {/* grass tufts near */}
    {Array.from({ length: 120 }, (_, i) => <path key={i} d={`M ${X0 + i * 25} 1250 q 4 -30 10 -46 q 2 20 6 46`} fill="#1a2420" />)}
  </g>
);

/* ================================================================ STADIUM at night */
export const g_stadium = () => (
  <g>
    <defs>
      <Grad id="gst_sky" stops={[[0, "#05071a"], [1, "#1a1c3c"]]} />
      <Grad id="gst_field" stops={[[0, "#2f6a40"], [1, "#183a24"]]} />
      <Grad id="gst_beam" x2={0} y2={1} stops={[[0, "#dfe9ff", 0.4], [1, "#dfe9ff", 0]]} />
    </defs>
    {full("url(#gst_sky)")}
    {stars(100, 100, 31)}
    {/* stands (curved tiers) */}
    {Array.from({ length: 9 }, (_, r) => <path key={r} d={`M ${X0} ${560 + r * 50} Q 960 ${470 + r * 50} 2400 ${560 + r * 50} L 2400 ${610 + r * 50} Q 960 ${520 + r * 50} ${X0} ${610 + r * 50} Z`} fill={r % 2 ? "#2e3a62" : "#36437a"} />)}
    {Array.from({ length: 600 }, (_, i) => { const x = X0 + rnd(i, 3) * W, r = Math.floor(rnd(i, 4) * 9); const y = 560 + r * 50 + 12 - 90 * Math.sin(((x - X0) / W) * Math.PI); return <rect key={i} x={x} y={y} width={10} height={14} fill={["#c2565e", "#e8e0d0", "#5b8fd6"][i % 3]} opacity={0.5} />; })}
    <path d={`M ${X0} 1010 Q 960 920 2400 1010 L 2400 1030 Q 960 940 ${X0} 1030 Z`} fill="#141830" />
    {/* roof edge */}
    <path d={`M ${X0} 520 Q 960 420 2400 520 L 2400 540 Q 960 440 ${X0} 540 Z`} fill="#0c0e1e" />
    {/* floodlights */}
    {[-200, 600, 1320, 2120].map((x, i) => <g key={i}><rect x={x - 6} y={60} width={12} height={400} fill="#0c0e1e" /><rect x={x - 90} y={20} width={180} height={70} rx={6} fill="#1c2030" />{Array.from({ length: 8 }, (_, k) => <circle key={k} cx={x - 66 + (k % 4) * 44} cy={40 + Math.floor(k / 4) * 32} r={13} fill="#f4f8ff" />)}<circle cx={x} cy={55} r={160} fill="#dfe9ff" opacity={0.25} filter="url(#soft30)" /><path d={`M ${x - 80} 90 L ${x - 700} 1300 L ${x + 700} 1300 L ${x + 80} 90 Z`} fill="url(#gst_beam)" opacity={0.25} /></g>)}
    {/* field */}
    <path d={`M ${X0} 1030 Q 960 940 2400 1030 L 2400 1400 L ${X0} 1400 Z`} fill="url(#gst_field)" />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={X0 + i * 240} y={990} width={120} height={420} fill="#000" opacity={0.08} />)}
    <path d={`M ${X0} 1100 Q 960 1020 2400 1100`} stroke="#e8f0e8" strokeWidth={5} fill="none" opacity={0.6} />
    <rect x={X0} y={980} width={W} height={300} fill="#c9d6ff" opacity={0.05} filter="url(#soft30)" />
  </g>
);

/* ================================================================ DAWN over the city */
export const g_dawn = () => (
  <g>
    <defs>
      <Grad id="gdw_sky" stops={[[0, "#2c2a5a"], [0.35, "#7a5a92"], [0.62, "#e48a9a"], [0.82, "#f6b98e"], [1, "#fbd9a8"]]} />
      <RGrad id="gdw_sun" cx={0.62} cy={0.72} r={0.4} stops={[[0, "#fff0c8", 0.9], [1, "#ffc58f", 0]]} />
    </defs>
    {full("url(#gdw_sky)")}
    <rect x={X0} y={Y0} width={W} height={H} fill="url(#gdw_sun)" />
    {/* far skyline + TV tower */}
    {Array.from({ length: 50 }, (_, i) => { const w = 40 + rnd(i, 5) * 60, h = 40 + rnd(i, 6) * 160; return <rect key={i} x={X0 + i * 60} y={1000 - h} width={w} height={h + 300} fill="#8a6a96" opacity={0.75} />; })}
    <g transform="translate(260 1000)"><path d="M -14 0 L -4 -520 L 4 -520 L 14 0 Z" fill="#7a5a8a" /><ellipse cx={0} cy={-360} rx={30} ry={14} fill="#7a5a8a" /><rect x={-2} y={-600} width={4} height={80} fill="#7a5a8a" /><circle cx={0} cy={-600} r={5} fill="#ff6b5a" /></g>
    {Array.from({ length: 36 }, (_, i) => { const w = 60 + rnd(i, 7) * 80, h = 60 + rnd(i, 8) * 120; return <rect key={i} x={X0 + i * 82} y={1080 - h} width={w} height={h + 300} fill="#5e4a72" />; })}
    <rect x={X0} y={940} width={W} height={180} fill="#f6b98e" opacity={0.25} filter="url(#soft30)" />
    {/* fields and road out of town */}
    <rect x={X0} y={1080} width={W} height={400} fill="#3c3048" />
    <path d={`M ${X0} 1180 L 2400 1150`} stroke="#6a5a72" strokeWidth={40} />
    {Array.from({ length: 30 }, (_, i) => <rect key={i} x={X0 + i * 100} y={1165} width={50} height={4} fill="#e8d8b8" opacity={0.5} />)}
  </g>
);

/* ================================================================ OCEAN SHORE at night */
export const g_shore = () => (
  <g>
    <defs>
      <Grad id="gsh_sky" stops={[[0, "#060820"], [0.55, "#141a40"], [1, "#2a3060"]]} />
      <Grad id="gsh_sea" stops={[[0, "#1a2450"], [1, "#0a1028"]]} />
      <Grad id="gsh_sand" stops={[[0, "#3a3446"], [1, "#1c1824"]]} />
    </defs>
    {full("url(#gsh_sky)")}
    {stars(300, 650, 41)}
    <circle cx={1500} cy={260} r={70} fill="#fff4dc" /><circle cx={1500} cy={260} r={220} fill="#c9d6ff" opacity={0.15} filter="url(#soft30)" />
    <rect x={X0} y={720} width={W} height={400} fill="url(#gsh_sea)" />
    {/* moon path */}
    {Array.from({ length: 50 }, (_, i) => <rect key={i} x={1500 - (20 + i * 6) / 2 + (rnd(i, 3) - 0.5) * 40} y={730 + i * 8} width={20 + i * 6} height={3} fill="#fff4dc" opacity={0.5 - i * 0.008} />)}
    {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M ${X0 + rnd(i, 5) * W} ${740 + rnd(i, 6) * 360} q 30 -6 60 0`} stroke="#8aa0d0" strokeWidth={2} fill="none" opacity={0.3} />)}
    {/* beach */}
    <path d={`M ${X0} 1060 Q 600 1010 1200 1050 T 2400 1040 L 2400 1400 L ${X0} 1400 Z`} fill="url(#gsh_sand)" />
    <path d={`M ${X0} 1060 Q 600 1010 1200 1050 T 2400 1040`} stroke="#c9d6ff" strokeWidth={4} fill="none" opacity={0.35} />
    {/* dunes with grass on the left */}
    <path d={`M ${X0} 1000 Q -200 900 100 980 L 100 1100 L ${X0} 1100 Z`} fill="#221e2c" />
    {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M ${X0 + i * 20} 990 q 6 -40 14 -60 q 0 30 4 60`} fill="#14121a" />)}
  </g>
);

export const GROW_SETS: Record<string, () => React.ReactNode> = {
  g_city_night, g_city_fg, g_corridor, g_court, g_room, g_clinic, g_office, g_yard, g_hangar, g_highway, g_stadium, g_dawn, g_shore,
};
