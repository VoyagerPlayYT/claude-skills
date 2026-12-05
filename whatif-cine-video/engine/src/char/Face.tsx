import React from "react";

export type Expr =
  | "neutral" | "bored" | "smug" | "sleep" | "shock" | "happy" | "laugh"
  | "angry" | "sad" | "worried" | "skeptic";

type EyeSpec = { kind: "open" | "happy" | "sleep"; lid: number; tilt: number; scale: number; pupil: number; lidL?: number };
type MouthKind = "line" | "smile" | "smirk" | "frown" | "O" | "grin" | "yell" | "wavy" | "small";
const EXPR: Record<Expr, { eye: EyeSpec; mouth: MouthKind }> = {
  neutral: { eye: { kind: "open", lid: 0.08, tilt: 0, scale: 1, pupil: 1 }, mouth: "line" },
  bored:   { eye: { kind: "open", lid: 0.52, tilt: 0, scale: 1, pupil: 1 }, mouth: "line" },
  smug:    { eye: { kind: "open", lid: 0.48, tilt: -0.08, scale: 1, pupil: 1 }, mouth: "smirk" },
  sleep:   { eye: { kind: "sleep", lid: 1, tilt: 0, scale: 1, pupil: 1 }, mouth: "small" },
  shock:   { eye: { kind: "open", lid: 0, tilt: 0, scale: 1.18, pupil: 0.72 }, mouth: "O" },
  happy:   { eye: { kind: "happy", lid: 1, tilt: 0, scale: 1, pupil: 1 }, mouth: "smile" },
  laugh:   { eye: { kind: "happy", lid: 1, tilt: 0, scale: 1, pupil: 1 }, mouth: "grin" },
  angry:   { eye: { kind: "open", lid: 0.42, tilt: 0.42, scale: 1, pupil: 1 }, mouth: "frown" },
  sad:     { eye: { kind: "open", lid: 0.3, tilt: -0.38, scale: 1, pupil: 1 }, mouth: "frown" },
  worried: { eye: { kind: "open", lid: 0.05, tilt: -0.25, scale: 1.08, pupil: 0.85 }, mouth: "wavy" },
  skeptic: { eye: { kind: "open", lid: 0.5, tilt: 0, scale: 1, pupil: 1, lidL: 0.15 }, mouth: "smirk" },
};

const WHITE = "#F4EFE6";
const BLACK = "#141218";
const PINK = "#EFA3A6";

/** Face drawn in head-local coords (head radius 95, center 0,0). */
export const Face: React.FC<{
  expr: Expr; turn?: number; look?: { x: number; y: number }; blink?: number; talk?: number; spiral?: boolean; id: string;
}> = ({ expr, turn = 0, look = { x: 0, y: 0 }, blink = 0, talk = 0, spiral = false, id }) => {
  const e = EXPR[expr];
  const ox = turn * 24;
  const eyes = [-1, 1].map((side) => {
    const cx = ox + side * 33 - turn * side * 4; // far eye slightly closer when turned
    const cy = -10;
    const rx = 21 * e.eye.scale, ry = 23 * e.eye.scale;
    const k = `${id}-eye${side}`;
    if (e.eye.kind !== "open") {
      const up = e.eye.kind === "happy" ? -1 : 1;
      return <path key={k} d={`M ${cx - 17} ${cy + 2} Q ${cx} ${cy + 2 + up * 13} ${cx + 17} ${cy + 2}`} stroke={WHITE} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
    }
    const baseLid = side === -1 && e.eye.lidL !== undefined ? e.eye.lidL : e.eye.lid;
    const lid = Math.max(baseLid, blink);
    // tilt: positive => inner corners lower (angry). inner side is toward center (x * -side)
    const tilt = e.eye.tilt * (1 - blink);
    const yInner = cy - ry + lid * 2 * ry + tilt * ry;
    const yOuter = cy - ry + lid * 2 * ry - tilt * ry;
    const xi = cx - side * (rx + 4), xo = cx + side * (rx + 4);
    return (
      <g key={k}>
        <clipPath id={k}><ellipse cx={cx} cy={cy} rx={rx} ry={ry} /></clipPath>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={WHITE} />
        <circle cx={cx + look.x * 8 + turn * 4} cy={cy + look.y * 8 + 2} r={9 * e.eye.pupil} fill={BLACK} clipPath={`url(#${k})`} />
        {lid > 0.001 || Math.abs(tilt) > 0 ? (
          <polygon clipPath={`url(#${k})`} fill={BLACK}
            points={`${xi},${cy - ry - 40} ${xo},${cy - ry - 40} ${xo},${yOuter} ${xi},${yInner}`} />
        ) : null}
        {spiral ? (
          <g>
            <circle cx={cx} cy={cy} r={27} fill="none" stroke={WHITE} strokeWidth={4.5} />
            <path d={`M ${cx} ${cy} m -4 0 a 4 4 0 1 1 8 0 a 8 8 0 1 1 -16 0 a 12 12 0 1 1 24 0 a 16 16 0 1 1 -32 0`} fill="none" stroke={BLACK} strokeWidth={2.6} />
          </g>
        ) : null}
      </g>
    );
  });

  // mouth — talking overrides with an O of variable height
  const mx = ox * 1.05, my = 46;
  let mouth: React.ReactNode;
  const kind: MouthKind = talk > 0.25 ? "O" : e.mouth;
  const w = { stroke: WHITE, strokeWidth: 5, fill: "none", strokeLinecap: "round" as const };
  switch (kind) {
    case "line": mouth = <path d={`M ${mx - 15} ${my} L ${mx + 15} ${my}`} {...w} />; break;
    case "small": mouth = <path d={`M ${mx - 8} ${my} L ${mx + 8} ${my}`} {...w} />; break;
    case "smile": mouth = <path d={`M ${mx - 22} ${my - 6} Q ${mx} ${my + 16} ${mx + 22} ${my - 6}`} {...w} />; break;
    case "smirk": mouth = <path d={`M ${mx - 18} ${my} Q ${mx + 4} ${my + 9} ${mx + 22} ${my - 8}`} {...w} />; break;
    case "frown": mouth = <path d={`M ${mx - 18} ${my + 8} Q ${mx} ${my - 8} ${mx + 18} ${my + 8}`} {...w} />; break;
    case "wavy": mouth = <path d={`M ${mx - 18} ${my} q 6 -6 12 0 t 12 0 t 12 0`} {...w} />; break;
    case "grin":
      mouth = <g><path d={`M ${mx - 26} ${my - 8} Q ${mx} ${my + 30} ${mx + 26} ${my - 8} Z`} fill={WHITE} />
        <path d={`M ${mx - 12} ${my + 10} Q ${mx} ${my + 3} ${mx + 12} ${my + 10} Q ${mx} ${my + 17} ${mx - 12} ${my + 10}`} fill={PINK} /></g>;
      break;
    case "yell":
      mouth = <ellipse cx={mx} cy={my + 4} rx={17} ry={21} fill={PINK} stroke={WHITE} strokeWidth={4.5} />; break;
    case "O": {
      const h = talk > 0.25 ? 6 + talk * 12 : 15;
      mouth = <ellipse cx={mx} cy={my + 2} rx={talk > 0.25 ? 10 + talk * 3 : 12} ry={h} fill={PINK} stroke={WHITE} strokeWidth={4.5} />;
      break;
    }
  }
  return <g>{eyes}{mouth}</g>;
};
