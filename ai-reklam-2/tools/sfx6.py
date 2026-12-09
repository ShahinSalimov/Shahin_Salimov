"""SFX-only track for the AI-video ASMR ad. No music, no sustained noise, no whoosh. Clicks, taps, pops, thumps, one ding."""
import json, numpy as np, wave, random
SR = 48000
T = json.load(open('src/timing_c.json'))
FPS = 30
N = int(T['end'] / FPS * SR) + SR
L = np.zeros(N)
rnd = np.random.default_rng(7)

def add(sig, frame, gain=1.0, off=0.0):
    i = int((frame / FPS + off) * SR)
    if i < 0 or i >= N: return
    sig = sig[: N - i]
    L[i:i + len(sig)] += sig * gain

def t(d): return np.arange(int(d * SR)) / SR

def click(hp=3500, g=1.0):
    """few-ms noise transient + tiny sine; no sustained hiss"""
    x = t(0.004); n = rnd.standard_normal(len(x)) * np.exp(-x * 1400)
    n = np.diff(n, prepend=0)  # crude highpass
    y = t(0.03); s = np.sin(2 * np.pi * hp * 0.35 * y) * np.exp(-y * 180)
    out = np.zeros(len(y)); out[:len(n)] += n * 0.5; out += s * 0.6
    return out * g

def tok(f=900, g=1.0, d=0.07):
    x = t(d); return (np.sin(2 * np.pi * f * x) * np.exp(-x * 70) + 0.5 * np.sin(2 * np.pi * f * 2.01 * x) * np.exp(-x * 110)) * g

def key(i):
    f = 780 + (i * 37 % 7) * 45
    return _sum(tok(f, 0.5, 0.05), click(3000, 0.35))

def _sum(a, b):
    n = max(len(a), len(b)); o = np.zeros(n); o[:len(a)] += a; o[:len(b)] += b; return o

def thock(f0=210, g=1.0, d=0.12):
    x = t(d); ph = 2 * np.pi * (f0 * x - 40 * (1 - np.exp(-x * 40)) / 40 * f0 * 0.3)
    return np.sin(ph) * np.exp(-x * 38) * g

def pop(f0=520, f1=170, g=1.0, d=0.09):
    x = t(d); f = f1 + (f0 - f1) * np.exp(-x * 60)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 45) * g

def tick(g=0.5): 
    x = t(0.012); return np.sin(2 * np.pi * 4200 * x) * np.exp(-x * 500) * g

def thump(g=1.0):
    x = t(0.22); f = 55 + 70 * np.exp(-x * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 17) * g

def ding(g=0.6):
    x = t(1.3); o = np.zeros(len(x))
    for f, a, dk in [(1318, 1, 3.2), (1975, 0.45, 4.5), (2637, 0.25, 6)]:
        o += a * np.sin(2 * np.pi * f * x) * np.exp(-x * dk)
    o *= np.minimum(1, x / 0.002)
    return o * g

sc = T['scenes']
def glass(g=0.5):
    x = t(0.5); o = np.zeros(len(x))
    for f_, a_, dk in [(2400, 1, 9), (3600, 0.5, 12), (5100, 0.25, 16)]: o += a_ * np.sin(2 * np.pi * f_ * x) * np.exp(-x * dk)
    return o * np.minimum(1, x / 0.001) * g
# C1
r = T['c1']; a = sc[0]
add(thump(1.0), a + r['ring']); add(ding(0.35), a + r['ring'] + 10)
for f in r['lines']: add(click(3800, 0.7), a + f); add(tick(0.5), a + f + 3)
# C2: 27 cube snaps (ASMR), then glow + year
r = T['c2']; a = sc[1]
for i in range(27):
    f = r['cubeStart'] + i * r['cubeStep'] + r['cubeDur']
    add(thock(150 + (i % 5) * 18, 0.7), a + f); add(click(2600 + (i % 4) * 300, 0.55), a + f)
add(thump(1.0), a + r['open']); add(ding(0.55), a + r['open'] + 4); add(thump(0.9), a + r['year']); add(click(3800, 0.6), a + r['sub'])
# C3
r = T['c3']; a = sc[2]
for f, l in zip(r['rise'], r['labels']):
    add(thump(0.8), a + f + 40); add(thock(180, 0.8), a + f + 44); add(glass(0.35), a + f + 44); add(tick(0.6), a + l)
add(click(3800, 0.6), a + 190)
# C4: wave of ticks
r = T['c4']; a = sc[3]
x = r['start']; i = 0
while x < r['end']: add(tick(0.35 + 0.25 * np.sin(i * 0.7) ** 2), a + x); add(tok(900 + (i % 6) * 120, 0.25, 0.04), a + x); x += r['tickEvery']; i += 1
add(ding(0.4), a + r['end']); add(click(3800, 0.6), a + r['text']); add(click(3600, 0.5), a + r['text'] + 14)
# C5
r = T['c5']; a = sc[4]
add(thump(1.0), a + r['land']); add(glass(0.5), a + r['land']); add(thock(200, 0.9), a + r['land'])
for b in r['bounces']: add(thock(260, 0.5), a + b); add(tick(0.5), a + b)
for k, f in enumerate(r['ripples']): add(tok(500 - k * 60, 0.4, 0.08), a + f + 2)
add(ding(0.6), a + r['ding']); add(click(3800, 0.6), a + r['text']); add(click(3600, 0.5), a + r['text'] + 14)
# C6
r = T['c6']; a = sc[5]
add(click(3800, 0.8), a + r['glow']); add(ding(0.45), a + r['glow'] + 6)
for f in r['lines']: add(click(3700, 0.6), a + f); add(tick(0.5), a + f + 3)
add(pop(560, 200, 0.5), a + r['btn']); add(thock(190, 1.0), a + r['press']); add(click(3500, 0.8), a + r['press']); add(click(4300, 0.5), a + r['release']); add(ding(0.55), a + r['release'] + 6)
L = L[: int(T['end'] / FPS * SR)]
L -= L.mean(); L *= 10 ** (-3 / 20) / np.max(np.abs(L))
pcm = (np.stack([L, L], 1) * 32767).astype('<i2')
with wave.open('public/sfx_cgi.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok', len(L) / SR)
