"""Build the video timeline from aligned voice lines.
usage: python3 build_timeline.py <project_dir> [fps=24]
Reads script.json, align.json, audio/<speaker>.json|wav. Writes timeline.json and audio/voice.wav.
Each line is cut from its speaker file and placed back to back inside its scene; scenes follow
each other. Scene padding (lead/tail seconds) can be set per scene in script.json as "pad": [lead, tail].
A line may carry "hold": seconds of silence AFTER it, so the action on screen can finish before the next line.
Also writes mouth.json (global, per speaker, 0..100 per frame) and phrases.json (global times) for the scene code."""
import sys, json, os
import numpy as np, soundfile as sf

P = sys.argv[1]; FPS = int(sys.argv[2]) if len(sys.argv) > 2 else 24
S = json.load(open(f"{P}/script.json")); A = json.load(open(f"{P}/align.json"))
SR = 24000
src = {}
for sp, d in A.items():
    import subprocess
    tmp = f"{P}/audio/{d['file']}_24k.wav"
    if not os.path.exists(tmp):
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{P}/audio/{d['file']}.wav", "-ar", str(SR), "-ac", "1", tmp], check=True)
    src[sp], _ = sf.read(tmp, dtype="float32")
segs = {sp: json.load(open(f"{P}/audio/{d['file']}.json"))["segments"] for sp, d in A.items()}

GAP = 0.32
DEFAULT_PAD = [0.4, 0.5]
t = 0.0; scenes = []; placed = []
for sc in S["scenes"]:
    lead, tail = sc.get("pad", DEFAULT_PAD)
    st = t; cur = t + lead; lines = []
    for i, l in enumerate(sc["lines"]):
        al = next(r for r in A[l["sp"]]["lines"] if r["scene"] == sc["id"] and r["idx"] == i)
        d = al["end"] - al["start"]
        # sub-phrases inside this line (for acting cues), scene-local seconds
        sub = [{"t0": round(cur - st + max(0, s["start"] - al["start"]), 3), "t1": round(cur - st + min(d, s["end"] - al["start"]), 3), "text": s["text"]}
               for s in segs[l["sp"]] if s["end"] > al["start"] + 0.05 and s["start"] < al["end"] - 0.05]
        lines.append({"sp": l["sp"], "t0": round(cur - st, 3), "t1": round(cur - st + d, 3), "text": l["ru"], "phrases": sub})
        placed.append((l["sp"], al["start"], al["end"], cur))
        cur += d + GAP + float(l.get("hold", 0))
    cur -= GAP if sc["lines"] else 0
    end = cur + tail
    scenes.append({"id": sc["id"], "name": sc["name"], "start": round(st, 3), "dur": round(end - st, 3), "frames": int(round((end - st) * FPS)), "lines": lines})
    t = end
total = t
# voice track + per-speaker mouth envelopes
voice = np.zeros(int(total * SR) + SR, dtype="float32")
env = {sp: np.zeros(int(total * FPS) + 2) for sp in A}
for sp, a, b, at in placed:
    x = src[sp][int(a * SR): int(b * SR)].copy()
    f = int(0.03 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    i0 = int(at * SR); voice[i0:i0 + len(x)] += x
    hop = SR // FPS
    for k in range(0, len(x) - hop, hop):
        fr = int(round(at * FPS)) + k // hop
        env[sp][fr] = max(env[sp][fr], float(np.sqrt(np.mean(x[k:k + hop] ** 2))))
sf.write(f"{P}/audio/voice.wav", voice[: int(total * SR)], SR)
for sp in env:
    e = env[sp]; m = np.percentile(e[e > 0], 90) if (e > 0).any() else 1
    e = np.clip(e / m, 0, 1)
    e = np.where(e > 0.12, e, 0)
    env[sp] = e
for sc in scenes:
    f0 = int(round(sc["start"] * FPS))
    sc["mouth"] = {sp: [int(v * 100) for v in env[sp][f0:f0 + sc["frames"]]] for sp in env if sp != "narrator"}
json.dump({"fps": FPS, "duration": round(total, 3), "scenes": scenes}, open(f"{P}/timeline.json", "w"), ensure_ascii=False)
json.dump({sp: [int(v * 100) for v in env[sp]] for sp in env if sp != "narrator"}, open(f"{P}/mouth.json", "w"))
json.dump([{"scene": sc["id"], "sp": l["sp"], "t0": round(sc["start"] + l["t0"], 3), "t1": round(sc["start"] + l["t1"], 3), "text": l["text"]} for sc in scenes for l in sc["lines"]],
          open(f"{P}/phrases.json", "w"), ensure_ascii=False, indent=1)
for sc in scenes:
    print(f'{sc["id"]} {sc["start"]:7.2f} +{sc["dur"]:6.2f}s  {sc["frames"]:5d}f  {sc["name"]}')
print("total", round(total, 2))
