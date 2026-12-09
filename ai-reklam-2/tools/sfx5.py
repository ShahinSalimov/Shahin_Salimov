"""SFX-only track for the AI-video ASMR ad. No music, no sustained noise, no whoosh. Clicks, taps, pops, thumps, one ding."""
import json, numpy as np, wave, random
SR = 48000
T = json.load(open('src/timing_s.json'))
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
for s_ in sc[1:]: add(tick(0.5), s_ + 2)
for si, bl in enumerate(T['bubbles']):
    for who, at, text in bl:
        a = sc[si] + at
        for k, d in enumerate((26, 17, 8)): add(tok(520 + k * 60, 0.35, 0.04), a - d)
        if who == 'me': add(pop(620, 240, 0.6, 0.1), a); add(click(3600, 0.5), a)
        else: add(pop(480, 190, 0.5, 0.1), a); add(tick(0.4), a + 2)
r = T['s1']; a = sc[0]
for f in r['icons']: add(pop(520, 190, 0.6), a + f); add(thock(210, 0.8), a + f + 4)
r = T['s2']; a = sc[1]
add(pop(520, 190, 0.5), a + 8); add(click(3800, 0.8), a + r['flip']); add(thock(200, 0.9), a + r['flip'] + 22); add(ding(0.4), a + r['flip'] + 24)
for f in r['cards']: add(pop(540, 200, 0.5), a + f); add(tick(0.5), a + f + 12)
r = T['s3']; a = sc[2]
add(pop(520, 190, 0.5), a + 8)
for i in range(len(r['text'])): add(key(i), a + r['typeStart'] + i * r['step'], 0.8)
for f in r['results']: add(pop(500, 190, 0.5), a + f)
add(click(3800, 0.8), a + r['move']); add(thock(220, 0.8), a + r['move'] + 20); add(ding(0.45), a + r['move'] + 24)
r = T['s4']; a = sc[3]
for f in r['chaos']: add(pop(480, 200, 0.5), a + f)
add(thump(0.8), a + r['merge']); add(click(3000, 0.7), a + r['merge'])
for f in r['dash']: add(pop(540, 200, 0.55), a + f); add(tick(0.5), a + f + 10)
r = T['s5']; a = sc[4]
for f in r['chips']: add(pop(520, 190, 0.55), a + f)
for k, f in enumerate(r['checks']): add(click(3800, 0.7), a + f); add(tick(0.6), a + f + 3)
add(ding(0.4), a + r['checks'][2] + 6)
r = T['s6']; a = sc[5]
add(pop(520, 190, 0.5), a + 8)
for i in range(len(r['text'])): add(key(i), a + r['typeStart'] + i * r['step'], 0.8)
add(pop(560, 200, 0.6), a + r['frame'])
x = r['bars'][0]
while x < r['bars'][0] + 120: add(tick(0.35), a + x); x += 12
add(click(3800, 0.8), a + r['bars'][1]); add(thock(230, 0.8), a + r['bars'][1] + 18); add(ding(0.6), a + r['ding'])
r = T['s7']; a = sc[6]
for f in r['nodes']: add(pop(500, 190, 0.6), a + f); add(thock(200, 0.8), a + f + 3)
add(pop(560, 200, 0.6), a + r['center']); add(ding(0.55), a + r['center'] + 4)
r = T['s8']; a = sc[7]
add(pop(520, 190, 0.5), a + 8); add(thock(190, 1.0), a + r['press']); add(click(3500, 0.8), a + r['press']); add(click(4300, 0.5), a + r['release']); add(ding(0.45), a + r['release'] + 6)
L = L[: int(T['end'] / FPS * SR)]
L -= L.mean(); L *= 10 ** (-3 / 20) / np.max(np.abs(L))
pcm = (np.stack([L, L], 1) * 32767).astype('<i2')
with wave.open('public/sfx_soebet.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok', len(L) / SR)
