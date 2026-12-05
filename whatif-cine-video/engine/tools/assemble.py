"""Join project scenes into FINAL.mp4: straight cuts or soft dissolves (scene "enter": cut | fade | fadeblack), then add the mix.
usage: python3 tools/assemble.py <projectDir>   (needs <projectDir>/scenes.json, scenes/*.mp4, audio/mix.wav)"""
import json, subprocess, sys
P = sys.argv[1]; XF = 0.5
sc = json.load(open(f"{P}/scenes.json"))
inp, parts = [], []
for k, s in enumerate(sc):
    inp += ["-i", f"{P}/scenes/{s['id']}.mp4"]
    nxt = sc[k + 1]["enter"] if k + 1 < len(sc) else "cut"
    keep = (s["end"] - s["start"]) + (XF if nxt != "cut" else 0)
    parts.append(f"[{k}:v]trim=duration={keep:.4f},setpts=PTS-STARTPTS,fps=24,format=yuv420p,settb=1/24[v{k}]")
last = "[v0]"
for k in range(1, len(sc)):
    s = sc[k]; out = f"[j{k}]"
    if s["enter"] == "cut": parts.append(f"{last}[v{k}]concat=n=2:v=1:a=0,settb=1/24{out}")
    else: parts.append(f"{last}[v{k}]xfade=transition={s['enter']}:duration={XF}:offset={s['start'] - sc[0]['start']:.4f},settb=1/24{out}")
    last = out
fc = ";".join(parts)
subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *inp, "-i", f"{P}/audio/mix.wav", "-filter_complex", fc, "-map", last, "-map", f"{len(sc)}:a",
                "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-tune", "animation", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", f"{P}/FINAL.mp4"], check=True)
print("FINAL.mp4 ready")
