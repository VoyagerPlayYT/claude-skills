import React from "react";
import { CINE_SETS } from "../../cine/sets";
import { GROW_SETS } from "../../project/grow10/sets";
import { Grad, RGrad, Cloud, Win, Building, Plant, Shelf, Frame, Lamp, Bush, Car, rnd, shade } from "./kit";

const X0 = -480, Y0 = -270, W = 2880, H = 1620;
const full = (fill: string) => <rect x={X0} y={Y0} width={W} height={H} fill={fill} />;
const LitWinDef = () => <defs><RGrad id="litWin" cx={0.5} cy={0.6} r={0.7} stops={[[0, "#fff1c4"], [1, "#f2a95c"]]} /></defs>;

/* ============================================================= HOSPITAL EXTERIOR (dawn) */
const hosp_far = () => (
  <g>
    <defs>
      <Grad id="hsky" stops={[[0, "#3d4479"], [0.35, "#7a6ea0"], [0.62, "#d69aa2"], [0.82, "#f6bf98"], [1, "#fbdcae"]]} />
      <RGrad id="hsun" cx={0.68} cy={0.62} r={0.45} stops={[[0, "#fff0c8", 0.95], [0.3, "#ffc58f", 0.5], [1, "#ffc58f", 0]]} />
    </defs>
    {full("url(#hsky)")}
    <rect x={X0} y={Y0} width={W} height={H} fill="url(#hsun)" />
    <circle cx={1500} cy={760} r={70} fill="#fff3d2" opacity={0.95} filter="url(#soft14)" />
    {[[-300, 120, 900, 1], [700, 40, 1100, 2], [1600, 200, 800, 3], [200, 330, 700, 4], [1300, 380, 900, 5]].map(([x, y, w, s], i) => (
      <Cloud key={i} x={x} y={y} w={w} seed={s} top="#ffd6c0" body="#8f7ea8" under="#f0a9a6" o={0.85} />
    ))}
    {Array.from({ length: 26 }, (_, i) => {
      const w = 90 + rnd(i, 3) * 120, h = 120 + rnd(i, 4) * 260, x = X0 + i * 115;
      return <rect key={i} x={x} y={860 - h} width={w} height={h + 400} fill="#8a7aa8" opacity={0.55} />;
    })}
    <rect x={X0} y={700} width={W} height={300} fill="#f2b9a0" opacity={0.25} filter="url(#soft30)" />
  </g>
);
const hosp_mid = () => (
  <g>
    <LitWinDef />
    <defs><Grad id="hwall" x2={1} y2={0} stops={[[0, "#f3e2c6"], [0.7, "#e1c7a6"], [1, "#b8987e"]]} /></defs>
    {/* side wings */}
    <Building x={-420} y={420} w={520} h={520} color="#d9bfa0" seed={7} cols={4} rows={4} litP={0.2} glass="#8a8fb6" />
    <Building x={1820} y={460} w={560} h={480} color="#cdb397" seed={8} cols={4} rows={4} litP={0.2} glass="#8a8fb6" />
    {/* main building */}
    <rect x={360} y={120} width={1200} height={820} fill="url(#hwall)" />
    <rect x={340} y={100} width={1240} height={30} fill="#c9a98a" />
    {Array.from({ length: 5 * 6 }, (_, k) => {
      const c = k % 6, r = Math.floor(k / 6);
      const lit = (c === 4 && r === 2) ? false : rnd(k, 11) < 0.28;
      return <Win key={k} x={410 + c * 190} y={170 + r * 140} w={110} h={92} lit={lit} glass="#8792b8" frame="#fbf1df" curtain={rnd(k, 12) < 0.4 ? "#e7d2c0" : undefined} />;
    })}
    {/* entrance */}
    <rect x={820} y={800} width={280} height={140} fill="#5d4a52" />
    <rect x={840} y={815} width={110} height={125} fill="#9fb8d6" /><rect x={970} y={815} width={110} height={125} fill="#9fb8d6" />
    <path d="M 780 790 L 1140 790 L 1120 760 L 800 760 Z" fill="#b84d4d" />
    {/* sign */}
    <rect x={760} y={20} width={400} height={86} rx={14} fill="#fff7ea" stroke="#b84d4d" strokeWidth={8} />
    <rect x={782} y={44} width={40} height={40} fill="#d24b4b" /><rect x={794} y={32} width={16} height={64} fill="#d24b4b" /><rect x={770} y={56} width={64} height={16} fill="#d24b4b" />
    <text x={990} y={86} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={58} fill="#b84d4d">РОДДОМ</text>
    {/* warm morning light on facade */}
    <rect x={360} y={120} width={1200} height={820} fill="#ffb98a" opacity={0.12} />
    <rect x={360} y={880} width={1200} height={60} fill="#000" opacity={0.15} filter="url(#soft14)" />
  </g>
);
const hosp_ground = () => (
  <g>
    <defs><Grad id="hstreet" stops={[[0, "#7a6a7e"], [1, "#3f3446"]]} /></defs>
    <rect x={X0} y={930} width={W} height={430} fill="url(#hstreet)" />
    <rect x={X0} y={930} width={W} height={60} fill="#b7a39c" />
    {Array.from({ length: 40 }, (_, i) => <rect key={i} x={X0 + i * 80} y={932} width={2} height={56} fill="#000" opacity={0.12} />)}
    <rect x={X0} y={988} width={W} height={10} fill="#5a4b58" />
    {Array.from({ length: 16 }, (_, i) => <rect key={i} x={X0 + 40 + i * 200} y={1160} width={110} height={12} rx={4} fill="#efe1c9" opacity={0.65} />)}
    <Bush x={80} y={935} w={300} seed={2} /><Bush x={1300} y={935} w={360} seed={3} c="#5a7c47" /><Bush x={-420} y={935} w={260} seed={4} />
    <Lamp x={700} y={935} h={300} /><Lamp x={1700} y={935} h={300} />
    <Car x={1540} y={1090} s={0.9} color="#6a8fc2" />
    <rect x={X0} y={1080} width={W} height={300} fill="#000" opacity={0.15} />
  </g>
);

/* ============================================================= WARD (morning) */
const ward_bg = () => (
  <g>
    <LitWinDef />
    <defs>
      <Grad id="wwall" stops={[[0, "#d9e4d2"], [1, "#b9c9b4"]]} />
      <Grad id="wfloor" stops={[[0, "#a87c5a"], [1, "#d1a77f"]]} />
      <pattern id="wpap" width={60} height={60} patternUnits="userSpaceOnUse"><circle cx={15} cy={15} r={4} fill="#fff" opacity={0.35} /><circle cx={45} cy={45} r={3} fill="#9fb59a" opacity={0.5} /></pattern>
      <RGrad id="wpool" cx={0.5} cy={0.5} r={0.5} stops={[[0, "#fff1cc", 0.55], [1, "#fff1cc", 0]]} />
      <Grad id="wsky" stops={[[0, "#8fa2cf"], [0.6, "#f2c0a8"], [1, "#ffe0b5"]]} />
    </defs>
    {full("url(#wwall)")}
    <rect x={X0} y={Y0} width={W} height={1030} fill="url(#wpap)" />
    <rect x={X0} y={540} width={W} height={220} fill="#c7d6c0" />
    <rect x={X0} y={536} width={W} height={10} fill="#f1ecdf" />
    {Array.from({ length: 30 }, (_, i) => <rect key={i} x={X0 + i * 100} y={560} width={80} height={180} rx={6} fill="none" stroke="#adbfa8" strokeWidth={4} />)}
    {/* window with dawn */}
    <clipPath id="wwin"><rect x={700} y={110} width={460} height={420} /></clipPath>
    <g clipPath="url(#wwin)">
      <rect x={700} y={110} width={460} height={420} fill="url(#wsky)" />
      <Cloud x={720} y={250} w={300} seed={3} top="#fff0e0" body="#d2a9bb" under="#f5c1a8" o={0.9} />
      {Array.from({ length: 9 }, (_, i) => <rect key={i} x={700 + i * 54} y={420 - rnd(i, 5) * 90} width={48} height={200} fill="#8a7aa6" opacity={0.75} />)}
      <circle cx={1060} cy={430} r={40} fill="#fff1c8" opacity={0.9} filter="url(#soft14)" />
    </g>
    <Win x={700} y={110} w={460} h={420} frame="#f4ede0" glass="transparent" cross sill={false} />
    <rect x={670} y={530} width={520} height={22} rx={6} fill="#f4ede0" />
    <path d="M 640 80 Q 690 300 660 560 L 600 560 Q 620 300 600 80 Z" fill="#e9c9b8" /><path d="M 1220 80 Q 1170 300 1200 560 L 1260 560 Q 1240 300 1260 80 Z" fill="#e9c9b8" />
    <rect x={590} y={70} width={680} height={14} rx={7} fill="#a07c5c" />
    {/* frames */}
    <Frame x={1330} y={180} w={170} h={130}><rect width={170} height={130} fill="#f6efe2" /><path d="M 30 100 q 25 -60 55 -20 q 20 -40 55 10" stroke="#e48a8a" strokeWidth={8} fill="none" /><circle cx={130} cy={35} r={14} fill="#f2c14e" /></Frame>
    <Frame x={1540} y={340} w={120} h={150}><rect width={120} height={150} fill="#2f3a5c" /><circle cx={70} cy={60} r={30} fill="#f4e6a8" /><circle cx={82} cy={52} r={26} fill="#2f3a5c" />{[0, 1, 2, 3].map((i) => <circle key={i} cx={20 + i * 25} cy={110 + (i % 2) * 15} r={3} fill="#fff" />)}</Frame>
    {/* toy shelves left */}
    <Shelf x={40} y={300} w={460} items="toys" seed={4} />
    <Shelf x={40} y={450} w={460} items="mixed" seed={9} />
    {/* door */}
    <rect x={-380} y={180} width={300} height={580} fill="#c9b49a" /><rect x={-350} y={210} width={240} height={530} fill="#d8c6ad" />
    <circle cx={-230} cy={330} r={56} fill="#9db4cf" stroke="#b9a68c" strokeWidth={10} /><circle cx={-130} cy={500} r={10} fill="#e2c37a" />
    {/* floor */}
    <rect x={X0} y={760} width={W} height={600} fill="url(#wfloor)" />
    {Array.from({ length: 26 }, (_, i) => { const bx = -1600 + i * 220; return <line key={i} x1={960 + (bx - 960) * 0.35} y1={760} x2={bx} y2={1400} stroke="#000" strokeOpacity={0.1} strokeWidth={3} />; })}
    <rect x={X0} y={738} width={W} height={24} fill="#f1ecdf" />
    <rect x={X0} y={762} width={W} height={60} fill="#000" opacity={0.18} filter="url(#soft14)" />
    {/* sunlight from window onto floor + shafts */}
    <ellipse cx={760} cy={1000} rx={520} ry={150} fill="url(#wpool)" />
    {[0, 1, 2].map((i) => <polygon key={i} points={`${720 + i * 150},${110} ${820 + i * 150},${110} ${640 + i * 200},${1100} ${480 + i * 200},${1100}`} fill="#fff4d6" opacity={0.1} filter="url(#soft14)" />)}
    <rect x={X0} y={Y0} width={W} height={H} fill="#ffc98f" opacity={0.06} />
  </g>
);

/* ============================================================= TITLE nebula */
const title_bg = () => (
  <g>
    <defs><RGrad id="tbg" cx={0.5} cy={0.45} r={0.75} stops={[[0, "#24306a"], [1, "#070a1c"]]} /></defs>
    {full("url(#tbg)")}
    {[[300, 300, 520, "#6a3d9a"], [1500, 250, 600, "#2d6fa0"], [1100, 800, 700, "#7a2f6e"], [200, 900, 500, "#2a8a8a"], [1900, 900, 500, "#5a3fa0"]].map(([x, y, r, c], i) => (
      <ellipse key={i} cx={x as number} cy={y as number} rx={r as number} ry={(r as number) * 0.6} fill={c as string} opacity={0.38} filter="url(#soft60)" />
    ))}
    {Array.from({ length: 420 }, (_, i) => <circle key={i} cx={X0 + rnd(i, 1) * W} cy={Y0 + rnd(i, 2) * H} r={0.6 + rnd(i, 3) ** 3 * 3.2} fill="#eef2ff" opacity={0.3 + rnd(i, 4) * 0.7} />)}
  </g>
);

/* ============================================================= STREET (day) */
const street_far = () => (
  <g>
    <defs>
      <Grad id="ssky" stops={[[0, "#6f9fd6"], [0.55, "#a9c6e4"], [0.85, "#f0dcc4"], [1, "#f6e2c6"]]} />
      <RGrad id="ssun" cx={0.82} cy={0.12} r={0.5} stops={[[0, "#fff6d8", 0.9], [1, "#fff6d8", 0]]} />
    </defs>
    {full("url(#ssky)")}
    <rect x={X0} y={Y0} width={W} height={H} fill="url(#ssun)" />
    {[[-200, 60, 700, 1], [800, 0, 900, 2], [1800, 120, 650, 3], [300, 260, 500, 4]].map(([x, y, w, s], i) => <Cloud key={i} x={x} y={y} w={w} seed={s} top="#ffffff" body="#e4ecf6" under="#c9d6e8" o={0.95} />)}
    {Array.from({ length: 24 }, (_, i) => { const w = 110 + rnd(i, 3) * 130, h = 200 + rnd(i, 4) * 320; return <rect key={i} x={X0 + i * 125} y={800 - h} width={w} height={h + 300} fill="#9db3cf" opacity={0.6} />; })}
  </g>
);
const street_mid = () => (
  <g>
    <LitWinDef />
    {[
      { x: -470, w: 520, c: "#d98f6a", a: { color: "#3f8f6a", text: "АПТЕКА" } },
      { x: 70, w: 460, c: "#e6c48c", a: undefined },
      { x: 550, w: 560, c: "#b9a6d4", a: { color: "#c9504a", text: "ХЛЕБ" } },
      { x: 1130, w: 440, c: "#8fbfb0", a: undefined },
      { x: 1590, w: 560, c: "#e8a07a", a: { color: "#3f6fb0", text: "КАФЕ" } },
      { x: 2170, w: 400, c: "#c9c3b0", a: undefined },
    ].map((b, i) => <Building key={i} x={b.x} y={160 + (i % 3) * 60} w={b.w} h={700 - (i % 3) * 60} color={b.c} seed={20 + i} cols={b.w > 500 ? 4 : 3} rows={4} litP={0.08} glass="#88a3c8" awning={b.a} />)}
    <rect x={X0} y={820} width={W} height={50} fill="#000" opacity={0.18} filter="url(#soft14)" />
  </g>
);
const street_ground = () => (
  <g>
    <defs><Grad id="sroad" stops={[[0, "#6d6878"], [1, "#4a4656"]]} /></defs>
    <rect x={X0} y={860} width={W} height={90} fill="#cbbfb3" />
    {Array.from({ length: 48 }, (_, i) => <rect key={i} x={X0 + i * 60} y={862} width={2} height={86} fill="#000" opacity={0.1} />)}
    <rect x={X0} y={900} width={W} height={2} fill="#000" opacity={0.08} />
    <rect x={X0} y={948} width={W} height={14} fill="#8d8494" />
    <rect x={X0} y={962} width={W} height={400} fill="url(#sroad)" />
    {Array.from({ length: 16 }, (_, i) => <rect key={i} x={X0 + 30 + i * 200} y={1160} width={120} height={12} rx={4} fill="#f4ead6" opacity={0.7} />)}
    <Lamp x={140} y={870} h={360} /><Lamp x={1500} y={870} h={360} /><Lamp x={2200} y={870} h={360} />
    <Car x={-200} y={1060} s={0.85} color="#e2b23f" flip />
    <Car x={2150} y={1060} s={0.85} color="#5a9e7a" />
  </g>
);

/* ============================================================= KITCHEN (evening) */
const kitchen_bg = () => (
  <g>
    <LitWinDef />
    <defs>
      <Grad id="kwall" stops={[[0, "#c99f7c"], [1, "#a77d5f"]]} />
      <pattern id="kstripe" width={70} height={70} patternUnits="userSpaceOnUse"><rect width={35} height={70} fill="#fff" opacity={0.05} /></pattern>
      <Grad id="knight" stops={[[0, "#1d2350"], [1, "#4a3f78"]]} />
      <RGrad id="klamp" cx={0.5} cy={0.5} r={0.5} stops={[[0, "#ffe2a8", 0.6], [1, "#ffe2a8", 0]]} />
    </defs>
    {full("url(#kwall)")}
    <rect x={X0} y={Y0} width={W} height={1130} fill="url(#kstripe)" />
    {/* window night */}
    <rect x={1050} y={170} width={500} height={390} fill="url(#knight)" />
    <circle cx={1440} cy={250} r={38} fill="#f6efc8" /><circle cx={1440} cy={250} r={70} fill="#f6efc8" opacity={0.2} filter="url(#soft14)" />
    {Array.from({ length: 10 }, (_, i) => { const h = 80 + rnd(i, 2) * 150; return <g key={i}><rect x={1050 + i * 52} y={560 - h} width={46} height={h} fill="#141a3a" />{Array.from({ length: 6 }, (_, k) => rnd(i * 9 + k, 3) < 0.4 ? <rect key={k} x={1058 + i * 52 + (k % 2) * 18} y={560 - h + 14 + Math.floor(k / 2) * 30} width={10} height={12} fill="#ffd27a" /> : null)}</g>; })}
    <Win x={1050} y={170} w={500} h={390} frame="#efe2cc" glass="transparent" sill={false} />
    <rect x={1010} y={560} width={580} height={26} rx={6} fill="#efe2cc" />
    {/* cupboards */}
    {[0, 1, 2].map((i) => <g key={i}><rect x={-300 + i * 230} y={120} width={210} height={260} rx={8} fill="#7f5a3e" /><rect x={-286 + i * 230} y={134} width={182} height={232} rx={6} fill="#8d6646" /><rect x={-210 + i * 230} y={240} width={10} height={40} rx={4} fill="#e6c88a" /></g>)}
    <rect x={-330} y={380} width={720} height={20} fill="#000" opacity={0.2} filter="url(#soft6)" />
    {/* fridge */}
    <rect x={-470} y={160} width={160} height={720} rx={16} fill="#e8e2d6" /><rect x={-460} y={420} width={140} height={6} fill="#b8b0a2" /><rect x={-340} y={240} width={10} height={120} rx={4} fill="#b8b0a2" />
    {/* shelf with jars */}
    <Shelf x={460} y={300} w={460} items="books" seed={14} wood="#6f4a30" />
    {/* framed picture */}
    <Frame x={1700} y={200} w={220} h={170}><rect width={220} height={170} fill="#f0d8a8" /><circle cx={160} cy={50} r={22} fill="#e8823c" /><path d="M 0 140 q 60 -70 110 -20 q 50 -50 110 0 L 220 170 L 0 170 Z" fill="#7aa36a" /></Frame>
    {/* floor */}
    <rect x={X0} y={880} width={W} height={500} fill="#6a4733" />
    {Array.from({ length: 20 }, (_, i) => <rect key={i} x={X0} y={880 + i * 26} width={W} height={2} fill="#000" opacity={0.12} />)}
    <rect x={X0} y={870} width={W} height={14} fill="#4d3424" />
    {/* lamp light */}
    <ellipse cx={760} cy={620} rx={760} ry={520} fill="url(#klamp)" />
  </g>
);
const kitchen_table = () => (
  <g>
    <defs><pattern id="kcloth" width={60} height={60} patternUnits="userSpaceOnUse"><rect width={60} height={60} fill="#e9e1d2" /><rect width={30} height={30} fill="#d3584f" opacity={0.85} /><rect x={30} y={30} width={30} height={30} fill="#d3584f" opacity={0.85} /></pattern></defs>
    <path d="M 160 880 L 1560 880 L 1640 1100 L 80 1100 Z" fill="url(#kcloth)" />
    <path d="M 80 1100 L 1640 1100 L 1640 1180 L 80 1180 Z" fill="#b8443c" />
    <rect x={80} y={1180} width={1560} height={30} fill="#000" opacity={0.25} filter="url(#soft14)" />
    {[380, 1340].map((x) => <g key={x}><ellipse cx={x} cy={930} rx={110} ry={30} fill="#f6f2ea" /><ellipse cx={x} cy={928} rx={70} ry={18} fill="#e2dccf" /></g>)}
    <path d="M 610 900 l 20 -60 l 30 0 l 20 60 Z" fill="#9ad0e8" opacity={0.8} />
  </g>
);
/* hanging lamp drawn above everything (no bake filter needed but fine) */
const kitchen_lamp = () => (
  <g>
    <rect x={756} y={-300} width={8} height={330} fill="#2b2028" />
    <path d="M 640 110 Q 760 0 880 110 Z" fill="#c45a3c" />
    <ellipse cx={760} cy={112} rx={60} ry={14} fill="#ffe7b0" />
  </g>
);

/* ============================================================= CLASSROOM (day) */
const class_bg = () => (
  <g>
    <defs>
      <Grad id="cwall" stops={[[0, "#f1ddb6"], [1, "#d9bd90"]]} />
      <Grad id="csky" stops={[[0, "#8fb4dc"], [1, "#e9e2cf"]]} />
      <RGrad id="cpool" cx={0.5} cy={0.5} r={0.5} stops={[[0, "#fff1cc", 0.5], [1, "#fff1cc", 0]]} />
    </defs>
    {full("url(#cwall)")}
    <rect x={X0} y={-270} width={W} height={120} fill="#e8d2aa" />
    {/* ceiling lamps */}
    {[200, 960, 1720].map((x) => <g key={x}><rect x={x - 4} y={-270} width={8} height={120} fill="#5a4a3e" /><rect x={x - 160} y={-150} width={320} height={28} rx={10} fill="#f6f1e6" /><rect x={x - 150} y={-122} width={300} height={10} fill="#fff8d8" /><ellipse cx={x} cy={-90} rx={260} ry={80} fill="#fff6d6" opacity={0.4} filter="url(#soft30)" /></g>)}
    {/* windows left */}
    {[-420, 60].map((x, i) => (
      <g key={i}>
        <rect x={x} y={120} width={400} height={440} fill="url(#csky)" />
        <Cloud x={x + 30} y={260} w={240} seed={i + 2} top="#fff" body="#e8eef6" under="#cfd9e8" />
        <rect x={x} y={460} width={400} height={100} fill="#7fa36a" opacity={0.7} />
        <Win x={x} y={120} w={400} h={440} frame="#f6efe2" glass="transparent" sill={false} />
        <rect x={x - 20} y={560} width={440} height={22} rx={6} fill="#f6efe2" />
        <Plant x={x + 300} y={562} s={0.7} seed={i + 3} />
      </g>
    ))}
    {/* chalkboard */}
    <rect x={620} y={150} width={820} height={350} fill="#7a5235" rx={8} />
    <rect x={640} y={170} width={780} height={310} fill="#2f4a3c" />
    <rect x={640} y={170} width={780} height={310} fill="#fff" opacity={0.05} />
    <text x={1030} y={250} textAnchor="middle" fontFamily="Rubik" fontWeight={800} fontSize={58} fill="#eef3ea" opacity={0.92}>УРОК СПОСОБНОСТЕЙ</text>
    <g stroke="#eef3ea" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8}>
      <circle cx={760} cy={330} r={26} /><line x1={760} y1={356} x2={760} y2={420} /><line x1={760} y1={372} x2={730} y2={400} /><line x1={760} y1={372} x2={800} y2={350} /><line x1={760} y1={420} x2={740} y2={460} /><line x1={760} y1={420} x2={780} y2={460} />
      <path d="M 870 440 q 30 -80 0 -130 q 50 50 36 130 Z" stroke="#ffb07a" />
      <path d="M 980 380 q 40 -60 80 0 q -40 20 -80 0" /><path d="M 1130 330 l 0 100 m -40 -50 l 80 0" stroke="#9fd0ff" />
      <path d="M 1250 330 l 30 60 l 30 -60 m -30 60 l 0 50" stroke="#ffe08a" />
    </g>
    <rect x={640} y={480} width={780} height={18} fill="#5c3d28" /><rect x={1300} y={470} width={50} height={12} rx={3} fill="#fff" />
    {/* posters */}
    <Frame x={1520} y={160} w={180} h={240} wood="#3c4a6a"><rect width={180} height={240} fill="#1f2a52" />{[[50, 60, 22, "#f2c14e"], [120, 110, 16, "#e8823c"], [70, 170, 26, "#6fb0e0"], [140, 200, 10, "#d9d4dc"]].map(([x, y, r, c], i) => <circle key={i} cx={x as number} cy={y as number} r={r as number} fill={c as string} />)}</Frame>
    <Frame x={1760} y={190} w={200} h={150} wood="#8a5a3a"><rect width={200} height={150} fill="#f3e6c8" /><text x={100} y={60} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={34} fill="#c9504a">СИЛЫ</text><text x={100} y={110} textAnchor="middle" fontFamily="Rubik" fontWeight={800} fontSize={22} fill="#5a4a3e">ЧЕЛОВЕКА</text></Frame>
    <Shelf x={1960} y={520} w={380} items="books" seed={21} />
    <g transform="translate(2120 440)"><circle r={70} fill="#4f8fd0" /><path d="M -40 -30 q 30 -20 50 10 q -10 30 -40 30 Z" fill="#6cbf73" /><path d="M 20 10 q 30 -10 40 20 q -20 20 -40 0 Z" fill="#6cbf73" /><rect x={-6} y={70} width={12} height={20} fill="#5a4a3e" /></g>
    {/* floor */}
    <rect x={X0} y={780} width={W} height={600} fill="#9b6a45" />
    {Array.from({ length: 26 }, (_, i) => { const bx = -1600 + i * 220; return <line key={i} x1={960 + (bx - 960) * 0.35} y1={780} x2={bx} y2={1400} stroke="#000" strokeOpacity={0.12} strokeWidth={3} />; })}
    <rect x={X0} y={760} width={W} height={22} fill="#6e4a32" />
    <rect x={X0} y={782} width={W} height={60} fill="#000" opacity={0.2} filter="url(#soft14)" />
    <ellipse cx={500} cy={1000} rx={600} ry={160} fill="url(#cpool)" />
    {[0, 1].map((i) => <polygon key={i} points={`${-300 + i * 480},${120} ${0 + i * 480},${120} ${500 + i * 480},${1100} ${150 + i * 480},${1100}`} fill="#fff4d6" opacity={0.1} filter="url(#soft14)" />)}
  </g>
);
const class_desks = () => (
  <g>
    {[420, 860, 1300, 1740, -20].map((x, i) => (
      <g key={i}>
        <ellipse cx={x} cy={1000} rx={200} ry={20} fill="#000" opacity={0.25} filter="url(#soft6)" />
        <rect x={x - 150} y={890} width={14} height={110} fill="#5a4a40" /><rect x={x + 136} y={890} width={14} height={110} fill="#5a4a40" />
        <rect x={x - 175} y={858} width={350} height={36} rx={6} fill="#c08f62" />
        <rect x={x - 175} y={858} width={350} height={8} rx={4} fill="#d9a878" />
        <rect x={x - 165} y={894} width={330} height={56} fill="#8d6648" />
        <rect x={x - 60 + (i % 2) * 40} y={846} width={90} height={14} rx={3} fill={["#e8e0cf", "#5b8fd6", "#d9534f", "#6cbf73", "#f2c14e"][i]} />
      </g>
    ))}
  </g>
);

/* ============================================================= SLOT room */
const slot_bg = () => (
  <g>
    <defs><RGrad id="slbg" cx={0.5} cy={0.5} r={0.7} stops={[[0, "#3b2463"], [1, "#0d0a1e"]]} /></defs>
    {full("url(#slbg)")}
    {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={X0 + rnd(i, 7) * W} cy={Y0 + rnd(i, 8) * H} r={10 + rnd(i, 9) * 40} fill={["#ff6fb5", "#ffd45a", "#6fd3ff", "#7cf29a"][i % 4]} opacity={0.12} filter="url(#soft14)" />)}
  </g>
);


/* ============================================================= NIGHT CITY (title) */
const night_sky = () => (
  <g>
    <defs>
      <Grad id="nsky" stops={[[0, "#0e1033"], [0.45, "#26215a"], [0.75, "#5a3f7e"], [1, "#b0678a"]]} />
      <RGrad id="nmoon" cx={0.72} cy={0.22} r={0.35} stops={[[0, "#fff4d6", 0.5], [0.25, "#c9b6ff", 0.18], [1, "#c9b6ff", 0]]} />
    </defs>
    {full("url(#nsky)")}
    <rect x={X0} y={Y0} width={W} height={H} fill="url(#nmoon)" />
    {Array.from({ length: 260 }, (_, i) => <circle key={i} cx={X0 + rnd(i, 1) * W} cy={Y0 + rnd(i, 2) * 1100} r={0.8 + rnd(i, 3) * 2.6} fill="#fff" opacity={0.25 + rnd(i, 4) * 0.7} />)}
    <circle cx={1600} cy={110} r={92} fill="#fff6dc" />
    <circle cx={1632} cy={92} r={86} fill="#2a2560" opacity={0.18} />
    {[[-380, 260, 900, 1], [520, 360, 1000, 2], [1500, 300, 900, 3], [2000, 420, 700, 4]].map(([x, y, w, sd], i) => (
      <Cloud key={i} x={x} y={y} w={w} seed={sd} top="#8f7fc4" body="#3a3270" under="#c27a9a" o={0.55} />
    ))}
    {Array.from({ length: 30 }, (_, i) => {
      const w = 90 + rnd(i, 3) * 130, h = 180 + rnd(i, 4) * 320, x = X0 + i * 100;
      return <rect key={i} x={x} y={900 - h} width={w} height={h + 500} fill="#3b2f63" opacity={0.75} />;
    })}
    <rect x={X0} y={760} width={W} height={300} fill="#d07a8e" opacity={0.25} filter="url(#soft30)" />
  </g>
);
const night_city = () => (
  <g>
    {Array.from({ length: 16 }, (_, i) => {
      const w = 170 + rnd(i, 7) * 160, h = 260 + rnd(i, 8) * 380, x = X0 + i * 190 + rnd(i, 9) * 40;
      const col = ["#2a2347", "#33295a", "#251f40", "#3a2f62"][i % 4];
      const cols = Math.max(2, Math.floor(w / 55)), rows = Math.floor(h / 70);
      return (
        <g key={i}>
          <rect x={x} y={1100 - h} width={w} height={h + 400} fill={col} />
          <rect x={x} y={1100 - h} width={w} height={10} fill="#4b3f78" />
          {i % 3 === 0 && <rect x={x + w / 2 - 4} y={1100 - h - 70} width={8} height={70} fill={col} />}
          {i % 3 === 0 && <circle cx={x + w / 2} cy={1100 - h - 74} r={7} fill="#ff5a6a" />}
          {Array.from({ length: cols * rows }, (_, k) => {
            const c = k % cols, r = Math.floor(k / cols); const lit = rnd(k, i + 20) < 0.36;
            return <rect key={k} x={x + 18 + c * ((w - 36) / cols)} y={1100 - h + 34 + r * 70} width={(w - 36) / cols - 16} height={36} rx={3} fill={lit ? "#ffd78a" : "#1c1734"} opacity={lit ? 0.95 : 0.9} />;
          })}
        </g>
      );
    })}
    <rect x={X0} y={1060} width={W} height={400} fill="#191433" />
  </g>
);

export const SETS: Record<string, () => React.ReactNode> = {
  ...CINE_SETS, ...GROW_SETS,
  night_sky, night_city,
  hosp_far, hosp_mid, hosp_ground, ward_bg, title_bg, street_far, street_mid, street_ground,
  kitchen_bg, kitchen_table, kitchen_lamp, class_bg, class_desks, slot_bg,
};
/** layers baked without the painterly wobble (sharp elements) */
export const NO_PAINT = new Set(["kitchen_lamp"]);
