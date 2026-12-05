"""Sound for "What if you could only keep what you gave away?" (1-minute cut).
Writes audio/music.wav, audio/amb.wav, audio/sfx.wav (same length as the voice)."""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tools"))
import numpy as np, soundfile as sf
import synth as S
from synth import t_, env_ad, fade, lp, hp, bp, noise, norm, SR

P = os.path.dirname(os.path.abspath(__file__))
DUR = json.load(open(f"{P}/timeline.json"))["duration"] + 0.5
N = int(DUR * SR)
mus, amb, sfx = np.zeros(N), np.zeros(N), np.zeros(N)

def put(b, x, at, g=1.0):
    i = int(at * SR)
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), len(b) - i)
    if n > 0: b[i:i + n] += x[:n] * g
def bed(b, x, a, z, g=1.0, fi=0.8, fo=1.0):
    L = int((z - a) * SR); y = np.resize(x, L).astype(float); put(b, fade(y, fi, fo), a, g)
def piano(f, d=2.6, v=1.0):
    t = t_(d); x = sum(np.sin(2 * np.pi * f * h * t) * a for h, a in [(1, 1), (2, 0.4), (3, 0.14), (4, 0.05)])
    return x * np.exp(-t * 2.0) * (1 - np.exp(-t * 300)) * v
def waves(d):
    t = t_(d); m = 0.5 + 0.5 * np.sin(2 * np.pi * 0.11 * t) ** 2
    return lp(noise(d), 700) * m * 1.2 + hp(noise(d), 2500) * m * 0.15
def shimmer(d=0.9): return S.M(*[S.bell(f, d) * 0.16 for f in (2093, 2637, 3136)])
def crumble(d=0.9): t = t_(d); return lp(noise(d), 240) * np.exp(-t * 3.5) * 1.1 + bp(noise(d), 300, 1400) * np.exp(-t * 5) * 0.4

# ===================================================== SCORE
SECT = [  # start, end, chords, bpm, mood, gain
    (0.30, 11.14, ["Am", "F", "C", "G"], 66, "warm", 0.40),
    (11.60, 26.72, ["C", "Am", "F", "G"], 76, "warm", 0.52),
    (26.72, 33.92, ["Am", "F", "C", "G"], 76, "warm", 0.50),
    (33.92, 40.74, ["Am", "Em", "F", "C"], 68, "sad", 0.50),
    (40.74, 55.96, ["C", "G", "Am", "F"], 72, "warm", 0.56),
]
for i, (a, z, ch, bpm, mood, g) in enumerate(SECT):
    x = S.music_section(z - a + 1.0, ch, bpm, mood, seed=i)
    put(mus, fade(x, 1.0, 1.6), a, g)
# riser into the title + hit
rise = S.pad_note(130.8, 11.14, 1.1) + S.pad_note(196.0, 11.14, 1.1) * 0.6
put(mus, norm(rise * np.linspace(0.1, 1, len(rise)) ** 2, 1), 0.3, 0.42)
put(sfx, norm(S.boom(2.2), 1), 11.2, 0.85)
# piano motif on the emotional beats (title, let-go, the question)
for at, notes in [(12.0, ("C", "E", "G")), (37.6, ("A", "C", "E")), (49.0, ("C", "E", "G", "C")), (53.2, ("F", "A", "C"))]:
    for q, n in enumerate(notes): put(mus, piano(S.hz(n, 5 if q < 3 else 6), 3.0, 0.5), at + q * 0.34)

# ===================================================== AMBIENCE
bed(amb, S.room(12), 0.0, 11.14, 0.5)
bed(amb, S.pad_note(98, 5, 0.4), 11.14, 15.52, 0.2)
bed(amb, S.city(12) * 0.5 + S.wind(12) * 0.4 + S.birds(12, 5) * 0.2, 15.52, 26.72, 0.55)
bed(amb, S.room(8) + S.hum(8, 60) * 0.08, 26.72, 33.92, 0.45)
bed(amb, S.room(8) * 0.7, 33.92, 40.74, 0.4)
bed(amb, waves(16) + S.wind(16) * 0.4 + S.birds(16, 6) * 0.2, 40.74, DUR, 0.6, 1.0, 3.0)

# ===================================================== FOLEY / SFX
# title swoosh + scene joins
put(sfx, norm(S.whoosh(0.5, True, 1.0), 1), 11.0, 0.35)
put(sfx, norm(S.whoosh(0.6, True, 0.8), 1), 15.3, 0.3)     # into the street
put(sfx, norm(S.whoosh(0.5, False, 0.7), 1), 26.5, 0.25)   # into the corridor
# coffee given away -> warmth stays (soft chime)
put(sfx, shimmer(1.0), 22.2, 0.3); put(sfx, S.bell(1800, 0.8) * 0.4, 22.3, 0.2)
# money poured out -> coins falling, dissolving to a shimmer
for i, a in enumerate(np.arange(27.5, 29.0, 0.12)): put(sfx, S.tick(1.1 + (i % 3) * 0.2, 0.7), a, 0.3)
put(sfx, shimmer(1.0), 29.1, 0.28)
# clutch dissolves; letting go keeps a light
put(sfx, S.M(crumble(1.4), S.boom(1.0) * 0.3), 34.8, 0.4)
put(sfx, shimmer(1.1), 37.6, 0.3); put(sfx, S.bell(2400, 1.0) * 0.35, 37.7, 0.2)
# ending: gentle swell on the question
put(sfx, norm(S.whoosh(1.4, False, 0.5), 1), 40.6, 0.3)
put(sfx, shimmer(1.2), 41.2, 0.25)
put(sfx, shimmer(1.2), 49.0, 0.3); put(sfx, S.bell(2093, 1.4) * 0.3, 49.1, 0.2)

for name, b in (("music", mus), ("amb", amb), ("sfx", sfx)):
    sf.write(f"{P}/audio/{name}.wav", norm(b, 0.9).astype(np.float32), SR)
print("sound ok", round(DUR, 2))
