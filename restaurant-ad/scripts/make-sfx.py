"""ASMR tipli səs effektləri: animasiya vaxtlarına görə sintez edilir (musiqi yoxdur)."""
import numpy as np, wave, sys
SR = 44100
DUR = 60.0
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

ev = []  # (vaxt, siqnal, gain)
def A(t, sig, g=1.0): ev.append((t, sig, g))
W = lambda t, up=True, g=0.55, d=0.55: A(t, whoosh(d, up), g)

starts = [0, 4, 9, 12, 22, 32, 42, 50, 56]
for s in starts[1:]: W(s - 0.05, True, 0.6)          # səhnə keçidləri (circle reveal)

def words(t0, n, g=0.5):
    for i in range(n): A(t0 + i * 4 / 30, tick(2300 + 140 * (i % 3)), g)

# S1
A(0.15, sizzle(2.4), 0.8); A(0.33, pop(760), 0.8); words(0.13, 2); words(1.53, 7)
A(1.83, swish(0.4), 0.8); A(2.83, pop(1100), 0.9); A(2.85, sparkle(5), 0.6)
# S2
words(4.07, 4)
for i in range(4):
    t = 4 + (22 + 20 * i) / 30
    A(t, swish(0.25), 0.7); A(t + 0.33, thud(), 0.75); A(t + 0.33, tick(1200), 0.4)
A(7.6, pop(520), 0.9); A(7.6, thud(), 0.5)
# S3
A(9.13, pop(900), 0.9); A(9.15, sparkle(9), 0.8); words(9.6, 2)
A(10.13, pop(820), 0.7); A(10.73, thud(), 0.8); A(10.73, chime(660, 1.0), 0.6); A(10.75, sparkle(8), 0.7)
# S4
A(12.13, pop(700), 0.7); words(12.33, 2); W(12.47, True, 0.4, 0.4); A(13.2, pop(640), 0.7)
for i in range(3): A(14.4 + i * 0.467, pop(560 + 80 * i), 0.7)
A(15.67, pop(500), 0.9)
for t in (15.33, 16.27, 17.2): A(t, pop(980), 0.7)
A(16.67, swish(1.2), 0.5); A(18.27, click(), 1.0)
A(18.67, chime(988, 1.2), 0.8); A(18.85, chime(1318, 1.2), 0.7); W(18.67, False, 0.4, 0.4)
# S5
A(22.33, pop(600), 0.8); A(22.4, crunch(), 0.9); A(22.52, crunch(), 0.7); A(22.67, pop(700), 0.7); A(23.0, pop(760), 0.7)
A(23.67, swish(0.4), 0.7); A(24.2, click(), 1.0); A(24.25, sparkle(8), 0.6); A(24.3, whoosh(0.8, True), 0.5)
for t in np.arange(24.6, 31, 0.28): A(float(t), tick(3000), 0.18)
for t in (26, 27, 28): A(t, pop(900), 0.7)
# S6
A(32.67, pop(620), 0.7); A(33.0, pop(680), 0.7); A(33.33, pop(740), 0.7)
for t in np.arange(33.2, 35.7, 0.045): A(float(t), tick(2000 + 400 * np.sin(t * 20)), 0.22)
A(33.47, swish(0.4), 0.6)
for i in range(7): A(34.33 + i * 0.2, bloop(300 + 55 * i), 0.75)
for i in range(10): A(34.8 + i * 0.133, bloop(520 + 25 * (i % 5), 0.1), 0.35)
A(35.9, chime(1046, 1.0), 0.5)
# S7
for i in range(4):
    t = 42 + (36 + 38 * i) / 30
    A(t, swish(0.3), 0.7); A(t, pop(660), 0.6)
    A(t + 0.87, chime([784, 880, 988, 1175][i], 1.0), 0.8); A(t + 0.87, tick(3200), 0.4)
A(48.33, sparkle(10), 0.8); A(48.33, pop(900), 0.9); A(48.87, pop(700), 0.7)
# S8
words(50.07, 3)
for i in range(4): A(50.6 + i * 0.4, pop(560 + 70 * i), 0.8)
for i, t in enumerate((52.67, 53.27, 53.87)): A(t, pop(640 + 150 * i), 0.9); A(t, tick(1800), 0.4)
A(53.9, thud(), 0.6); A(54.33, sparkle(8), 0.7)
# S9
A(56.07, pop(820), 0.8); words(56.33, 3)
A(56.27, pop(500), 1.0); A(56.27, thud(), 0.7); A(56.28, crackle(0.9), 0.7); A(56.3, sparkle(12), 0.7)
A(57.33, pop(760), 0.9); A(57.35, chime(1175, 1.4), 0.8)
A(57.87, tick(2200), 0.5)
for i in range(3): A(58.53 + i * 0.27, pop(600 + 90 * i), 0.8)
A(59.1, chime(1568, 1.8), 0.5); A(59.1, sparkle(10, 0.9), 0.5)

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
