// usage:  node render_long.mjs stills <projectDir> "t1,t2,..."   |   node render_long.mjs video <projectDir>
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs"; import path from "node:path";
const [, , mode, P, arg] = process.argv;
const long = JSON.parse(fs.readFileSync(`${P}/long.json`, "utf8"));
const browserExecutable = process.env.CHROME || undefined;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const common = { serveUrl, browserExecutable, chromeMode: process.env.CHROME ? "chrome-for-testing" : undefined, timeoutInMilliseconds: 240000 };
const composition = await selectComposition({ ...common, id: "DearLong", inputProps: long });
if (mode === "stills") {
  const outDir = `${P}/preview`; fs.mkdirSync(outDir, { recursive: true });
  for (const s of arg.split(",")) { await renderStill({ ...common, composition, inputProps: long, frame: Math.round(Number(s) * 24), imageFormat: "jpeg", jpegQuality: 86, output: `${outDir}/s_${s}.jpg` }); console.log("still", s); }
} else {
  const conc = Number(process.env.CONCURRENCY ?? 2);
  await renderMedia({ ...common, composition, inputProps: long, codec: "h264", crf: 18, x264Preset: "veryfast", muted: true, outputLocation: `${P}/video.mp4`, concurrency: conc });
  console.log("video", `${P}/video.mp4`);
}
