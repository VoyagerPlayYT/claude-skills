// usage:
//   node render_short.mjs stills "t1,t2,..." <outDir>     -> <outDir>/s_<t>.jpg
//   node render_short.mjs video <outFile.mp4>
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs"; import path from "node:path";
const [, , mode, arg2, arg3] = process.argv;
const browserExecutable = process.env.CHROME || undefined;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const common = { serveUrl, browserExecutable, chromeMode: process.env.CHROME ? "chrome-for-testing" : undefined, timeoutInMilliseconds: 180000 };
const composition = await selectComposition({ ...common, id: "DearShort", inputProps: {} });
if (mode === "stills") {
  const outDir = arg3; fs.mkdirSync(outDir, { recursive: true });
  for (const s of arg2.split(",")) {
    const fr = Math.round(Number(s) * 24);
    await renderStill({ ...common, composition, frame: fr, imageFormat: "jpeg", jpegQuality: 86, output: `${outDir}/s_${s}.jpg` });
    console.log("still", s);
  }
} else {
  const out = arg2; const conc = Number(process.env.CONCURRENCY ?? 2);
  await renderMedia({ ...common, composition, codec: "h264", crf: 18, x264Preset: "veryfast", muted: true, outputLocation: out, concurrency: conc });
  console.log("video", out);
}
