"""Kodla sintez olunan səs: pad + zərbələr + mərtəbə tıqqıltıları + riser + zəng. Çıxış: WAV (mono, 44.1 kHz)."""
import sys
import wave
import numpy as np

SR, DUR = 44100, 15.0
N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(7)  # sabit toxum: hər dəfə eyni nəticə
mix = np.zeros(N)

def add(sig, at):
    i = int(at * SR)
    j = min(N, i + len(sig))
    if i < N:
        mix[i:j] += sig[: j - i]

def env_exp(n, tau):
    return np.exp(-np.arange(n) / (SR * tau))

# 1) Pad (a-minor akkordu, yavaş tremolo, 0-1.5 san giriş, 14-15 san çıxış)
pad = np.zeros(N)
for f in (110.0, 164.81, 220.0, 261.63):
    for det in (-0.6, 0.6):
        pad += np.sin(2 * np.pi * (f + det) * t) * 0.035
pad *= 0.8 + 0.2 * np.sin(2 * np.pi * 0.25 * t)
swell = np.interp(t, [0, 1.5, 9.0, 10.0, 14.0, 15.0], [0, 0.55, 0.9, 1.0, 0.8, 0.0])
mix += pad * swell

# 2) Səhnə keçidlərində zərbə (kick + qısa whoosh)
for at in (0.0, 2.6, 5.0, 10.0):
    n = int(SR * 0.45)
    tt = np.arange(n) / SR
    freq = 40 + 90 * np.exp(-tt * 14)
    kick = np.sin(2 * np.pi * np.cumsum(freq) / SR) * env_exp(n, 0.12) * 0.8
    add(kick, at)
    m = int(SR * 0.3)
    noise = rng.standard_normal(m) * np.linspace(0, 1, m) ** 2 * env_exp(m, 0.15) * 0.10
    add(noise, max(0, at - 0.12))

# 3) Mərtəbə tıqqıltıları (index.html ilə eyni cədvəl)
BUILD = [(5.2, 7), (5.5, 11), (5.9, 8), (6.4, 5)]
STEP = 0.2
for start, floors in BUILD:
    for k in range(floors):
        n = int(SR * 0.05)
        tt = np.arange(n) / SR
        tick = np.sin(2 * np.pi * (700 + 40 * (k % 5)) * tt) * env_exp(n, 0.012) * 0.16
        add(tick, start + k * STEP + 0.1)

# 4) Mətn bəndləri üçün qısa yüksələn səs
for at in (5.2, 6.6, 8.2):
    n = int(SR * 0.16)
    tt = np.arange(n) / SR
    f = 600 + 900 * tt / 0.16
    blip = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(n, 0.07) * 0.18
    add(blip, at)

# 5) Loqo açılışından əvvəl riser (9.0–10.0)
n = int(SR * 1.0)
tt = np.arange(n) / SR
f = 200 + 1400 * tt
riser = np.sin(2 * np.pi * np.cumsum(f) / SR) * (tt ** 2) * 0.16
riser += rng.standard_normal(n) * (tt ** 3) * 0.05
add(riser, 9.0)

# 6) Loqo zəngi (10.05) və CTA pingi (12.0)
for f, a, tau in ((880, 0.20, 1.4), (1318.5, 0.11, 1.0), (1760, 0.07, 0.7)):
    n = int(SR * 3.0)
    tt = np.arange(n) / SR
    add(np.sin(2 * np.pi * f * tt) * env_exp(n, tau) * a, 10.05)
n = int(SR * 0.6)
tt = np.arange(n) / SR
add(np.sin(2 * np.pi * 1320 * tt) * env_exp(n, 0.18) * 0.16, 12.0)

# Normallaşdırma (pik ≈ 0.8) və qısa son fade
mix /= max(1e-9, np.abs(mix).max()) / 0.8
mix *= np.interp(t, [0, 14.6, 15.0], [1, 1, 0])
pcm = (np.clip(mix, -1, 1) * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('audio hazırdır', sys.argv[1])
