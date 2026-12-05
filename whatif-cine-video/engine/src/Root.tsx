import React from "react";
import { Composition, Still } from "remotion";
import { Bake } from "./v2/bake/Bake";
import { CineTest2 } from "./cine/CineTest2";
import { Scene } from "./project/Scene";
import { DearShort } from "./project/dear/short";
import { DearEp } from "./project/dear/ep";
import { DearLong } from "./project/dear/long";
export const Root: React.FC = () => (
  <>
    {/* project scenes: id + global start time + frames come from scenes.json via render_scenes.mjs */}
    <Composition id="Scene" component={Scene as any} durationInFrames={48} fps={24} width={1920} height={1080}
      defaultProps={{ id: "H1", start: 0, frames: 48, mouth: {} }} calculateMetadata={({ props }: any) => ({ durationInFrames: props.frames })} />
    {/* Dear Claude — vertical Short (9:16) */}
    <Composition id="DearShort" component={DearShort} durationInFrames={930} fps={24} width={1080} height={1920} />
    {/* Dear Claude — reusable episode engine (config via inputProps) */}
    <Composition id="DearEp" component={DearEp as any} durationInFrames={960} fps={24} width={1080} height={1920}
      defaultProps={{ slug: "demo", total: 40, fixAt: 30, metric: { label: "BUGS", from: "99", to: "0" }, lines: [], beats: [] } as any}
      calculateMetadata={({ props }: any) => ({ durationInFrames: Math.round((props.total || 40) * 24) })} />
    {/* Dear Claude — horizontal long-form tutorial (config via inputProps) */}
    <Composition id="DearLong" component={DearLong as any} durationInFrames={1440} fps={24} width={1920} height={1080}
      defaultProps={{ part: "PART 1", total: 60, segments: [{ start: 0, dur: 60, type: "hook", text: "Dear Claude" }] } as any}
      calculateMetadata={({ props }: any) => ({ durationInFrames: Math.round((props.total || 60) * 24) })} />
    {/* reference look test (20 s): hook, title, story */}
    <Composition id="CineTest2" component={CineTest2} durationInFrames={480} fps={24} width={1920} height={1080} />
    {/* background baking: node bake.mjs layer1,layer2 */}
    <Still id="Bake" component={Bake as any} width={3840} height={2160} defaultProps={{ layer: "cine_kitchen_bg" }} />
  </>
);
