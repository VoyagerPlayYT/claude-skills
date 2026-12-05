"""Sound for the new hook (0–13.62 s): synced to the new cuts and actions."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "engine", "tools"))
import numpy as np, soundfile as sf
import synth as S
from synth import t_, env_ad, fade, lp, hp, bp, noise, norm, SR
P = os.path.dirname(os.path.abspath(__file__)); DUR = 13.62; N = int(DUR * SR)
mus, amb, sfx = np.zeros(N), np.zeros(N), np.zeros(N)
def M(*xs):
    out = np.zeros(max(len(x) for x in xs))
    for x in xs: out[:len(x)] += x
    return out
def put(b, x, at, g=1.0):
    i = int(at * SR); n = min(len(x), len(b) - i)
    if n > 0: b[i:i + n] += x[:n] * g
def kick(f0=50, d=0.3): t = t_(d); return np.sin(2 * np.pi * np.cumsum(f0 + 110 * np.exp(-t * 28)) / SR) * env_ad(len(t), 0.002, 0.16)
def heart(): return M(kick(45, 0.35), np.concatenate([np.zeros(int(0.22 * SR)), kick(45, 0.3) * 0.6]))
def rumble(d, f=32): t = t_(d); return lp(noise(d), 90) * 2 + np.sin(2 * np.pi * f * t) * env_ad(len(t), 0.05, d * 0.5)
def breath(d=0.7): t = t_(d); return bp(noise(d), 250, 1400) * np.sin(np.pi * t / d) ** 2
def wet_creak(d=0.35): t = t_(d); f = 90 + 140 * t / d; return bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 150, 900) * np.sin(np.pi * t / d) * 0.5
def alarm(d): t = t_(d); return np.sin(2 * np.pi * (900 + 400 * (np.sin(2 * np.pi * 3 * t) > 0)) * t) * 0.25
def rotor(d): t = t_(d); return lp(noise(d), 300) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 18 * t))) * 1.4
# music: quiet tension in the kitchen, heartbeat from the whip-pan on, riser into the title
put(mus, fade(norm(S.pad_note(98, 4.4, 0.6), 1), 0.6, 0.8), 0, 0.35)
k = 2.9
while k < 11.3: put(mus, heart(), k, 0.8); k += 0.8 if k < 6.7 else 0.62
r = M(S.pad_note(110, 8.9, 1.3), S.pad_note(164.8, 8.9, 1.3) * 0.7); put(mus, norm(r * np.linspace(0.1, 1, len(r)) ** 2, 1), 2.7, 0.5)
put(mus, norm(S.whoosh(1.8, True, 0.8), 1) * np.linspace(0, 1, int(1.8 * SR)), 9.7, 0.45)
# ambience
put(amb, fade(S.room(4.4) + S.hum(4.4, 60) * 0.15, 0.2, 0.3), 0, 0.6)
put(amb, fade(S.city(9.0) * 0.6 + S.wind(9.0) * 0.5, 0.2, 0.6), 2.9, 0.6)
put(amb, fade(rotor(6.0), 0.6, 0.8), 4.4, 0.45)
# foley
for a in [0.12, 0.4]: put(sfx, S.tick(1.6, 0.4), a, 0.25)                               # spoon in the bowl
put(sfx, rumble(1.2), 0.45, 0.9); put(sfx, S.thump(), 0.62, 0.8)                           # the head arrives
put(sfx, M(S.bell(2300, 0.9) * 0.6, S.tick(0.8, 1)), 0.98, 0.35)                           # spoon hits the table
for i in range(6): put(sfx, S.tick(2.0 + i * 0.2, 0.3), 0.66 + i * 0.03, 0.2)             # cereal rattles
put(sfx, M(S.bell(1200, 1.2) * 0.3), 0.64, 0.2)                                            # lamp chain
for a in [1.4, 2.9, 4.36, 5.6, 6.7, 9.6]: put(sfx, norm(S.whoosh(0.35, True, 1.3), 1), a - 0.18, 0.45)
put(sfx, wet_creak(), 1.5, 0.45)                                                           # lid opens
put(sfx, breath(0.7), 2.3, 0.6)                                                            # breath on the glass
put(sfx, norm(S.whoosh(0.7, False, 1.5), 1), 2.9, 0.5)                                    # whip-pan down
put(sfx, M(rumble(0.9), S.thump()), 3.55, 1.0)                                             # landing on the street
put(sfx, fade(alarm(0.75), 0.02, 0.1), 3.62, 0.35)                                         # car alarm
put(sfx, S.pop(1.6), 3.7, 0.15)                                                            # cat
put(sfx, fade(norm(rotor(1.2), 1), 0.2, 0.4), 5.6, 0.5); put(sfx, norm(S.whoosh(1.0, False, 0.9), 1), 5.7, 0.5)
put(sfx, S.hiss(0.4), 6.1, 0.2)                                                            # flare shimmer
put(sfx, breath(0.9), 8.0, 0.3)                                                            # his breath in the close-up
put(sfx, norm(S.boom(2.4), 1), 11.72, 1.0); put(sfx, S.bell(880, 2.4) * 0.4, 11.75, 0.25)
put(sfx, S.hiss(0.9), 12.05, 0.15)                                                         # light sweep
for name, b in (("music", mus), ("amb", amb), ("sfx", sfx)): sf.write(f"{P}/audio/hook_{name}.wav", norm(b, 0.9).astype(np.float32), SR)
print("hook sound ok")
