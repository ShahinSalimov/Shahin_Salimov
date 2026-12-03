"""Synthesize the ASMR sound design + minimal beat for the Yagmur Access ad.

Everything is generated from scratch (no samples), so the track is free to use.
Frame numbers match src/theme.ts (30 fps). Output: public/soundtrack.wav
"""
import numpy as np
import wave, os

SR = 48000
FPS = 30
DUR = 30.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
L = np.zeros(N)
R = np.zeros(N)


def t_of(f):
    return f / FPS


def add(sig, f, vol=1.0, pan=0.0):
    i = int(t_of(f) * SR)
    if i >= N:
        return
    s = sig[: N - i] * vol
    L[i : i + len(s)] += s * (1 - max(0, pan))
    R[i : i + len(s)] += s * (1 + min(0, pan))


def env(n, a=0.002, d=0.1):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-5)) * np.exp(-t / d)
    return e


def lowpass(x, cutoff):
    # one-pole lowpass
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.zeros_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def highpass(x, cutoff):
    return x - lowpass(x, cutoff)


def bandnoise(n, lo, hi):
    return highpass(lowpass(rng.standard_normal(n), hi), lo)


# ---------------- ASMR sound effects ----------------
def tap(dur=0.12):  # soft wooden/finger tap with tiny thump
    n = int(SR * dur)
    t = np.arange(n) / SR
    click = bandnoise(n, 1800, 7000) * env(n, 0.0005, 0.006)
    body = np.sin(2 * np.pi * (180 * np.exp(-t * 30) + 90) * t) * env(n, 0.001, 0.04)
    return 0.55 * click + 0.6 * body


def tick(dur=0.05):  # crisp mechanical tick (letters)
    n = int(SR * dur)
    return bandnoise(n, 3000, 12000) * env(n, 0.0003, 0.004) * 0.9


def pop(dur=0.14, f0=900, f1=220):  # mouth/bubble pop
    n = int(SR * dur)
    t = np.arange(n) / SR
    freq = f1 + (f0 - f1) * np.exp(-t * 60)
    ph = 2 * np.pi * np.cumsum(freq) / SR
    return np.sin(ph) * env(n, 0.001, 0.035) * 0.8


def whoosh(dur=0.45, rise=True):
    n = int(SR * dur)
    t = np.arange(n) / SR
    x = rng.standard_normal(n)
    # sweeping lowpass via chunked filtering
    out = np.zeros(n)
    chunks = 24
    for c in range(chunks):
        a, b = c * n // chunks, (c + 1) * n // chunks
        k = c / (chunks - 1)
        cut = 400 + (k if rise else 1 - k) * 5000
        out[a:b] = lowpass(x[a:b], cut)
    shape = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2
    return highpass(out, 150) * shape * 1.4


def whistle_down(dur=0.32):
    n = int(SR * dur)
    t = np.arange(n) / SR
    freq = 1800 * np.exp(-t * 5) + 300
    ph = 2 * np.pi * np.cumsum(freq) / SR
    return np.sin(ph) * np.sin(np.pi * t / dur) * 0.18


def boom(dur=0.9):
    n = int(SR * dur)
    t = np.arange(n) / SR
    freq = 55 + 90 * np.exp(-t * 18)
    ph = 2 * np.pi * np.cumsum(freq) / SR
    sub = np.sin(ph) * env(n, 0.002, 0.35)
    air = bandnoise(n, 60, 900) * env(n, 0.002, 0.08) * 0.5
    return (sub + air) * 0.9


def shimmer(dur=1.4, base=1320):
    n = int(SR * dur)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for k, m in enumerate([1, 1.5, 2, 2.5, 3, 4]):
        s += np.sin(2 * np.pi * base * m * t + k) * (0.5 / (k + 1)) * (
            0.6 + 0.4 * np.sin(2 * np.pi * (6 + k) * t)
        )
    return s * env(n, 0.05, 0.45) * 0.25


def chime(freq=2093, dur=0.8):
    n = int(SR * dur)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * freq * t) + 0.4 * np.sin(2 * np.pi * freq * 2.76 * t)
    return s * env(n, 0.001, 0.25) * 0.16


def swish(dur=0.18):
    n = int(SR * dur)
    t = np.arange(n) / SR
    return bandnoise(n, 2500, 9000) * np.sin(np.pi * t / dur) ** 2 * 0.5


def thump(dur=0.25):
    n = int(SR * dur)
    t = np.arange(n) / SR
    freq = 70 + 120 * np.exp(-t * 40)
    return np.sin(2 * np.pi * np.cumsum(freq) / SR) * env(n, 0.001, 0.08)


# ---------------- music bed (120 bpm = 15 frames per beat) ----------------
BEAT = 0.5
M = np.zeros(N)


def kick():
    return thump(0.35) * 0.9


def hat():
    n = int(SR * 0.06)
    return bandnoise(n, 7000, 16000) * env(n, 0.0005, 0.012) * 0.35


def clap():
    n = int(SR * 0.2)
    x = bandnoise(n, 900, 5000)
    e = env(n, 0.001, 0.05)
    for d in (0.008, 0.016):
        k = int(d * SR)
        e[k:] += env(n - k, 0.001, 0.01) * 0.6
    return x * e * 0.45


CHORDS = [  # A minor, F, C, G (Hz roots and triad)
    (110.0, [220.0, 261.63, 329.63]),
    (87.31, [174.61, 220.0, 261.63]),
    (130.81, [261.63, 329.63, 392.0]),
    (98.0, [196.0, 246.94, 293.66]),
]


def put(buf, sig, t, vol=1.0):
    i = int(t * SR)
    if i >= N:
        return
    s = sig[: N - i] * vol
    buf[i : i + len(s)] += s


music_start = t_of(60)
music_end = t_of(880)
t = music_start
beat = 0
K, H, C = kick(), hat(), clap()
while t < music_end:
    logo_part = t_of(165) <= t < t_of(255)
    if not logo_part or beat % 2 == 0:
        put(M, K, t, 0.85 if not logo_part else 0.55)
    if beat % 2 == 1 and not logo_part:
        put(M, C, t, 0.6)
    put(M, H, t + BEAT / 2, 0.8)
    if beat % 4 == 0:  # new bar: pad + bass for 1 bar
        root, triad = CHORDS[(beat // 8) % 4]
        n = int(SR * BEAT * 4)
        tt = np.arange(n) / SR
        pad = sum(
            np.sin(2 * np.pi * fr * tt) + 0.3 * np.sin(2 * np.pi * fr * 2.003 * tt)
            for fr in triad
        )
        pad *= np.minimum(1, tt / 0.3) * np.minimum(1, (tt[-1] - tt) / 0.3)
        put(M, pad * 0.05, t)
        # bass: 8th-note pulse
        for k8 in range(8):
            nb = int(SR * BEAT / 2 * 0.9)
            tb = np.arange(nb) / SR
            b = np.sin(2 * np.pi * root * tb) * env(nb, 0.005, 0.12)
            put(M, b * 0.35, t + k8 * BEAT / 2)
    t += BEAT
    beat += 1

# fade-in of music at start, ending tail
fi = int(music_start * SR)
M[fi : fi + int(0.3 * SR)] *= np.linspace(0, 1, int(0.3 * SR))
fo = int(music_end * SR)
M[fo:] = 0

L += M * 0.55
R += M * 0.55

# ---------------- SFX timeline (frames) ----------------
for f, v in zip([12, 26, 37, 45], [1.0, 0.8, 0.6, 0.45]):
    add(tap(), f, v)
add(whoosh(0.4, rise=True), 47, 0.7)

# hook
add(tick(), 62, 0.7, -0.3)
add(tick(), 68, 0.7, 0.3)
for i in range(9):
    add(tick(), 76 + 2 * i, 0.45, (i - 4) / 6)
add(whistle_down(), 90, 1.0)
add(pop(0.16, 1100, 180), 100, 1.1)
add(tap(), 100, 0.6)
add(swish(), 110, 0.6)
add(tick(), 118, 0.5)
add(whoosh(0.5, rise=True), 148, 0.9)
add(boom(), 165, 0.9)

# logo
add(shimmer(1.6), 168, 1.0)
add(whoosh(0.6, rise=False), 170, 0.35)
for f, fr in zip([183, 189, 195, 201], [2093, 2637, 3136, 2349]):
    add(chime(fr), f, 1.0, (f - 192) / 15)
for f in (191, 196, 201):
    add(tick(), f, 0.55)
for f in (199, 204, 209):
    add(pop(), f, 0.8)
add(whoosh(0.5, rise=True), 239, 0.9)
add(boom(), 255, 0.8)

# products
for k in range(8):
    base = 255 + 45 * k
    pan = -0.4 if k % 2 == 0 else 0.4
    add(whoosh(0.35, rise=k % 2 == 0), base, 0.8, pan)
    add(tap(), base + 4, 0.5)
    add(tick(), base + 6, 0.5)
    add(tick(), base + 10, 0.4)
    add(pop(0.13, 1000 + 60 * k, 240), base + 12, 0.85)
    add(swish(), base + 13, 0.35)
    add(swish(0.22), base + 38, 0.5, -pan)

# wall
add(boom(), 615, 0.7)
for n in range(7):
    add(tap(0.08), 615 + 2 * n, 0.35, (n - 3) / 4)
add(thump(), 635, 0.9)
add(pop(0.18, 700, 140), 635, 0.6)
for f in (643, 648):
    add(tick(), f, 0.55)
for f in (651, 656):
    add(pop(), f, 0.8)
add(swish(0.3), 667, 0.7)
for f in (691, 696):
    add(tick(), f, 0.55)
for f in (699, 704):
    add(pop(), f, 0.8)
add(whoosh(0.55, rise=True), 761, 0.9)
add(boom(), 780, 0.8)

# cta
add(shimmer(1.8, 1568), 784, 0.9)
for f in (798, 803):
    add(tick(), f, 0.55)
for f in (806, 811):
    add(pop(), f, 0.8)
add(thump(), 810, 0.8)
add(pop(0.2, 800, 160), 810, 0.7)
add(swish(), 824, 0.5)
add(swish(), 830, 0.5)
for i, f in enumerate((844, 848, 852, 856)):
    add(tick(), f, 0.45)
add(chime(2093, 1.4), 870, 1.2)
add(chime(3136, 1.4), 872, 0.8)

# ---------------- mix & write ----------------
mix = np.stack([L, R], axis=1)
# gentle soft-clip + normalize
peak = np.max(np.abs(mix))
mix = mix / peak * 0.98
mix = np.tanh(mix * 1.2) / np.tanh(1.2)
mix *= 0.89
# fade edges
fade = int(0.01 * SR)
mix[:fade] *= np.linspace(0, 1, fade)[:, None]
mix[-int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))[:, None]

out = os.path.join(os.path.dirname(__file__), "..", "public", "soundtrack.wav")
pcm = (mix * 32767).astype(np.int16)
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("wrote", os.path.abspath(out), pcm.shape[0] / SR, "s")
