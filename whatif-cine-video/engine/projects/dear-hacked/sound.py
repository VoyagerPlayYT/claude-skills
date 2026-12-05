"""Sound for the 'Dear Claude — app got hacked' Short. music.wav, amb.wav, sfx.wav sized to the voice."""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tools"))
import numpy as np, soundfile as sf
import synth as S
from synth import t_, env_ad, fade, lp, hp, bp, noise, norm, SR

P = os.path.dirname(os.path.abspath(__file__))
DUR = json.load(open(f"{P}/timeline.json"))["total"] + 0.5
N = int(DUR * SR)
mus, amb, sfx = np.zeros(N), np.zeros(N), np.zeros(N)

def put(b, x, at, g=1.0):
    i = int(at * SR)
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), len(b) - i)
    if n > 0: b[i:i + n] += x[:n] * g
def bed(b, x, a, z, g=1.0, fi=0.6, fo=0.8):
    L = int((z - a) * SR); y = np.resize(x, L).astype(float); put(b, fade(y, fi, fo), a, g)
def key_click(): return S.tick(2.0, 0.5)
def typing(b, t0, t1, every=0.09, g=0.3):
    k = t0
    while k < t1: put(b, key_click(), k + np.random.default_rng(int(k*100)).uniform(0, 0.03), g); k += every
def errbuzz(d=0.5): t = t_(d); return bp(np.sign(np.sin(2*np.pi*90*t)) * (np.random.default_rng(5).random(len(t)) > 0.25), 80, 1800) * np.exp(-t*2) * 0.5
def shimmer(d=1.0): return S.M(*[S.bell(f, d) * 0.16 for f in (2093, 2637, 3136)])
def glass(): return S.M(hp(noise(0.6), 2500) * env_ad(int(0.6*SR), 0.002, 0.18), S.bell(3200, 0.6) * 0.3)

# ---------------- SCORE: tense pulse -> analytic -> resolve
SECT = [
    (0.3, 9.6, ["Am", "Am", "Dm", "E"], 92, "tense", 0.42),    # the hack
    (9.6, 25.5, ["Am", "F", "C", "G"], 76, "sad", 0.46),        # diagnosis
    (25.5, 31.8, ["Dm", "Am", "E", "Am"], 70, "tense", 0.42),   # open door
    (31.8, DUR, ["C", "G", "Am", "F"], 84, "build", 0.5),       # the fix / outro
]
for i, (a, z, ch, bpm, mood, g) in enumerate(SECT):
    x = S.music_section(z - a + 1.0, ch, bpm, mood, seed=i)
    put(mus, fade(x, 0.8, 1.4), a, g)
# low pulse under the hack
k = 0.3
while k < 9.3:
    put(mus, np.sin(2*np.pi*np.cumsum(55 + 20*np.exp(-t_(0.3)*20))/SR) * env_ad(int(0.3*SR), 0.003, 0.18), k, 0.5); k += 0.5

# ---------------- AMBIENCE: a quiet room with a computer hum
bed(amb, S.room(DUR) + S.hum(DUR, 60) * 0.12, 0.0, DUR, 0.4)

# ---------------- SFX
typing(sfx, 0.4, 1.1, 0.08, 0.3)                      # deploy command
put(sfx, S.M(S.beep(1200, 0.08), S.beep(1600, 0.08)), 1.1, 0.25)  # deployed ping
# the catastrophe
put(sfx, errbuzz(0.6), 5.55, 0.5); put(sfx, errbuzz(0.5), 6.15, 0.45)
put(sfx, S.M(norm(S.boom(2.0), 1), glass()), 6.85, 0.8)   # DATABASE DROPPED
put(sfx, S.alarm(2.0) * 0.25, 7.0, 0.3)
# diagnosis — a soft tick as each red flag lands + Claude's calm cursor
for a in (10.1, 14.6, 19.0): put(sfx, S.M(S.tick(0.7, 1.0), errbuzz(0.3) * 0.5), a, 0.4)
for a in (10.2, 14.7, 19.1, 25.8, 32.2): put(sfx, S.bell(1400, 0.5) * 0.18, a, 0.3)   # claude types
# open door
put(sfx, S.M(S.thump(), S.bell(500, 1.2) * 0.3), 25.9, 0.5)
# the fix — satisfying ticks
for a in (32.6, 33.6, 34.6): put(sfx, S.M(S.tick(1.4, 1.0), S.bell(1800, 0.5) * 0.3), a, 0.5)
put(sfx, shimmer(1.4), 36.9, 0.3)                      # outro sparkle

for name, b in (("music", mus), ("amb", amb), ("sfx", sfx)):
    sf.write(f"{P}/audio/{name}.wav", norm(b, 0.9).astype(np.float32), SR)
print("sound ok", round(DUR, 2))
