"""Sound for "Что если ты рос на 10 см каждый день?": score, ambience and foley, all generated in code.
Writes audio/music.wav, audio/amb.wav, audio/sfx.wav (same length as the voice track)."""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "engine", "tools"))
import numpy as np, soundfile as sf
import synth as S
from synth import t_, env_ad, fade, lp, hp, bp, noise, norm, SR

P = os.path.dirname(os.path.abspath(__file__))
DUR = json.load(open(f"{P}/timeline.json"))["duration"] + 0.5
N = int(DUR * SR); mus, amb, sfx = np.zeros(N), np.zeros(N), np.zeros(N)

def M(*xs):
    out = np.zeros(max(len(x) for x in xs))
    for x in xs: out[:len(x)] += x
    return out
def put(b, x, at, g=1.0):
    i = int(at * SR)
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), len(b) - i)
    if n > 0: b[i:i + n] += x[:n] * g
def bed(b, x, a, z, g=1.0, fi=0.8, fo=1.0):
    d = z - a; L = int(d * SR); y = np.resize(x, L).astype(float)
    put(b, fade(y, fi, fo), a, g)
def kick(f0=50, d=0.3): t = t_(d); return np.sin(2 * np.pi * np.cumsum(f0 + 110 * np.exp(-t * 28)) / SR) * env_ad(len(t), 0.002, 0.16)
def heart():
    a = kick(45, 0.35); b = np.concatenate([np.zeros(int(0.22 * SR)), kick(45, 0.3) * 0.6]); out = np.zeros(max(len(a), len(b))); out[:len(a)] += a; out[:len(b)] += b; return out
def piano(f, d=2.2, v=1.0):
    t = t_(d); x = sum(np.sin(2 * np.pi * f * h * t) * a for h, a in [(1, 1), (2, 0.4), (3, 0.15), (4, 0.06)])
    return x * np.exp(-t * 2.2) * (1 - np.exp(-t * 300)) * v
def step(heavy=1.0, bright=1.0):
    th = S.thump() * heavy
    if heavy > 1.5:
        L = int(0.9 * SR); tt = np.arange(L) / SR; th = M(th, lp(noise(0.9), 120) * np.exp(-tt * 5) * 1.5 + np.sin(2 * np.pi * 38 * tt) * np.exp(-tt * 6) * 1.2)
    return th
def steps(b, t0, t1, every, g=1.0, heavy=1.0):
    k = t0
    while k < t1: put(b, step(heavy), k, g); k += every
def splash(): return M(lp(noise(0.9), 1400) * env_ad(int(0.9 * SR), 0.01, 0.25), hp(noise(0.5), 3000) * env_ad(int(0.5 * SR), 0.005, 0.1) * 0.3)
def screech(d=1.0): t = t_(d); return bp(noise(d), 2200, 4200) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t)) * np.minimum(1, (d - t) / 0.3)
def engine(d, f=55): t = t_(d); return lp(np.sign(np.sin(2 * np.pi * f * t)) * 0.4 + noise(d) * 0.3, 300)
def waves(d):
    t = t_(d); m = 0.5 + 0.5 * np.sin(2 * np.pi * 0.11 * t) ** 2
    return lp(noise(d), 700) * m * 1.2 + hp(noise(d), 2500) * m * 0.15
def crickets(d):
    x = np.zeros(int(d * SR))
    for k in range(int(d * 2.2)):
        c = np.sin(2 * np.pi * 4300 * t_(0.05)) * env_ad(int(0.05 * SR), 0.003, 0.015)
        o = int(S.rng.uniform(0, d - 0.3) * SR)
        for r in range(3): x[o + int(r * 0.06 * SR): o + int(r * 0.06 * SR) + len(c)] += c[: len(x) - o - int(r * 0.06 * SR)]
    return x * 0.25
def gulp(): t = t_(0.25); return np.sin(2 * np.pi * np.cumsum(220 - 120 * t / 0.25) / SR) * env_ad(len(t), 0.01, 0.08)
def scratch(d): t = t_(d); return bp(noise(d), 1500, 6000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 7 * t))) * 0.35
def news_jingle():
    out = np.zeros(int(1.8 * SR))
    for i, f in enumerate([523, 659, 784, 1046]): put(out, M(piano(f, 1.2, 0.8), S.beep(f, 0.08) * 0.3), i * 0.13)
    return out
def sewing(d): t = t_(d); return bp(noise(d), 300, 2500) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 19 * t))) * 0.6 + np.sin(2 * np.pi * 95 * t) * 0.15
def creak(d=0.8): t = t_(d); f = 160 + 60 * np.sin(2 * np.pi * 1.3 * t); return bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5, 200, 1500) * np.sin(np.pi * t / d)

# ================================================================ SCORE
# hook 0–11.6: heartbeat pulse + riser, title hit
k = 0.0
while k < 11.5: put(mus, heart(), k, 0.9 if k > 4 else 0.7); k += 0.9 if k < 4.36 else 0.62
rise = S.pad_note(110, 11.6, 1.3) + S.pad_note(164.8, 11.6, 1.3) * 0.7
put(mus, norm(rise * np.linspace(0.15, 1, len(rise)) ** 2, 1), 0, 0.5)
put(mus, norm(S.whoosh(2.0, True, 0.8), 1) * np.linspace(0, 1, int(2.0 * SR)), 9.6, 0.5)
put(sfx, norm(S.boom(2.2), 1), 11.7, 0.9)
# story sections
SECT = [  # start, end, chords, bpm, mood, gain
    (13.4, 58.9, ["C", "Am", "F", "G"], 80, "warm", 0.55),
    (58.9, 74.6, ["Am", "F", "C", "G"], 80, "warm", 0.45),
    (74.4, 89.6, ["Am", "Em", "F", "C"], 70, "sad", 0.55),
    (89.3, 103.9, ["F", "Am", "Em", "Am"], 64, "sad", 0.5),
    (103.6, 133.3, ["Am", "F", "Dm", "E"], 76, "sad", 0.5),
    (133.1, 145.7, ["Dm", "Am", "E", "Am"], 76, "tense", 0.45),
    (145.5, 181.9, ["F", "C", "Am", "G"], 72, "sad", 0.5),
    (181.6, 228.5, ["Am", "F", "Dm", "E"], 82, "tense", 0.5),
    (228.3, 247.4, ["Dm", "Am", "Bb", "E"], 70, "tense", 0.4),
    (247.3, 273.7, ["Am", "F", "C", "G"], 96, "build", 0.6),
    (273.5, 310.4, ["C", "G", "Am", "F"], 78, "warm", 0.55),
    (310.1, 335.8, ["F", "C", "G", "Am"], 70, "sad", 0.55),
    (335.6, 350.5, ["Am", "F", "C", "G"], 70, "warm", 0.45),
    (369.8, 396.3, ["Am", "F", "C", "G"], 88, "build", 0.55),
    (396.0, 430.0, ["F", "C", "Am", "G"], 62, "sad", 0.6),
]
for i, (a, z, ch, bpm, mood, g) in enumerate(SECT):
    x = S.music_section(z - a + 1.0, ch, bpm, mood, seed=i)
    put(mus, fade(x, 1.0, 1.6), a, g)
# piano motif on key emotional beats
for at, notes in [(25.3, ("C", "E", "G")), (165.2, ("A", "C", "E")), (223.0, ("A", "C", "E")), (278.0, ("C", "E", "G", "C")), (327.6, ("F", "A", "C", "E")), (408.0, ("F", "A", "C")), (414.6, ("C", "E", "G", "C")), (421.0, ("F", "A", "C", "F"))]:
    for q, n in enumerate(notes): put(mus, piano(S.hz(n, 5 if q < 3 else 6), 3.0, 0.5), at + q * 0.32)
# heart monitor scene: silence + heartbeat
for b in [351.0, 352.6, 354.2, 355.8, 356.5, 358.6, 360.2, 361.8, 363.4, 365.0, 366.6, 368.2, 369.8]: put(sfx, heart(), b, 0.9); put(sfx, S.beep(1000, 0.09), b + 0.05, 0.15)
put(mus, norm(S.pad_note(73.4, 19, 0.5), 1), 350.4, 0.18)

# ================================================================ AMBIENCE
bed(amb, S.room(6), 0, 4.36, 0.5)
bed(amb, S.city(12) * 0.6 + S.wind(12) * 0.4, 4.36, 11.6, 0.6)
put(amb, fade(norm(lp(noise(7.2), 200) * np.sin(2 * np.pi * 21 * t_(7.2)) ** 2, 1), 0.3, 0.3), 4.36, 0.4)  # helicopter thump
bed(amb, S.room(20), 13.6, 30.4, 0.55)
bed(amb, S.city(14) * 0.6 + S.birds(14, 4) * 0.2, 30.4, 43.2, 0.6)
bed(amb, S.room(16) + S.hum(16, 60) * 0.1, 43.2, 58.7, 0.5)
bed(amb, S.room(16), 58.7, 74.4, 0.5)
bed(amb, S.hum(16, 100) * 0.4 + S.room(16), 74.4, 89.3, 0.5)
bed(amb, S.room(15) * 0.6 + crickets(15), 89.3, 103.6, 0.5)
bed(amb, S.city(12), 103.6, 115.6, 0.7)
bed(amb, S.room(18), 115.6, 133.1, 0.4)
bed(amb, S.hum(13, 120) * 0.4 + S.murmur(13, 0.4), 133.1, 145.5, 0.5)
bed(amb, S.wind(36) * 0.5 + crickets(36), 145.5, 181.6, 0.6)
bed(amb, S.hum(66, 50) * 0.6 + S.room(66) * 0.5, 181.6, 206.6, 0.55)
bed(amb, S.wind(22) * 0.8 + crickets(22) * 0.6, 206.6, 228.3, 0.6)
bed(amb, S.hum(19, 50) * 0.6, 228.3, 247.3, 0.5)
bed(amb, S.fire(27) * 0.8 + S.siren(27) * 0.5 + S.city(27) * 0.4, 247.3, 273.5, 0.5)
bed(amb, S.birds(6, 10) * 0.5 + S.wind(6) * 0.3, 273.5, 279.3, 0.6)
bed(amb, S.wind(31) * 0.7 + lp(noise(31), 120) * 0.3, 279.3, 310.1, 0.55)
bed(amb, S.city(25) * 0.5 + S.wind(25) * 0.4, 310.1, 335.6, 0.5)
bed(amb, S.birds(15, 12) * 0.5 + S.wind(15) * 0.4, 335.6, 350.3, 0.55)
bed(amb, S.hum(20, 60) * 0.3 + S.wind(20) * 0.3, 350.3, 369.9, 0.35)
bed(amb, waves(27) + S.murmur(27, 0.3), 369.9, 396.1, 0.7)
bed(amb, waves(34) * 0.7, 396.1, DUR, 0.55, 1.0, 3.0)

# ================================================================ FOLEY / SFX
for a in [1.5, 3.1, 4.36, 5.6, 7.0, 8.4]: put(sfx, norm(S.whoosh(0.35, True, 1.2), 1), a - 0.2, 0.4)
put(sfx, S.bell(2400, 0.8) * 0.8, 1.15, 0.25); put(sfx, S.tick(0.7), 1.18, 0.4)  # spoon drop
put(sfx, scratch(0.6), 3.15, 0.25)  # tape
put(sfx, norm(S.whoosh(1.4, False, 0.6), 1), 5.6, 0.45)  # heli pass
put(sfx, norm(S.whoosh(0.5, True, 0.9), 1), 13.1, 0.3)
put(sfx, scratch(0.7), 16.2, 0.3)  # pencil
# court
for k in np.arange(30.4, 31.2, 0.524): put(sfx, S.slap(), k, 0.35)
put(sfx, norm(S.whoosh(0.6, True, 0.8), 1), 31.2, 0.2)
steps(sfx, 31.9, 32.5, 0.5, 0.5)
put(sfx, hp(noise(0.25), 2000) * env_ad(int(0.25 * SR), 0.01, 0.08), 33.0, 0.35)  # swish
for k in [33.56, 34.2, 34.83, 35.4]: put(sfx, S.slap(), k, 0.3)
# sewing
put(sfx, fade(sewing(4.4), 0.1, 0.3), 43.23, 0.35); put(sfx, fade(sewing(5.6), 0.3, 0.5), 47.6, 0.15)
# room
put(sfx, M(S.thump(), S.bell(900, 1.6) * 0.4), 63.35, 0.5); put(sfx, creak(1.2), 64.8, 0.1); put(sfx, creak(1.0), 66.0, 0.08); put(sfx, creak(1.4), 67.6, 0.1)
# clinic
put(sfx, S.hum(3, 120) * 0.2, 74.4, 0.3)
# night joints
for c in [93.3, 93.85, 94.4]: put(sfx, S.tick(0.45, 1.0), c, 0.6)
# bus stop
for a in [104.2, 104.55, 105.3, 106.0, 106.9, 107.5, 108.1]: put(sfx, S.shutter(), a, 0.4)
put(sfx, fade(engine(6.0), 0.8, 1.5), 108.4, 0.35); put(sfx, S.hiss(0.6), 109.9, 0.35); put(sfx, S.hiss(0.6), 113.3, 0.35)
put(sfx, fade(engine(2.2, 70), 0.2, 1.5), 113.9, 0.4)
# phone pings
for a in [116.4, 116.9, 117.3, 117.7, 118.0, 118.3, 118.6, 118.9, 119.1]: put(sfx, S.ping(1600 + (a * 100) % 400), a, 0.25)
put(sfx, news_jingle(), 120.25, 0.25); put(sfx, S.tick(0.6, 1), 128.2, 0.5)
# office
put(sfx, M(S.slap(), S.crackle(0.6, 80)), 138.15, 0.8); put(sfx, S.thump(), 138.35, 0.7)
steps(sfx, 142.6, 145.4, 0.7, 0.5, 1.2)
# yard
steps(sfx, 146.0, 152.8, 0.5, 0.12)
put(sfx, S.bell(1800, 0.5) * 0.5, 153.4, 0.3); put(sfx, gulp(), 155.6, 0.5)
steps(sfx, 163.4, 167.3, 0.5, 0.12)
for a in [170.55, 171.33, 172.21, 172.9, 173.2]: put(sfx, S.pop(0.9), a, 0.35)
put(sfx, S.tick(0.5, 1), 174.7, 0.4)
# hangar
steps(sfx, 182.0, 185.5, 0.7, 0.9, 2.0)
for a in np.arange(191.4, 192.7, 0.08): put(sfx, S.tick(1.2, 0.5), a, 0.3)
put(sfx, S.beep(880, 0.15), 192.7, 0.3); put(sfx, S.hiss(0.5), 194.2, 0.25)
# highway
steps(sfx, 206.6, 210.3, 0.8, 0.8, 2.0)
put(sfx, norm(S.boom(2.0), 1), 210.95, 1.0); put(sfx, screech(1.2), 211.2, 0.35)
for a in [213.6, 214.2, 215.1]: put(sfx, S.beep(420, 0.5) * 0.6, a, 0.25)
put(sfx, norm(S.whoosh(0.5, True, 1.6), 1), 214.6, 0.2)
steps(sfx, 224.9, 228.2, 0.8, 0.8, 2.0)
# hangar office
put(sfx, S.thump(), 235.5, 0.3)
# fire
steps(sfx, 253.0, 257.6, 0.5, 0.8, 2.0)
for a in [258.6, 262.5, 262.7, 262.9, 263.1, 263.3, 263.5, 263.7, 263.9, 264.1, 264.3]: put(sfx, S.pop(1.4), a, 0.15)
for a in [271.5, 271.9, 272.4, 272.9]: put(sfx, S.shutter(), a, 0.4)
put(sfx, S.applause(2.6), 270.6, 0.25)
# stadium
put(sfx, S.thump(), 292.9, 0.6)
# dawn
put(sfx, fade(norm(S.whoosh(4.0, False, 0.5), 1), 0.5, 1.0), 338.4, 0.4)
put(sfx, fade(engine(4.1, 45), 0.5, 0.8), 342.6, 0.4); put(sfx, M(creak(1.6), S.thump()), 347.6, 0.4)
# ocean
k = 370.0
while k < 378.0: put(sfx, step(2.4), k, 0.9); put(sfx, splash(), k + 0.05, 0.25 if k > 372 else 0.0); k += 0.9
while k < 389.0: put(sfx, splash(), k, 0.35); k += 0.9 / 0.32
put(sfx, S.murmur(6, 0.5), 389.1, 0.35)
# finale
put(sfx, scratch(0.7), 402.9, 0.35)

# ================================================================ v2 (hand-made cut): sounds for the new events
def glass(): return M(hp(noise(0.6), 2500) * env_ad(int(0.6 * SR), 0.002, 0.18), S.bell(3200, 0.6) * 0.3, S.bell(4100, 0.5) * 0.2)
def buzz(d=0.4): t = t_(d); return bp(np.sign(np.sin(2 * np.pi * 120 * t)) * (np.random.default_rng(3).random(len(t)) > 0.3), 100, 2000) * 0.4
def clunk(): return M(S.thump(), lp(noise(0.25), 400) * env_ad(int(0.25 * SR), 0.002, 0.06))
def shimmer(d=0.8): t = t_(d); return M(*[S.bell(f, d) * 0.15 for f in (2093, 2637, 3136)])
def car_pass(d=1.6): t = t_(d); return lp(noise(d), 500) * np.sin(np.pi * t / d) ** 2 * 1.2
put(sfx, creak(0.8), 20.0, 0.3); put(sfx, S.thump(), 20.05, 0.4)
put(sfx, buzz(0.45), 28.9, 0.25)
put(sfx, norm(S.whoosh(0.6, True, 1.1), 1), 31.15, 0.35)
put(sfx, M(S.thump(), S.boom(0.8) * 0.4), 33.0, 0.6); put(sfx, S.birds(1.2, 6) * 0.6, 33.05, 0.4)
put(sfx, M(S.thump(), S.bell(700, 0.6) * 0.3), 50.25, 0.6)
put(sfx, M(S.thump(), S.tick(0.6, 1)), 66.15, 0.35)
put(sfx, buzz(0.4), 74.6, 0.35); put(sfx, buzz(0.3), 80.1, 0.25)
put(sfx, car_pass(1.6), 96.1, 0.3); put(sfx, car_pass(1.4), 100.3, 0.25); put(sfx, car_pass(1.2), 105.5, 0.35)
put(sfx, M(S.beep(15000, 0.3) * 0.05, S.hiss(0.35) * 0.4), 128.15, 0.4)
put(sfx, hp(noise(0.8), 3000) * env_ad(int(0.8 * SR), 0.01, 0.3), 138.2, 0.3)
put(sfx, S.slap(), 235.5, 0.55)
put(sfx, glass(), 250.6, 0.6); put(sfx, norm(S.boom(1.2), 1), 250.6, 0.4)
for a in (279.6, 280.05, 280.5, 280.95): put(sfx, clunk(), a, 0.6)
put(sfx, shimmer(0.8), 422.4, 0.3); put(sfx, shimmer(0.8), 426.1, 0.25)
put(sfx, shimmer(0.8), 367.4, 0.2); put(sfx, shimmer(0.8), 392.4, 0.2); put(sfx, shimmer(0.8), 415.2, 0.2)

for name, b in (("music", mus), ("amb", amb), ("sfx", sfx)):
    sf.write(f"{P}/audio/{name}.wav", norm(b, 0.9).astype(np.float32), SR)
print("sound ok", round(DUR, 2))
