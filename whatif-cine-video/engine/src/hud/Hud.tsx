import React from "react";
import { clamp, easeOut } from "../lib/anim";

export const FONT = "'Rubik', 'Arial Black', sans-serif";
export const TAG = {
  green: { fg: "#7CF29A", glow: "rgba(90,240,130,0.75)" },
  yellow: { fg: "#FFD45A", glow: "rgba(255,205,70,0.75)" },
  orange: { fg: "#F7A64A", glow: "rgba(247,150,60,0.7)" },
  red: { fg: "#FF5252", glow: "rgba(255,70,70,0.8)" },
  blue: { fg: "#8CC8FF", glow: "rgba(120,190,255,0.75)" },
  gold: { fg: "#FFC93C", glow: "rgba(255,190,40,0.95)" },
};
export type TagColor = keyof typeof TAG;

/** Text that rolls vertically when value changes. changes: [{f, v}] sorted. */
export const Rolling: React.FC<{ frame: number; changes: { f: number; v: string }[]; dur?: number; height: number }> = ({ frame, changes, dur = 8, height }) => {
  let i = 0;
  for (let k = 0; k < changes.length; k++) if (frame >= changes[k].f) i = k;
  const cur = changes[i];
  const prev = i > 0 ? changes[i - 1] : null;
  const p = prev ? clamp((frame - cur.f) / dur) : 1;
  if (!prev || p >= 1) return <span>{cur.v}</span>;
  const e = easeOut(p);
  const blur = Math.sin(p * Math.PI) * 3.5;
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      <span style={{ visibility: "hidden" }}>{cur.v.length >= prev.v.length ? cur.v : prev.v}</span>
      <span style={{ position: "absolute", left: 0, right: 0, top: 0, textAlign: "center", transform: `translateY(${-e * height}px)`, opacity: 1 - e, filter: `blur(${blur}px)` }}>{prev.v}</span>
      <span style={{ position: "absolute", left: 0, right: 0, top: 0, textAlign: "center", transform: `translateY(${(1 - e) * height}px)`, opacity: e, filter: `blur(${blur}px)` }}>{cur.v}</span>
    </span>
  );
};

/** Floating label above a head. x,y = screen point of the pointer tip. */
export const Tag: React.FC<{ x: number; y: number; size: number; color: TagColor; children: React.ReactNode; scale?: number; opacity?: number }> = ({ x, y, size, color, children, scale = 1, opacity = 1 }) => {
  const c = TAG[color];
  const b = Math.max(2, size * 0.09);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -100%) scale(${scale})`, transformOrigin: "50% 100%", opacity }}>
      <div style={{
        fontFamily: FONT, fontWeight: 800, fontSize: size, color: c.fg, letterSpacing: size * 0.02, lineHeight: 1, whiteSpace: "nowrap",
        padding: `${size * 0.22}px ${size * 0.42}px ${size * 0.16}px`, borderRadius: size * 0.3,
        background: "rgba(24,26,32,0.86)", border: `${b}px solid ${c.fg}`,
        boxShadow: `0 0 ${size * 0.5}px ${c.glow}, inset 0 0 ${size * 0.3}px rgba(0,0,0,0.4)`,
        textShadow: `0 0 ${size * 0.35}px ${c.glow}`, textAlign: "center",
      }}>{children}</div>
      <div style={{ width: 0, height: 0, margin: "0 auto", borderLeft: `${size * 0.22}px solid transparent`, borderRight: `${size * 0.22}px solid transparent`, borderTop: `${size * 0.24}px solid ${c.fg}`, filter: `drop-shadow(0 0 ${size * 0.2}px ${c.glow})` }} />
    </div>
  );
};

export const DateStamp: React.FC<{ text: string; p: number }> = ({ text, p }) => (
  <div style={{ position: "absolute", left: 38, top: 30, transform: `rotate(-1.5deg) scale(${p})`, transformOrigin: "0% 50%", opacity: clamp(p * 2) }}>
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 32, color: "#F7E6CF", background: "#A3313A", border: "3px solid #D9585C", borderRadius: 14, padding: "8px 18px 5px", letterSpacing: 1, boxShadow: "0 4px 0 rgba(60,10,20,0.45)" }}>{text}</div>
  </div>
);

/** Two-line title: small white line + big colored line */
export const Title: React.FC<{ small: string; big: string; bigColor?: string; p: number; y?: number; size?: number }> = ({ small, big, bigColor = "#FFD43B", p, y = 640, size = 92 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: FONT, fontWeight: 800, transform: `scale(${0.6 + 0.4 * p})`, opacity: clamp(p * 1.6), lineHeight: 1.02 }}>
    <div style={{ fontSize: size * 0.46, marginBottom: size * 0.14, color: "#FFFFFF", letterSpacing: 1.5, textShadow: "0 4px 0 rgba(0,0,0,0.35), 0 0 18px rgba(0,0,0,0.35)" }}>{small}</div>
    <div style={{ fontSize: size, color: bigColor, letterSpacing: 1, textShadow: "0 6px 0 rgba(60,30,0,0.45), 0 0 26px rgba(0,0,0,0.35)" }}>{big}</div>
  </div>
);

export const Vignette: React.FC<{ k?: number }> = ({ k = 0.55 }) => (
  <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 52%, rgba(16,8,28,${k}) 100%)`, pointerEvents: "none" }} />
);
