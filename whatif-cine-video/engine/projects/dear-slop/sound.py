"""Generic sound for a Dear Claude episode. Reads ep.json (fixAt, total, beats).
Writes audio/music.wav, amb.wav, sfx.wav sized to the voice. Copyable across episodes."""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tools"))
import numpy as np, soundfile as sf
import synth as S
from synth import t_, env_ad, fade, lp, hp, bp, noise, norm, SR

P = os.path.dirname(os.path.abspath(__file__))
ep = json.load(open(f"{P}/ep.json"))
TOT = ep["total"]; FIX = ep["fixAt"]; beats = ep["beats"]
DUR = TOT + 0.5; N = int(DUR * SR)
mus, amb, sfx = np.zeros(N), np.zeros(N), np.zeros(N)

def put(b, x, at, g=1.0):
    i = int(at * SR)
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), len(b) - i)
    if n > 0: b[i:i + n] += x[:n] * g
def bed(b, x, a, z, g=1.0, fi=0.6, fo=0.8):
    L = int((z - a) * SR); y = np.resize(x, L).astype(float); put(b, fade(y, fi, fo), a, g)
def key(): return S.tick(2.0, 0.5)
def shimmer(d=1.0): return S.M(*[S.bell(f, d) * 0.16 for f in (2093, 2637, 3136)])
def ascend():  # Claude's fix: rising arpeggio
    out = np.zeros(int(1.6 * SR))
    for i, n in enumerate(("C", "E", "G", "C", "E")): put(out, S.pluck(S.hz(n, 5 if i < 3 else 6), 1.0) * 0.5, i * 0.14)
    return out

# SCORE: uneasy during the problem, warm/resolve after the fix
put(mus, fade(S.music_section(FIX + 1.0, ["Am", "F", "Dm", "E"], 80, "sad", seed=1), 0.8, 1.2), 0.3, 0.42)
put(mus, fade(S.music_section(TOT - FIX + 1.0, ["C", "G", "Am", "F"], 86, "build", seed=2), 0.8, 1.6), FIX, 0.52)
for q, n in enumerate(("C", "E", "G", "C")): put(mus, S.pluck(S.hz(n, 5 if q < 3 else 6), 2.4) * 0.4, FIX + 1.0 + q * 0.3)

# AMBIENCE: quiet room + computer hum
bed(amb, S.room(DUR) + S.hum(DUR, 60) * 0.1, 0.0, DUR, 0.4)

# SFX: typing while Claude diagnoses/speaks, then the live fix
for b in beats:
    if b["sp"] == "cla" and b["start"] < FIX:
        k = b["start"]
        while k < b["end"]:
            put(sfx, key(), k, 0.22); k += 0.085
put(sfx, ascend(), FIX - 0.1, 0.5)                       # Claude starts fixing
put(sfx, fade(shimmer(2.2), 0.1, 0.6), FIX, 0.35)
for i in range(len(ep["lines"])):                        # satisfying tick per line fixed
    put(sfx, S.M(S.tick(1.5, 1.0), S.bell(1900, 0.5) * 0.3), FIX + 0.75 + i * 0.6, 0.5)
put(sfx, S.M(norm(S.boom(1.0), 1) * 0.3, shimmer(1.4)), FIX + 1.1, 0.4)   # metric flips
put(sfx, shimmer(1.4), TOT - 1.9, 0.3)                   # outro sparkle

for name, b in (("music", mus), ("amb", amb), ("sfx", sfx)):
    sf.write(f"{P}/audio/{name}.wav", norm(b, 0.9).astype(np.float32), SR)
print("sound ok", round(DUR, 2))
