"""timeline.json -> scenes.json (ids SC01.., global start/end, frames incl. the 12-frame tail before a dissolve).
usage: python3 tools/make_scenes.py <projectDir> [S05=fadeblack,S06=fade,...]   (scenes not listed enter with a cut)"""
import json, sys
P = sys.argv[1]; enter = dict(kv.split("=") for kv in sys.argv[2].split(",")) if len(sys.argv) > 2 and sys.argv[2] else {}
T = json.load(open(f"{P}/timeline.json")); sc = []
for s in T["scenes"]:
    sc.append({"id": s["id"].replace("S", "SC"), "name": s["name"], "start": s["start"], "end": round(s["start"] + s["dur"], 3), "enter": enter.get(s["id"], "cut")})
for i, s in enumerate(sc):
    nxt = sc[i + 1]["enter"] if i + 1 < len(sc) else "cut"
    s["frames"] = int(round((s["end"] - s["start"]) * 24)) + (12 if nxt != "cut" else 0)
json.dump(sc, open(f"{P}/scenes.json", "w"), ensure_ascii=False, indent=1)
print(len(sc), "scenes,", sum(s["frames"] for s in sc), "frames,", round(sc[-1]["end"], 2), "s")
