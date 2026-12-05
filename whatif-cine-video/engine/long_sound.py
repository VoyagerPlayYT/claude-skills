"""Sound for a Dear Claude long-form tutorial. usage: python long_sound.py projects/<slug>
Calm educational bed + chapter whooshes + typing on code segments. Writes music/amb/sfx.wav."""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "tools"))
import numpy as np, soundfile as sf
import synth as S
from synth import t_, env_ad, fade, lp, hp, bp, noise, norm, SR

P = sys.argv[1]
long = json.load(open(f"{P}/long.json")); segs = long["segments"]; TOT = long["total"]
DUR = TOT + 0.5; N = int(DUR * SR)
mus, amb, sfx = np.zeros(N), np.zeros(N), np.zeros(N)

def put(b, x, at, g=1.0):
    i = int(at * SR)
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), len(b) - i)
    if n > 0: b[i:i + n] += x[:n] * g
def bed(b, x, a, z, g=1.0, fi=1.0, fo=1.4):
    L = int((z - a) * SR); y = np.resize(x, L).astype(float); put(b, fade(y, fi, fo), a, g)
def key(): return S.tick(2.0, 0.5)
def shimmer(d=1.0): return S.M(*[S.bell(f, d) * 0.14 for f in (2093, 2637, 3136)])

# calm music bed across the whole thing, shifting gently per third
third = TOT / 3
for i, (ch, mood) in enumerate([(["C","G","Am","F"],"warm"),(["Am","F","C","G"],"warm"),(["F","C","G","Am"],"build")]):
    a = 0.3 + i * third
    put(mus, fade(S.music_section(third + 1.0, ch, 72, mood, seed=i), 1.2, 1.8), a, 0.34)

# ambience: soft room tone
bed(amb, S.room(DUR), 0.0, DUR, 0.3)

# per-segment sfx
for s in segs:
    st, ty = s["start"], s["type"]
    if ty == "title":
        put(sfx, S.M(norm(S.boom(1.4), 1) * 0.5, S.M(*[S.bell(f, 0.9) * 0.12 for f in (784, 1046)])), st - 0.1, 0.5)
        put(sfx, norm(S.whoosh(0.5, True, 0.9), 1), st - 0.15, 0.3)
    elif ty == "code":
        k = st + 0.3; end = st + min(s["dur"], 4.2)
        while k < end:
            put(sfx, key(), k, 0.18); k += 0.075
    elif ty in ("model",):
        for j in range(len(s.get("blocks", []))): put(sfx, S.M(S.tick(1.4,0.8), S.bell(1500,0.4)*0.2), st + 0.3 + j*0.25, 0.3)
    elif ty == "split":
        put(sfx, norm(S.whoosh(0.4, True, 0.8), 1), st + 0.1, 0.25); put(sfx, shimmer(0.9), st + s["dur"]*0.5, 0.25)
    elif ty in ("point","outro"):
        put(sfx, shimmer(0.9), st + 0.15, 0.22)

for name, b in (("music", mus), ("amb", amb), ("sfx", sfx)):
    sf.write(f"{P}/audio/{name}.wav", norm(b, 0.9).astype(np.float32), SR)
print("long sound ok", round(DUR, 2))
