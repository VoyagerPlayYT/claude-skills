"""Align script lines to transcribed voice files.
usage: python3 align.py <script.json> <audio_dir> <lang> <out.json>
For each speaker file <audio_dir>/<file stem>.json (from transcribe.py) finds the start/end
of every script line of that speaker inside the file. Text is matched char-by-char
(difflib) so pauses inside a line, merged lines and small ASR errors are all fine."""
import sys, json, re, difflib, os

script, adir, lang, out = sys.argv[1:5]
S = json.load(open(script))

def norm(t):
    t = t.lower().replace("ё", "е")
    return re.sub(r"[^a-zа-я]", "", t)

result = {}
for sp in S["speakers"]:
    stem = os.path.splitext(sp["file"])[0]
    tj = os.path.join(adir, stem + ".json")
    lines = [(sc["id"], i, l[lang]) for sc in S["scenes"] for i, l in enumerate(sc["lines"]) if l["sp"] == sp["id"]]
    if not lines or not os.path.exists(tj):
        continue
    T = json.load(open(tj))
    # transcript chars with times (linear inside each segment)
    tchars, ttimes = [], []
    for seg in T["segments"]:
        n = norm(seg["text"])
        for k, ch in enumerate(n):
            tchars.append(ch)
            ttimes.append(seg["start"] + (seg["end"] - seg["start"]) * (k + 0.5) / max(1, len(n)))
    # script chars with line ids
    schars, sline = [], []
    for li, (_, _, txt) in enumerate(lines):
        for ch in norm(txt):
            schars.append(ch); sline.append(li)
    sm = difflib.SequenceMatcher(None, "".join(schars), "".join(tchars), autojunk=False)
    smap = [None] * len(schars)
    for a, b, size in sm.get_matching_blocks():
        for k in range(size):
            smap[a + k] = b + k
    # interpolate unmatched script chars
    known = [(i, m) for i, m in enumerate(smap) if m is not None]
    def tpos(i):
        if smap[i] is not None: return ttimes[smap[i]]
        prev = max([k for k in known if k[0] < i], default=None, key=lambda k: k[0])
        nxt = min([k for k in known if k[0] > i], default=None, key=lambda k: k[0])
        if prev and nxt:
            tp, tn = ttimes[prev[1]], ttimes[nxt[1]]
            return tp + (tn - tp) * (i - prev[0]) / (nxt[0] - prev[0])
        return ttimes[prev[1]] if prev else ttimes[nxt[1]]
    # snap to segment edges: line start -> start of segment containing it, end -> segment end
    segs = T["segments"]
    def seg_of(t):
        return min(segs, key=lambda s: 0 if s["start"] <= t <= s["end"] else min(abs(t - s["start"]), abs(t - s["end"])))
    rows = []
    for li, (sid, idx, txt) in enumerate(lines):
        ids = [i for i, l in enumerate(sline) if l == li]
        t0, t1 = tpos(ids[0]), tpos(ids[-1])
        s0, s1 = seg_of(t0), seg_of(t1)
        a = s0["start"] if t0 - s0["start"] < 0.6 else t0 - 0.08
        b = s1["end"] if s1["end"] - t1 < 0.6 else t1 + 0.12
        matched = sum(1 for i in ids if smap[i] is not None) / max(1, len(ids))
        rows.append({"scene": sid, "idx": idx, "start": round(a, 3), "end": round(b, 3), "match": round(matched, 2), "text": txt})
    # make lines non-overlapping and ordered
    for k in range(1, len(rows)):
        if rows[k]["start"] < rows[k - 1]["end"]:
            mid = (rows[k]["start"] + rows[k - 1]["end"]) / 2
            rows[k - 1]["end"] = round(mid, 3); rows[k]["start"] = round(mid, 3)
    # lines read without a pause share a boundary: move it to the quietest 20 ms within ±0.28 s so no word is clipped
    wavp = os.path.join(adir, stem + ".wav")
    if os.path.exists(wavp):
        import numpy as np, soundfile as sf
        x, sr = sf.read(wavp, dtype="float32"); w = int(0.02 * sr)
        rms = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, mode="same"))
        for k in range(1, len(rows)):
            if abs(rows[k]["start"] - rows[k - 1]["end"]) < 0.05:
                a0, b0 = max(0, int((rows[k]["start"] - 0.28) * sr)), min(len(x) - 1, int((rows[k]["start"] + 0.28) * sr))
                q = round((a0 + int(np.argmin(rms[a0:b0]))) / sr, 3); rows[k - 1]["end"] = q; rows[k]["start"] = q
    result[sp["id"]] = {"file": stem, "duration": T["duration"], "lines": rows}
    for r in rows:
        print(f'{sp["id"]:9s} {r["scene"]} {r["start"]:7.2f}-{r["end"]:7.2f} match={r["match"]:.2f}  {r["text"][:60]}')
json.dump(result, open(out, "w"), ensure_ascii=False, indent=1)
