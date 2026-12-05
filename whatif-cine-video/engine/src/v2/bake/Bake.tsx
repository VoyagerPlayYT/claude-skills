import React from "react";
import { AbsoluteFill } from "remotion";
import { PaintDefs } from "./kit";
import { SETS, NO_PAINT } from "./sets";
import { BAKE, useFonts } from "../core";
export const Bake: React.FC<{ layer: string }> = ({ layer }) => {
  useFonts();
  const draw = SETS[layer];
  return (
    <AbsoluteFill style={{ background: "transparent" }}>
      <svg width={BAKE.px} height={BAKE.py} viewBox={`${BAKE.x} ${BAKE.y} ${BAKE.w} ${BAKE.h}`}>
        <PaintDefs wobble={5} />
        <g filter={NO_PAINT.has(layer) ? undefined : layer.startsWith("cine_") ? "url(#cineTex)" : "url(#paint)"}>{draw ? draw() : null}</g>
      </svg>
    </AbsoluteFill>
  );
};
