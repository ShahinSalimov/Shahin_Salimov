"""SFX-only track for the AI-video ASMR ad. No music, no sustained noise, no whoosh. Clicks, taps, pops, thumps, one ding."""
import json, numpy as np, wave, random
SR = 48000
T = json.load(open('src/timing.json'))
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
# scene-change pops (soft, no whoosh)
for s in sc[1:]:
    add(pop(480, 200, 0.45), s)

# S1
s1 = T['s1']; a = sc[0]; txt = s1['text']
for i in range(len(txt)):
    add(key(i), a + s1['typeStart'] + i * s1['step'], 0.8)
add(pop(520, 190, 0.6), a + 4)
add(thock(200, 0.9), a + s1['click']); add(click(3500, 0.6), a + s1['click'] + 0.0)
add(click(4200, 0.35), a + s1['click'] + 6)
add(tick(0.6), a + s1['enter'])

# S2
s2 = T['s2']; a = sc[1]
for i in range(9):
    add(pop(560 - i * 18, 200, 0.55), a + s2['tileStart'] + i * s2['tileStep'])
add(thock(230, 0.9), a + s2['click']); add(click(3800, 0.6), a + s2['click'])
add(pop(300, 120, 0.7, 0.14), a + s2['expand'])
add(ding(0.35), a + s2['land'])

# S3
s3 = T['s3']; a = sc[2]
for k, f in enumerate(s3['toggles']):
    add(thock(260 + k * 30, 0.8), a + f); add(click(4000, 0.7), a + f); add(tick(0.5), a + f + 5)
x = s3['sliderStart']; i = 0
while x <= s3['sliderEnd']:
    add(tick(0.5 + 0.03 * i), a + x); add(tok(1600 + i * 60, 0.25, 0.03), a + x); x += s3['tickEvery']; i += 1

# S4
s4 = T['s4']; a = sc[3]
for p in s4['pulses']:
    add(pop(320, 110, 0.65, 0.12), a + p)
for c in range(11):
    add(tok(900 + c * 90, 0.3, 0.05), a + s4['aiStart'] + c * s4['aiStep'])
add(ding(0.35), a + s4['aiStart'] + 11 * s4['aiStep'] + 6)

# S5
s5 = T['s5']; a = sc[4]
for f in s5['flips']:
    add(click(3200, 0.8), a + f); add(pop(450, 200, 0.5), a + f + 2)
    add(thock(190, 0.9), a + f + s5['dur'] - 3)

# S6
s6 = T['s6']; a = sc[5]
add(pop(560, 210, 0.6), a + s6['popIn'])
for m in s6['morphs']:
    add(click(3600, 0.7), a + m[0]); add(pop(380, 140, 0.6, 0.1), a + m[0] + 2); add(thock(210, 0.7), a + m[1] - 2)
for c in s6['chips']:
    add(thock(250, 0.7), a + c); add(click(4000, 0.7), a + c)

# S7
s7 = T['s7']; a = sc[6]
for d in s7['drops']:
    add(thump(0.9), a + d + s7['fall']); add(click(2600, 0.5), a + d + s7['fall'])
add(ding(0.7), a + s7['ding']); add(pop(600, 250, 0.5), a + s7['ding'])

# S8
s8 = T['s8']; a = sc[7]
for i in range(len(s8['text'])):
    add(key(i), a + s8['typeStart'] + i * s8['step'], 0.8)
add(pop(560, 200, 0.6), a + s8['btnIn'])
add(thock(190, 1.0), a + s8['press']); add(click(3500, 0.8), a + s8['press'])
add(click(4300, 0.5), a + s8['release'])
add(ding(0.45), a + s8['release'] + 6)

L = L[: int(T['end'] / FPS * SR)]
# gentle DC removal + peak normalise to -3 dBFS
L -= L.mean(); L *= 10 ** (-3 / 20) / np.max(np.abs(L))
pcm = (np.stack([L, L], 1) * 32767).astype('<i2')
with wave.open('public/sfx3.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok', len(L) / SR, 's')
