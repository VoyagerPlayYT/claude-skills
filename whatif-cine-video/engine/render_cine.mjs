// reference look test: node render_cine.mjs stills "1.9,5.4,13" out/check   |   node render_cine.mjs video out/look.mp4
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs"; import path from "node:path";
const [,, mode, a, b] = process.argv;
const browserExecutable = process.env.CHROME || undefined;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const common = { serveUrl, browserExecutable, chromeMode: process.env.CHROME ? "chrome-for-testing" : undefined, timeoutInMilliseconds: 180000 };
const composition = await selectComposition({ ...common, id: "CineTest2", inputProps: {} });
if (mode === "stills") {
  fs.mkdirSync(b, { recursive: true });
  for (const ts of a.split(",").map(Number)) await renderStill({ ...common, composition, output: `${b}/t${ts.toFixed(1)}.jpg`, frame: Math.round(ts * 24), imageFormat: "jpeg", jpegQuality: 88 });
  console.log("stills ok");
} else { await renderMedia({ ...common, composition, codec: "h264", crf: 17, muted: true, outputLocation: a, concurrency: Number(process.env.CONCURRENCY ?? 2) }); console.log("video ok"); }
