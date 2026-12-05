// usage:
//   node render_scenes.mjs stills <projectDir> <ids|all> [n=4]      -> <projectDir>/preview/<id>_<sec>.jpg
//   node render_scenes.mjs scenes <projectDir> <ids|all>             -> <projectDir>/scenes/<id>.mp4  (SKIP_DONE=1 skips finished)
// <projectDir>/scenes.json: [{ "id": "SC01", "start": 0, "end": 4.2, "frames": 113, "enter": "cut|fade|fadeblack", "name": "..." }]
// frames already include the 0.5 s tail when the NEXT scene enters with a fade.
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs"; import path from "node:path";
const [,, mode, P, idsArg, nArg] = process.argv;
const scenes = JSON.parse(fs.readFileSync(`${P}/scenes.json`, "utf8"));
const mouth = fs.existsSync(`${P}/mouth.json`) ? JSON.parse(fs.readFileSync(`${P}/mouth.json`, "utf8")) : {};
const ids = idsArg && idsArg !== "all" ? idsArg.split(",") : scenes.map((s) => s.id);
const browserExecutable = process.env.CHROME || undefined;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const common = { serveUrl, browserExecutable, chromeMode: process.env.CHROME ? "chrome-for-testing" : undefined, timeoutInMilliseconds: 180000 };
const conc = Number(process.env.CONCURRENCY ?? 2);
const outDir = mode === "stills" ? `${P}/preview` : `${P}/scenes`; fs.mkdirSync(outDir, { recursive: true });
for (const id of ids) {
  const sc = scenes.find((s) => s.id === id);
  const inputProps = { id, start: sc.start, frames: sc.frames, mouth };
  const composition = await selectComposition({ ...common, id: "Scene", inputProps });
  if (mode === "stills") {
    const n = Number(nArg ?? 4);
    for (let k = 0; k < n; k++) {
      const fr = Math.round(((k + 0.5) / n) * (Math.round((sc.end - sc.start) * 24) - 1));
      await renderStill({ ...common, composition, inputProps, frame: fr, imageFormat: "jpeg", jpegQuality: 85, output: `${outDir}/${id}_${(sc.start + fr / 24).toFixed(1)}.jpg` });
    }
    console.log("stills", id);
  } else {
    const fin = `${outDir}/${id}.mp4`, tmp = `${outDir}/${id}.tmp.mp4`;
    if (process.env.SKIP_DONE && fs.existsSync(fin)) { console.log("skip", id); continue; }
    for (let a = 1; a <= 3; a++) {
      try { await renderMedia({ ...common, composition, inputProps, codec: "h264", crf: 17, x264Preset: "veryfast", muted: true, outputLocation: tmp, concurrency: conc }); break; }
      catch (e) { console.log("retry", id, a, String(e).slice(0, 200)); if (a === 3) throw e; }
    }
    fs.renameSync(tmp, fin); console.log("scene", id);
  }
}
