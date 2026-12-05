// usage: node bake.mjs layer1,layer2,...   -> public/bake/<layer>.png
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const layers = process.argv[2].split(",");
const browserExecutable = process.env.CHROME || undefined;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const common = { serveUrl, browserExecutable, chromeMode: process.env.CHROME ? "chrome-for-testing" : undefined };
for (const layer of layers) {
  const inputProps = { layer };
  const composition = await selectComposition({ ...common, id: "Bake", inputProps });
  const t0 = Date.now();
  await renderStill({ ...common, composition, inputProps, output: `public/bake/${layer}.png`, imageFormat: "png", timeoutInMilliseconds: 240000 });
  if (process.env.JPG && process.env.JPG.split(",").includes(layer)) console.log("  -> opaque layer: convert to jpg with tools/to_jpg.py", layer);
  console.log("baked", layer, ((Date.now() - t0) / 1000).toFixed(0) + "s");
}
