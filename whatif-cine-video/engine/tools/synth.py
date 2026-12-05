"""Tiny procedural sound library: every effect and music bed is generated from code (no samples)."""
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
rng = np.random.default_rng(7)

def t_(d): return np.arange(int(d * SR)) / SR
def env_ad(n, a=0.005, d=0.2):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / max(d, 1e-4))
    return e
def fade(x, i=0.01, o=0.05):
    n = len(x); a = min(n, int(i * SR)); b = min(n, int(o * SR))
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    return x
def lp(x, f, o=2): return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float64)
def M(*xs):
    """sum sounds of different lengths (plain + fails on mismatched lengths)"""
    out = np.zeros(max(len(x) for x in xs))
    for x in xs: out[:len(x)] += x
    return out
def norm(x, peak=1.0):
    m = np.max(np.abs(x)) or 1; return x / m * peak

_ir = None
def reverb(x, wet=0.25, length=1.6, damp=3000):
    global _ir
    if _ir is None or len(_ir) != int(length * SR):
        n = int(length * SR); tt = np.arange(n) / SR
        _ir = lp(rng.standard_normal(n) * np.exp(-tt * 4.0), damp); _ir /= np.sqrt(np.sum(_ir ** 2))
    y = fftconvolve(x, _ir)[: len(x) + len(_ir)]
    out = np.zeros(len(y)); out[: len(x)] += x * (1 - wet); out += y * wet * 0.6
    return out

# ---------------------------------------------------------------- one-shots
def pop(pitch=1.0):
    t = t_(0.12); f = 950 * pitch * np.exp(-t * 18) + 380 * pitch
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(len(t), 0.002, 0.045)
    x += hp(noise(0.12), 3000) * env_ad(len(t), 0.001, 0.004) * 0.3
    return fade(x, 0.001, 0.02)
def tick(pitch=1.0, vol=1.0):
    t = t_(0.06)
    x = np.sin(2 * np.pi * 3200 * pitch * t) * env_ad(len(t), 0.0005, 0.012)
    x += bp(noise(0.06), 2000, 8000) * env_ad(len(t), 0.0003, 0.004) * 0.8
    return x * vol
def clock_tock(): return tick(0.55, 0.8) + tick(1.3, 0.25)
def whoosh(d=0.6, up=True, bright=1.0):
    n = noise(d); t = t_(d)
    out = np.zeros_like(n); seg = 512
    for i in range(0, len(n), seg):
        k = i / len(n); fc = (300 + 3500 * (k if up else 1 - k)) * bright
        out[i:i + seg] = bp(n[max(0, i - 2048):i + seg], max(80, fc * 0.6), min(18000, fc * 1.6))[-len(n[i:i + seg]):]
    e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5
    return out * e
def slap():
    x = lp(noise(0.15), 1800) * env_ad(int(0.15 * SR), 0.001, 0.03)
    t = t_(0.15); x += np.sin(2 * np.pi * 110 * t) * env_ad(len(t), 0.001, 0.05) * 0.8
    return x
def chime(notes=(1568, 2093, 2637), spread=0.06, d=1.4):
    out = np.zeros(int((d + spread * len(notes)) * SR))
    for i, f in enumerate(notes):
        t = t_(d); s = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.01 * t)) * env_ad(len(t), 0.002, 0.35)
        o = int(i * spread * SR); out[o:o + len(s)] += s
    return out
def boom(d=2.5):
    t = t_(d); f = 70 * np.exp(-t * 1.5) + 32
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(len(t), 0.004, 0.7)
    x += lp(noise(d), 400) * env_ad(len(t), 0.002, 0.9) * 1.2
    x += hp(noise(d), 2500) * env_ad(len(t), 0.001, 0.08) * 0.6
    return x
def crackle(d=1.5, density=40):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * density)):
        i = rng.integers(0, len(x) - 400); x[i:i + 400] += hp(noise(400 / SR), 3000) * env_ad(400, 0.0002, 0.0015) * rng.uniform(0.3, 1)
    return x * np.linspace(1, 0.2, len(x))
def buzz(d=0.35, f=110):
    t = t_(d); x = np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sign(np.sin(2 * np.pi * f * 1.5 * t)) * 0.3
    return lp(x, 1800) * fade(np.ones(len(t)), 0.005, 0.05)
def beep(f=1000, d=0.12): t = t_(d); return np.sin(2 * np.pi * f * t) * fade(np.ones(len(t)), 0.003, 0.02)
def ping(f=1250):
    t = t_(1.6); x = np.sin(2 * np.pi * f * t) * env_ad(len(t), 0.002, 0.45)
    return reverb(x, 0.5)
def shutter():
    a = hp(noise(0.03), 1500) * env_ad(int(0.03 * SR), 0.0005, 0.006)
    out = np.zeros(int(0.12 * SR)); out[: len(a)] += a; out[int(0.06 * SR): int(0.06 * SR) + len(a)] += a * 0.7
    return out
def hiss(d=0.8): return hp(noise(d), 3000) * np.sin(np.pi * np.clip(t_(d) / d, 0, 1)) ** 0.5
def thump(): t = t_(0.12); return lp(noise(0.12), 300) * env_ad(len(t), 0.002, 0.03) + np.sin(2 * np.pi * 70 * t) * env_ad(len(t), 0.002, 0.04)
def roar(d=3.0, peak=0.5):
    t = t_(d); e = np.exp(-((t / d - peak) ** 2) / 0.05)
    return (lp(noise(d), 700) * 1.2 + bp(noise(d), 700, 2500) * 0.4) * e
def confetti():
    out = np.zeros(int(0.6 * SR))
    for _ in range(5):
        x = pop(rng.uniform(1.4, 2.2)) * rng.uniform(0.2, 0.6); o = int(rng.uniform(0, 0.3) * SR)
        out[o:o + len(x)] += x[: len(out) - o]
    return out

# ---------------------------------------------------------------- beds (length d)
def room(d): return lp(np.cumsum(noise(d)) * 0.02, 300) * 0.6 + lp(noise(d), 500) * 0.15
def wind(d):
    t = t_(d); m = 0.55 + 0.45 * np.sin(2 * np.pi * 0.13 * t + np.sin(2 * np.pi * 0.05 * t) * 2)
    return lp(noise(d), 600) * m * 1.4 + bp(noise(d), 900, 2400) * m * 0.12
def rain(d): return hp(noise(d), 1500) * 0.5 + lp(noise(d), 800) * 0.3 + crackle(d, 120) * 0.3
def city(d):
    x = lp(noise(d), 250) * 1.2
    for k in range(int(d / 3)):
        o = int(rng.uniform(0, max(0.01, d - 3)) * SR); w = whoosh(2.5, bright=0.4) * 0.25
        x[o:o + len(w)] += w[: len(x) - o]
    return x
def murmur(d, level=1.0):
    t = t_(d); x = np.zeros(int(d * SR))
    for v in range(6):
        m = np.clip(np.sin(2 * np.pi * rng.uniform(1.5, 3.5) * t + v) * 0.5 + rng.uniform(0, 0.5), 0, 1)
        x += bp(noise(d), 250 + v * 90, 900 + v * 150) * m
    return x * 0.35 * level
def birds(d, n=None):
    x = np.zeros(int(d * SR)); n = n or int(d * 1.2)
    for _ in range(n):
        f0 = rng.uniform(2500, 4800); L = rng.uniform(0.06, 0.18); tt = t_(L)
        f = f0 + np.sin(2 * np.pi * rng.uniform(15, 40) * tt) * rng.uniform(200, 800)
        c = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / L)
        reps = rng.integers(1, 4); o = rng.integers(0, max(1, len(x) - int(0.8 * SR)))
        for r in range(reps):
            oo = o + int(r * L * 1.3 * SR); x[oo:oo + len(c)] += c[: len(x) - oo] * 0.5
    return x
def fire(d): return lp(noise(d), 900) * 0.6 + crackle(d, 60) * 0.8
def siren(d):
    t = t_(d); f = 750 + 180 * np.sin(2 * np.pi * 0.35 * t)
    return lp(np.sin(2 * np.pi * np.cumsum(f) / SR), 1500) * 0.4
def hum(d, f=85):
    t = t_(d); x = sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 7))
    return lp(x, 600) * 0.4 + lp(noise(d), 400) * 0.6
def alarm(d, period=0.9):
    x = np.zeros(int(d * SR))
    for k in range(int(d / period)):
        b = np.concatenate([beep(880, 0.16), np.zeros(int(0.06 * SR)), beep(660, 0.16)])
        o = int(k * period * SR); x[o:o + len(b)] += b[: len(x) - o]
    return x
def applause(d):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * 900)):
        i = rng.integers(0, len(x) - 300); x[i:i + 300] += bp(noise(300 / SR), 900, 6000) * env_ad(300, 0.0002, 0.002) * rng.uniform(0.2, 1)
    t = t_(d); return x * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 1.2)
def static(d): return bp(noise(d), 1200, 3500) * (0.3 + 0.7 * (rng.random(int(d * SR)) > 0.995).astype(float).cumsum() % 2) * 0.4 + crackle(d, 30) * 0.4
def footsteps(d, every=0.42):
    x = np.zeros(int(d * SR))
    for k in range(int(d / every)):
        th = thump() * (0.8 if k % 2 else 0.6); o = int(k * every * SR); x[o:o + len(th)] += th[: len(x) - o]
    return x
def drone_buzz(d):
    t = t_(d); x = np.sign(np.sin(2 * np.pi * 190 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t))
    return lp(x, 2500) * 0.3

# ---------------------------------------------------------------- music
NOTE = {n: i for i, n in enumerate(["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"])}
def hz(name, octv): return 440.0 * 2 ** ((NOTE[name] - 9) / 12 + (octv - 4))
CH = {"C": ["C", "E", "G"], "Am": ["A", "C", "E"], "F": ["F", "A", "C"], "G": ["G", "B", "D"], "Dm": ["D", "F", "A"],
      "Em": ["E", "G", "B"], "Bb": ["A#", "D", "F"], "Gm": ["G", "A#", "D"], "E": ["E", "G#", "B"], "Cm": ["C", "D#", "G"], "Ab": ["G#", "C", "D#"], "Eb": ["D#", "G", "A#"]}
def pad_note(f, d, bright=1.0):
    t = t_(d); x = np.zeros(len(t))
    for det in (-0.12, 0.0, 0.11):
        ff = f * 2 ** (det / 12)
        for k in range(1, 7): x += np.sin(2 * np.pi * ff * k * t + k) / (k ** (1.6 / bright))
    a = min(0.9, d / 3); e = np.minimum(1, t / a) * np.minimum(1, (d - t) / min(1.2, d / 2))
    return x * e
def pluck(f, d=1.2, damp=0.996):
    n = int(d * SR); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = damp * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return out
def bell(f, d=2.0):
    t = t_(d); return sum(np.sin(2 * np.pi * f * r * t) * a * np.exp(-t * (2.5 + r)) for r, a in ((1, 1), (2.76, 0.4), (5.4, 0.2), (8.9, 0.1)))
def music_section(d, chords, bpm=84, mood="warm", seed=0):
    """chords: list of chord names, each lasts one bar (4 beats). mood: warm|sad|tense|build|bright"""
    r = np.random.default_rng(seed)
    beat = 60 / bpm; bar = beat * 4
    out = np.zeros(int((d + 3) * SR))
    nb = int(np.ceil(d / bar))
    plk_cache = {}
    for b in range(nb):
        ch = CH[chords[b % len(chords)]]; o = int(b * bar * SR)
        # pad
        bright = {"warm": 1.0, "sad": 0.7, "tense": 0.6, "build": 1.1, "bright": 1.3}[mood]
        for i, n in enumerate(ch):
            s = pad_note(hz(n, 3 if i else 3), bar + 0.6, bright) * 0.11
            out[o:o + len(s)] += s[: len(out) - o]
        bass = pad_note(hz(ch[0], 2), bar + 0.4, 0.6) * 0.18
        out[o:o + len(bass)] += bass[: len(out) - o]
        # rhythm layer
        if mood in ("warm", "bright", "build"):
            steps = 8 if mood != "build" else 16
            for k in range(steps):
                if mood == "warm" and k % 2 and r.random() < 0.5: continue
                n = ch[(k + b) % 3]; oc = 5 if (k % 4 == 0 or mood == "bright") else 4
                key = (n, oc)
                if key not in plk_cache: plk_cache[key] = pluck(hz(n, oc), 0.9)
                s = plk_cache[key] * (0.16 if mood != "build" else 0.11) * (1.0 if k % 2 == 0 else 0.7)
                oo = o + int(k * bar / steps * SR); out[oo:oo + len(s)] += s[: len(out) - oo]
            if mood == "bright" and b % 2 == 0:
                s = bell(hz(ch[2], 5)) * 0.08; out[o:o + len(s)] += s[: len(out) - o]
        if mood == "sad" and b % 2 == 1:
            s = bell(hz(ch[1], 5), 3.0) * 0.06; oo = o + int(beat * SR); out[oo:oo + len(s)] += s[: len(out) - oo]
        if mood == "tense":
            for k in range(4):
                s = tick(0.6, 0.35); oo = o + int(k * beat * SR); out[oo:oo + len(s)] += s[: len(out) - oo]
                hb = np.sin(2 * np.pi * 55 * t_(0.25)) * env_ad(int(0.25 * SR), 0.005, 0.08) * (0.5 if k in (0, 2) else 0.0)
                out[oo:oo + len(hb)] += hb[: len(out) - oo]
        if mood == "build":
            for k in range(4):
                s = np.sin(2 * np.pi * 50 * t_(0.2)) * env_ad(int(0.2 * SR), 0.003, 0.07) * 0.6; oo = o + int(k * beat * SR); out[oo:oo + len(s)] += s[: len(out) - oo]
    out = reverb(out, 0.3, 2.2, 3500)[: int(d * SR)]
    return fade(out, 1.0, 2.0)
