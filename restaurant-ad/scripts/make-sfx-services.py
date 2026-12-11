"""Şahin Səlimov xidmət çarxı üçün səs effektləri (musiqisiz): animasiya vaxtlarına görə sintez edilir (musiqi yoxdur)."""
import numpy as np, wave, sys
SR = 44100
DUR = 30.0
N = int(SR * DUR)
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(11)
T = lambda n: np.arange(n) / SR

def lp_sweep(x, a0, a1):
    a = np.linspace(a0, a1, len(x)); y = np.zeros(len(x)); p = 0.0
    for i in range(len(x)):
        p += a[i] * (x[i] - p); y[i] = p
    return y

def hp(x, k=0.97):
    y = np.zeros(len(x)); p = 0.0; px = 0.0
    for i in range(len(x)):
        p = k * (p + x[i] - px); px = x[i]; y[i] = p
    return y

def whoosh(d=0.55, up=True):
    n = int(SR * d); x = rng.standard_normal(n)
    y = lp_sweep(x, 0.02, 0.35) if up else lp_sweep(x, 0.35, 0.02)
    t = np.linspace(0, 1, n); e = np.sin(np.pi * t) ** 2
    return y * e * 2.2
def pop(f=720, d=0.12):
    n = int(SR * d); t = T(n)
    s = np.sin(2 * np.pi * np.cumsum(f * np.exp(-t * 18) + 220) / SR) * np.exp(-t * 38)
    c = hp(rng.standard_normal(n)) * np.exp(-t * 400) * 0.25
    return s + c
def tick(f=2600):
    n = int(SR * 0.03); t = T(n)
    return (np.sin(2 * np.pi * f * t) * 0.5 + hp(rng.standard_normal(n)) * 0.6) * np.exp(-t * 260)
def click():
    a = tick(1900); out = np.zeros(int(SR * 0.14)); out[:len(a)] += a
    b = tick(1500) * 0.6; o = int(SR * 0.075); out[o:o + len(b)] += b
    return out
def thud():
    n = int(SR * 0.28); t = T(n)
    s = np.sin(2 * np.pi * np.cumsum(150 * np.exp(-t * 9) + 55) / SR) * np.exp(-t * 14)
    return s + lp_sweep(rng.standard_normal(n), 0.12, 0.12) * np.exp(-t * 40) * 0.6
def chime(f=880, d=1.1):
    n = int(SR * d); t = T(n)
    s = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * dec) for m, a, dec in [(1, 1, 4.5), (2.76, 0.4, 7), (5.4, 0.2, 11)])
    return s * np.minimum(1, t / 0.004) * 0.6
def sparkle(k=7, d=0.7):
    out = np.zeros(int(SR * d))
    for _ in range(k):
        o = int(rng.random() * SR * d * 0.6); f = rng.uniform(3200, 6800); n = int(SR * 0.16); t = T(n)
        s = np.sin(2 * np.pi * f * t) * np.exp(-t * 24) * 0.28
        out[o:o + n] += s[: len(out) - o]
    return out
def sizzle(d=2.0, g=1.0):
    n = int(SR * d); x = hp(rng.standard_normal(n), 0.93)
    crack = (rng.random(n) < 0.0011) * rng.standard_normal(n) * 6
    crack = np.convolve(crack, np.exp(-np.arange(200) / 25), 'same')
    t = np.linspace(0, 1, n); e = np.minimum(1, t * 8) * np.minimum(1, (1 - t) * 5)
    return (x * 0.5 + crack) * e * 0.42 * g
def crunch():
    n = int(SR * 0.3); t = T(n); out = np.zeros(n)
    for _ in range(9):
        o = int(rng.random() * n * 0.8); m = int(SR * 0.025)
        b = lp_sweep(rng.standard_normal(m), 0.5, 0.2) * np.exp(-np.arange(m) / (SR * 0.006))
        out[o:o + m] += b[: n - o] * rng.uniform(0.4, 1.0)
    return out * 1.3
def bloop(f=380, d=0.14):
    n = int(SR * d); t = T(n)
    return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.6 * t / d)) / SR) * np.exp(-t * 26) * 0.9
def crackle(d=0.7):
    n = int(SR * d); out = np.zeros(n)
    for _ in range(26):
        o = int(rng.random() * n * 0.9); a = tick(rng.uniform(1800, 4200)) * rng.uniform(0.3, 0.9)
        out[o:o + len(a)] += a[: n - o]
    return out
def swish(d=0.28): return whoosh(d, True) * 0.45

ev = []
def A(t, sig, g=1.0): ev.append((t, sig, g))
W = lambda t, up=True, g=0.55, d=0.55: A(t, whoosh(d, up), g)
def words(t0, n, g=0.5):
    for i in range(n): A(t0 + i * 4 / 30, tick(2300 + 140 * (i % 3)), g)
F = lambda fr: fr / 30

# S1 hook (0-4s)
W(0.05, True, 0.5, 0.5); words(F(6), 6, 0.55)
for i in range(4): A(F(60 + 8 * i) + 0.04, pop(620 + 90 * i), 0.8); A(F(60 + 8 * i) + 0.04, tick(2600), 0.35)
A(F(108), swish(0.4), 0.7)
# S2 xidmət kartları (4-13s)
for i in range(4):
    t0 = F(120 + 68 * i)
    A(t0, swish(0.3), 0.8); A(t0 + 0.12, pop(560 + 60 * i), 0.7); words(t0 + 0.2, 3, 0.4)
    if i == 0:
        for k in range(4): A(t0 + F(22 + 9 * k), pop(760 + 70 * k, 0.1), 0.55)
        A(t0 + 0.5, click(), 0.6)
    if i == 1:
        for k in range(2): A(t0 + F(8 + 8 * k), tick(2000), 0.35)
        A(t0 + F(46), click(), 1.0)
        for k in range(3): A(t0 + F(30 + 7 * k), pop(640 + 100 * k, 0.1), 0.6)
    if i == 2:
        for k in range(3): A(t0 + F(8 + 7 * k), pop(600 + 80 * k, 0.1), 0.6)
        for k in range(12): A(t0 + F(20 + 4 * k), bloop(300 + 40 * (k % 5), 0.08), 0.3)
        A(t0 + F(78), sparkle(6), 0.6)
    if i == 3:
        for k in range(4):
            A(t0 + F(14 + 23 * k), pop(520 + 110 * k), 0.8); A(t0 + F(14 + 23 * k), tick(1800), 0.4)
        A(t0 + F(86), chime(1175, 1.2), 0.7); A(t0 + F(86), sparkle(8), 0.6)
W(F(380), True, 0.7, 0.6)
# S3 proses (13-20s)
words(13.0 + F(2), 2, 0.5)
for i in range(4):
    t = 13 + F(24 + 46 * i)
    A(t, swish(0.3), 0.6); A(t, click(), 0.9); A(t + 0.08, pop(600 + 80 * i), 0.7); A(t + 0.3, tick(3000), 0.3)
A(13 + F(30), whoosh(4.6, True), 0.18)
A(F(588), swish(0.4), 0.7)
# S4 alətlər (20-26s)
words(20 + F(2), 4, 0.5)
for i in range(4): A(20 + F(22 + 16 * i), pop(560 + 70 * i), 0.85); A(20 + F(22 + 16 * i), tick(2200), 0.4)
A(20 + F(100), sparkle(8), 0.6); A(20 + F(104), tick(2400), 0.4)
A(F(768), swish(0.5), 0.8)
# S5 CTA (26-30s)
A(26.0, whoosh(0.8, True), 0.8); A(26.0, thud(), 0.9); A(26.02, crackle(0.6), 0.5)
words(26 + F(40), 2, 0.6)
A(26 + F(52), pop(880), 0.9)
for i in range(4): A(26 + F(60 + 5 * i), tick(2600), 0.35)
A(26 + F(74), click(), 1.0); A(26 + F(76), chime(1175, 1.6), 0.8); A(26 + F(76), sparkle(10, 0.9), 0.7)
A(28.9, chime(1568, 1.0), 0.45)

for k, (t, sig, g) in enumerate(ev):
    i = int(t * SR)
    if i >= N: continue
    pan = [-0.5, 0.45, -0.25, 0.3][k % 4]
    th = (pan + 1) * np.pi / 4; gl, gr = np.cos(th), np.sin(th)
    s = sig[: N - i] * g
    L[i:i + len(s)] += s * gl; R[i:i + len(s)] += s * gr

# yüngül otaq reverbi (ASMR yaxınlıq hissi üçün az)
ir_n = int(SR * 0.35); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / (SR * 0.07))
def rev(x):
    m = 1 << int(np.ceil(np.log2(len(x) + ir_n)))
    return np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[: len(x)]
Lw, Rw = rev(L) * 0.035, rev(R[::-1][::-1]) * 0.035
L2, R2 = L + Lw, R + Rw
M = np.stack([L2, R2], 1)
M = np.tanh(M / (np.max(np.abs(M)) * 0.55)) * 0.9
M[-int(SR * 0.4):] *= np.linspace(1, 0, int(SR * 0.4))[:, None]
pcm = (M * 32767).astype(np.int16)
out = sys.argv[1]
w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
print('events', len(ev))
