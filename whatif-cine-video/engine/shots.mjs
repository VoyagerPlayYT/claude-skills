// node shots.mjs <projectDir> "SC01:0.7,2.2;SC03:5,6.3" <out.jpg>  -> renders stills at GLOBAL times, then a sheet
// node shots.mjs <projectDir> "SC05:*1.5"  <out.jpg>               -> a still every 1.5 s through SC05
// node shots.mjs <projectDir> "ALL:2"      <out.jpg>               -> QA pass of the WHOLE video: a still every 2 s of every scene,
//                                                                     sheets out_1.jpg, out_2.jpg … (20 stills each, labelled with scene + time)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs"; import path from "node:path"; import { execSync } from "node:child_process";
const [,, P, spec, out] = process.argv;
const scenes = JSON.parse(fs.readFileSync(`${P}/scenes.json`, "utf8"));
const mouth = fs.existsSync(`${P}/mouth.json`) ? JSON.parse(fs.readFileSync(`${P}/mouth.json`, "utf8")) : {};
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const common = { serveUrl, browserExecutable: process.env.CHROME, chromeMode: "chrome-for-testing", timeoutInMilliseconds: 180000 };
fs.mkdirSync(`${P}/check`, { recursive: true }); const files = [];
const every = (sc, step) => { const r = []; for (let x = sc.start + 0.4; x < sc.end - 0.15; x += step) r.push(+x.toFixed(2)); return r.join(","); };
const parts = spec.startsWith("ALL:") ? scenes.map((sc) => `${sc.id}:*${spec.slice(4)}`) : spec.split(";");
for (const part0 of parts) {
  let [id, ts] = part0.split(":"); const sc = scenes.find((s) => s.id === id);
  if (ts.startsWith("*")) ts = every(sc, Number(ts.slice(1)));
  const inputProps = { id, start: sc.start, frames: sc.frames, mouth };
  const composition = await selectComposition({ ...common, id: "Scene", inputProps });
  for (const tt of ts.split(",").map(Number)) {
    const fr = Math.max(0, Math.min(sc.frames - 1, Math.round((tt - sc.start) * 24)));
    const o = `${P}/check/${id}_${tt.toFixed(1)}.jpg`;
    await renderStill({ ...common, composition, inputProps, frame: fr, imageFormat: "jpeg", jpegQuality: 80, output: o }); files.push(o);
  }
}
const chunk = spec.startsWith("ALL:") ? 20 : files.length;
for (let c = 0; c * chunk < files.length; c++) {
  const part = files.slice(c * chunk, (c + 1) * chunk), name = chunk === files.length ? out : out.replace(/\.jpg$/, `_${c + 1}.jpg`);
  execSync(`python3 -c "
import sys
from PIL import Image, ImageDraw
fs=sys.argv[1:]; W,H=640,360; cols=4; rows=(len(fs)+cols-1)//cols
o=Image.new('RGB',(W*cols,H*rows),(20,20,24)); d=ImageDraw.Draw(o)
for i,f in enumerate(fs):
  im=Image.open(f).resize((W,H)); o.paste(im,((i%cols)*W,(i//cols)*H)); d.text(((i%cols)*W+8,(i//cols)*H+66),f.split('/')[-1],fill=(255,220,120))
o.save('${name}',quality=82)
" ${part.join(" ")}`);
  console.log("sheet", name);
}
