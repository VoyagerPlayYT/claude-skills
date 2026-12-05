import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useMont, Letterbox, CFPS } from "../cine/CineTest";
import { SCENES } from "./registry";
/** renders one scene of the current project; time t is GLOBAL (start + frame/24), so scenes line up with the voice */
export const Scene: React.FC<{ id: string; start: number; frames: number; mouth: Record<string, number[]> }> = ({ id, start, mouth }) => {
  useMont();
  const f = useCurrentFrame();
  const t = start + f / CFPS;
  const C = SCENES[id];
  if (!C) return <AbsoluteFill style={{ background: "#300", color: "#fff", fontSize: 60 }}>нет сцены {id} в registry.ts</AbsoluteFill>;
  return <AbsoluteFill style={{ background: "#000" }}><C f={f} t={t} mouth={mouth} /><Letterbox /></AbsoluteFill>;
};
