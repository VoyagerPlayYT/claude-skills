/* CURRENT project: keep-1min (1-minute cinematic cut). Swap the import to render another project. */
import React from "react";
import * as Keep from "./keep1/scenes";
const pick = (m: any) => Object.fromEntries(Object.entries(m).filter(([k]) => /^SC\d\d$/.test(k)));
export const SCENES: Record<string, React.FC<any>> = { ...pick(Keep) } as any;
