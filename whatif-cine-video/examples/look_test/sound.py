"""Look test v2 sound: pulsing hook score, risers and hits on cuts, pings, shutter clicks, crowd, title slam, then calm story bed with walk-synced footsteps."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "engine", "tools"))
import numpy as np, soundfile as sf
import synth as S
from synth import t_, env_ad, fade, lp, hp, bp, noise, norm, SR
DUR = 20.0; N = int(DUR * SR); mus, amb, sfx = np.zeros(N), np.zeros(N), np.zeros(N)
def put(b, x, at, g=1.0):
    i = int(at * SR); n = min(len(x), len(b) - i)
    if n > 0: b[i:i + n] += x[:n] * g
def kick(): t = t_(0.3); return np.sin(2 * np.pi * np.cumsum(50 + 110 * np.exp(-t * 28)) / SR) * env_ad(len(t), 0.002, 0.16)
def piano(f, d=2.0, v=1.0):
    t = t_(d); x = sum(np.sin(2 * np.pi * f * h * t) * a for h, a in [(1, 1), (2, 0.4), (3, 0.15)])
    return x * np.exp(-t * 2.6) * (1 - np.exp(-t * 300)) * v
# HOOK 0-5: heartbeat pulse + rising pad
for k in np.arange(0.0, 5.0, 0.5): put(mus, kick(), k, 0.9 if k % 1 == 0 else 0.55)
rise = S.pad_note(110, 5.0, 1.4) + S.pad_note(164.8, 5.0, 1.4) * 0.7
put(mus, norm(rise * np.linspace(0.2, 1, len(rise)), 1), 0, 0.45)
put(mus, norm(S.whoosh(1.2, True, 0.8) * np.linspace(0, 1, len(S.whoosh(1.2, True, 0.8))), 1), 3.8, 0.5)
# STORY 6.6-20: soft piano motif + pad
for at, ch in [(6.6, [220, 261.6, 329.6]), (10.6, [174.6, 220, 261.6]), (12.2, [196, 246.9, 293.7]), (16.2, [220, 277.2, 329.6])]:
    put(mus, fade(norm(sum(S.pad_note(f / 2, 4.5, 0.7) for f in ch), 1), 0.6, 1.2), at, 0.28)
    for j in range(3):
        for q, f in enumerate(ch): put(mus, piano(f * 2, 1.6, 0.6), at + 0.2 + j * 1.25 + q * 0.14)
# effects on every hook beat
put(sfx, norm(S.bloop() if hasattr(S, "bloop") else S.pop(0.6), 1), 0.35, 0.4)           # eyes snap open
for a in [1.45, 1.6, 1.72, 1.85, 1.95, 2.05, 2.15, 2.25]: put(sfx, norm(S.ping(2200) if hasattr(S, "ping") else S.beep(2200, 0.12), 1), a, 0.22)
put(sfx, norm(S.whoosh(0.3, True, 1.4), 1), 1.22, 0.35); put(sfx, norm(S.whoosh(0.3, True, 1.2), 1), 2.42, 0.35); put(sfx, norm(S.whoosh(0.3, True, 1.0), 1), 3.72, 0.35)
for i in range(10): put(sfx, norm(S.pop(1.2 + (i % 3) * 0.15), 1), 2.5 + i * 0.12, 0.18)
for a in [3.85, 4.1, 4.3, 4.45, 4.7, 4.85]: put(sfx, norm(S.shutter(), 1), a, 0.45)
put(amb, fade(norm(S.murmur(1.4, 1.4), 1), 0.1, 0.3), 3.75, 0.6)
put(sfx, norm(S.boom(1.4), 1), 5.0, 0.7); put(sfx, norm(S.chime((1047, 1319, 1568, 2093), 0.06, 2.0), 1), 5.05, 0.3)
put(sfx, norm(S.whoosh(0.5, True, 0.9), 1), 6.2, 0.35)
# story ambience and details
put(amb, fade(norm(S.room(5.6), 1), 0.4, 0.5), 6.6, 0.45)
for k in range(5): put(sfx, norm(lp(noise(0.06), 1400) * env_ad(int(0.06 * SR), 0.001, 0.03), 1), 6.7 + k * 0.5, 0.18)   # mom's steps
put(sfx, norm(S.ping(1800) if hasattr(S, "ping") else S.beep(1800, 0.2), 1), 9.72, 0.5)
put(amb, fade(norm(S.city(7.8), 1) * 0.7 + norm(S.wind(7.8), 1) * 0.3, 0.5, 0.6), 12.2, 0.5)
k = 12.2
while k < 18.1: put(sfx, norm(lp(noise(0.07), 1700) * env_ad(int(0.07 * SR), 0.001, 0.03), 1), k, 0.22); k += 0.5   # synced to the walk cycle
put(sfx, norm(S.whoosh(1.6, True, 0.5), 1), 14.0, 0.45)
put(sfx, norm(S.pop(1.0), 1), 16.88, 0.3)
put(sfx, norm(S.boom(0.8), 1), 19.75, 0.4)
for name, b in (("music", mus), ("amb", amb), ("sfx", sfx)): sf.write(f"{name}.wav", norm(b, 0.9).astype(np.float32), SR)
