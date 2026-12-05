import React, { useEffect, useState } from "react";
import { AbsoluteFill, Img, staticFile, delayRender, continueRender, random } from "remotion";
import "@fontsource/rubik/800.css";
import "@fontsource/rubik/900.css";
import { clamp, easeInOut, lerp, pop } from "../lib/anim";
import { TAG, TagColor } from "../hud/Hud";

export const FPS = 30;
export const FONT = "'Rubik', 'Arial Black', sans-serif";
export type Cam = { x: number; y: number; z: number; r?: number };
/** world rect that baked layers cover */
export const BAKE = { x: -480, y: -270, w: 2880, h: 1620, px: 3840, py: 2160 };

export const useFonts = () => {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => { Promise.all([document.fonts.load("800 40px Rubik"), document.fonts.load("900 40px Rubik")]).then(() => continueRender(h)); }, [h]);
};

/** camera for a layer with parallax factor p (1 = subject plane, <1 far, >1 near) */
export const layerCam = (c: Cam, p: number): Cam => ({ x: 960 + (c.x - 960) * p, y: 540 + (c.y - 540) * p, z: 1 + (c.z - 1) * p, r: (c.r ?? 0) * Math.min(1, p) });
export const camCss = (c: Cam) => `translate(960px,540px) rotate(${c.r ?? 0}deg) scale(${c.z}) translate(${-c.x}px,${-c.y}px)`;
export const project = (c: Cam, wx: number, wy: number) => {
  const r = ((c.r ?? 0) * Math.PI) / 180, dx = (wx - c.x) * c.z, dy = (wy - c.y) * c.z;
  return { x: 960 + dx * Math.cos(r) - dy * Math.sin(r), y: 540 + dx * Math.sin(r) + dy * Math.cos(r) };
};

/** a world layer: children are drawn in world units; blur in screen px */
export const Layer: React.FC<{ cam: Cam; p?: number; blur?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ cam, p = 1, blur = 0, children, style }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "0 0", transform: camCss(layerCam(cam, p)), filter: blur ? `blur(${blur}px)` : undefined, ...style }}>{children}</div>
);
export const Baked: React.FC<{ name: string }> = ({ name }) => (
  <Img src={staticFile(`bake/${name.includes(".") ? name : name + ".png"}`)} style={{ position: "absolute", left: BAKE.x, top: BAKE.y, width: BAKE.w, height: BAKE.h }} />
);
/** live SVG inside a layer, in world coordinates */
export const Live: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: "absolute", left: BAKE.x, top: BAKE.y, overflow: "visible" }} width={BAKE.w} height={BAKE.h} viewBox={`${BAKE.x} ${BAKE.y} ${BAKE.w} ${BAKE.h}`}>{children}</svg>
);

/* ---------------- post: grain, grade, vignette, flashes */
export const Post: React.FC<{ f: number; grade?: string; vignette?: number; grain?: number; warm?: number }> = ({ f, grade, vignette = 0.5, grain = 0.07, warm = 0 }) => {
  const ox = Math.floor(random(`gx${f}`) * 512), oy = Math.floor(random(`gy${f}`) * 512);
  return (
    <>
      {grade && <div style={{ position: "absolute", inset: 0, background: grade, mixBlendMode: "soft-light" }} />}
      {warm > 0 && <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 70% 30%, rgba(255,190,120,${warm}) 0%, rgba(255,190,120,0) 60%)`, mixBlendMode: "screen" }} />}
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 50%, rgba(14,6,26,${vignette}) 100%)` }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${staticFile("fx/grain.png")})`, backgroundPosition: `${ox}px ${oy}px`, opacity: grain, mixBlendMode: "overlay" }} />
    </>
  );
};

/* ---------------- tags: big, glowing, always inside the safe area */
export const SAFE = { l: 110, r: 1810, t: 120, b: 1000 };
export const Tag2: React.FC<{ x: number; y: number; size: number; color: TagColor; p?: number; children: React.ReactNode; clampIn?: boolean; tilt?: number }> = ({ x, y, size, color, p = 1, children, clampIn = true, tilt = 0 }) => {
  const c = TAG[color];
  const s = Math.max(30, Math.min(110, size));
  const w = s * 0.62 * String(typeof children === "string" ? children : "0000000").length + s;
  const cx = clampIn ? clamp(x, SAFE.l + w / 2, SAFE.r - w / 2) : x;
  const cy = clampIn ? clamp(y, SAFE.t + s * 1.4, SAFE.b) : y;
  if (p <= 0.001) return null;
  if (clampIn && (x < -60 || x > 1980 || y < -200 || y > 1300)) return null;
  return (
    <div style={{ position: "absolute", left: cx, top: cy, transform: `translate(-50%, -100%) rotate(${tilt}deg) scale(${p})`, transformOrigin: "50% 100%", opacity: clamp(p * 2) }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: s, color: c.fg, letterSpacing: s * 0.02, lineHeight: 1, whiteSpace: "nowrap",
        padding: `${s * 0.22}px ${s * 0.42}px ${s * 0.16}px`, borderRadius: s * 0.3, background: "rgba(20,22,30,0.88)", border: `${Math.max(3, s * 0.09)}px solid ${c.fg}`,
        boxShadow: `0 0 ${s * 0.6}px ${c.glow}, 0 ${s * 0.12}px ${s * 0.3}px rgba(0,0,0,0.45)`, textShadow: `0 0 ${s * 0.35}px ${c.glow}` }}>{children}</div>
      <div style={{ width: 0, height: 0, margin: "0 auto", borderLeft: `${s * 0.22}px solid transparent`, borderRight: `${s * 0.22}px solid transparent`, borderTop: `${s * 0.24}px solid ${c.fg}` }} />
    </div>
  );
};

/* ---------------- shot timing helpers */
export type ShotProps = { start: number; dur: number; frames: number; mouth: Record<string, number[]>; cues: Record<string, number>; idx: number };
export type S = ShotProps & { f: number; t: number; g: number };
/** local time of a cue */
export const cue = (s: S, name: string) => (s.cues[name] ?? 999) - s.start;
/** springy appear factor for a cue */
export const ap = (s: S, name: string, delay = 0) => pop(s.f, Math.round((cue(s, name) + delay) * FPS));
export const after = (s: S, name: string) => s.t >= cue(s, name);
export const mouthAt = (s: S, sp: string) => ((s.mouth[sp] ?? [])[Math.round(s.g * FPS)] ?? 0) / 100;
/** camera over the shot: a -> b with easing, plus optional snap/whip moments */
export const move = (s: S, a: Cam, b: Cam, ease = 0.65): Cam => {
  const k = clamp(s.t / (s.dur || 1)); const e = easeInOut(k) * ease + k * (1 - ease);
  return { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), z: lerp(a.z, b.z, e), r: lerp(a.r ?? 0, b.r ?? 0, e) };
};
/** whip-pan in/out: returns extra x offset (px, screen) and blur */
export const whip = (s: S, dirIn = 1, dirOut = 1, len = 0.18, hasIn = true, hasOut = true) => {
  let off = 0, blur = 0;
  if (hasIn && s.t < len) { const k = 1 - s.t / len; off += dirIn * 900 * k * k; blur += 26 * k; }
  const tl = s.dur - s.t;
  if (hasOut && tl < len) { const k = 1 - tl / len; off -= dirOut * 900 * k * k; blur += 26 * k; }
  return { off, blur };
};
export const snapZoom = (s: S, at: number, amount = 0.6, len = 0.25) => {
  const k = clamp((s.t - at) / len); return 1 + amount * (1 - Math.pow(1 - k, 3));
};
export const shakeXY = (s: S, hits: number[], amp = 14) => {
  let x = 0, y = 0;
  for (const h of hits) { const d = s.t - h; if (d >= 0 && d < 0.4) { const k = (1 - d / 0.4) * amp; x += Math.sin(d * 85) * k; y += Math.cos(d * 97) * k; } }
  return { x, y };
};

export const Frame2: React.FC<{ bg?: string; children: React.ReactNode; shift?: { off: number; blur: number }; shake?: { x: number; y: number } }> = ({ bg = "#120e1c", children, shift, shake }) => (
  <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: `translate(${(shift?.off ?? 0) + (shake?.x ?? 0)}px, ${shake?.y ?? 0}px)`, filter: shift && shift.blur > 0.5 ? `blur(${shift.blur}px)` : undefined }}>
      {children}
    </AbsoluteFill>
  </AbsoluteFill>
);

export const BigTitle: React.FC<{ small: string; big: string; p1: number; p2: number; y?: number; size?: number; color?: string }> = ({ small, big, p1, p2, y = 380, size = 104, color = "#FFD43B" }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: FONT, fontWeight: 900, lineHeight: 1.05 }}>
    <div style={{ fontSize: size * 0.5, color: "#fff", marginBottom: size * 0.18, transform: `scale(${0.4 + 0.6 * p1})`, opacity: clamp(p1 * 2), textShadow: "0 5px 0 rgba(0,0,0,.35)" }}>{small}</div>
    <div style={{ fontSize: size, color, transform: `scale(${0.3 + 0.7 * p2})`, opacity: clamp(p2 * 2), textShadow: "0 8px 0 rgba(70,30,0,.5), 0 0 40px rgba(255,200,60,.45)" }}>{big}</div>
  </div>
);
