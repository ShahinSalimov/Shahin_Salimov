#!/usr/bin/env python3
"""Add background music to a video with FFmpeg.

Music source priority:
  1. --music FILE
  2. a track from --music-dir (default assets/music); with --mood, only files whose
     name or parent folder contains the mood word
  3. a procedurally generated soundtrack for --mood (ambient, upbeat, cinematic, lofi, dark)
"""
import argparse
import json
import os
import random
import shutil
import subprocess
import sys
import tempfile
import wave

import numpy as np

SR = 44100
MOODS = ("ambient", "upbeat", "cinematic", "lofi", "dark")
AUDIO_EXT = (".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg", ".opus")


# ---------------------------------------------------------------- helpers
def run(cmd):
    p = subprocess.run(cmd, capture_output=True, text=True)
    if p.returncode != 0:
        sys.exit("FFmpeg error:\n" + p.stderr[-2000:])
    return p.stdout


def probe(path):
    out = run(["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", path])
    d = json.loads(out)
    dur = float(d["format"].get("duration") or 0)
    has_audio = any(s["codec_type"] == "audio" for s in d["streams"])
    has_video = any(s["codec_type"] == "video" for s in d["streams"])
    return dur, has_audio, has_video


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


# ---------------------------------------------------------------- synth
class Track:
    def __init__(self, seconds, bpm, seed):
        self.n = int(seconds * SR)
        self.buf = np.zeros((self.n, 2), dtype=np.float32)
        self.beat = 60.0 / bpm
        self.rng = np.random.default_rng(seed)

    def add(self, sig, start_s, gain=1.0, pan=0.0):
        i = int(start_s * SR)
        if i >= self.n or len(sig) == 0:
            return
        sig = sig[: self.n - i] * gain
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        self.buf[i : i + len(sig), 0] += sig * l
        self.buf[i : i + len(sig), 1] += sig * r

    @staticmethod
    def t(dur):
        return np.arange(int(dur * SR)) / SR

    def env(self, dur, a=0.01, r=0.1):
        t = self.t(dur)
        e = np.ones_like(t)
        if a > 0:
            e = np.minimum(e, t / a)
        if r > 0:
            e = np.minimum(e, np.clip((dur - t) / r, 0, 1))
        return e

    def tone(self, freq, dur, kind="sine", a=0.01, r=0.2, decay=None, detune=0.0):
        t = self.t(dur)
        if kind == "sine":
            s = np.sin(2 * np.pi * freq * t)
        elif kind == "tri":
            s = 2 * np.abs(2 * ((freq * t) % 1) - 1) - 1
        elif kind == "saw":  # few harmonics, avoids harsh aliasing
            s = sum(np.sin(2 * np.pi * freq * k * t) / k for k in range(1, 9) if freq * k < 12000) * 0.6
        elif kind == "rhodes":
            s = np.sin(2 * np.pi * freq * t + 0.8 * np.exp(-t * 3) * np.sin(2 * np.pi * freq * 2 * t))
        else:
            raise ValueError(kind)
        if detune:
            s = 0.5 * s + 0.5 * np.sin(2 * np.pi * freq * (1 + detune) * t)
        e = self.env(dur, a, r)
        if decay:
            e = e * np.exp(-t * decay)
        return (s * e).astype(np.float32)

    def kick(self, gain=1.0, low=45):
        t = self.t(0.45)
        f = low + 110 * np.exp(-t * 30)
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) * gain).astype(np.float32)

    def noise(self, dur):
        return self.rng.uniform(-1, 1, int(dur * SR)).astype(np.float32)

    def snare(self):
        t = self.t(0.25)
        n = self.noise(0.25) * np.exp(-t * 18)
        b = np.sin(2 * np.pi * 185 * t) * np.exp(-t * 25)
        return (0.7 * n + 0.5 * b).astype(np.float32)

    def hat(self, dur=0.06):
        n = np.diff(self.noise(dur), prepend=0)  # crude high-pass
        return (n * np.exp(-self.t(dur) * 60) * 0.5).astype(np.float32)

    def boom(self):
        t = self.t(2.5)
        f = 30 + 60 * np.exp(-t * 8)
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6)
        return (s + self.noise(2.5) * np.exp(-t * 12) * 0.25).astype(np.float32)


def chord_notes(root, quality):
    return [root + x for x in {"maj": [0, 4, 7], "min": [0, 3, 7], "maj7": [0, 4, 7, 11],
                                "min7": [0, 3, 7, 10], "sus": [0, 5, 7], "dim": [0, 1, 7]}[quality]]


def gen_ambient(T, bars):
    prog = [(57, "min7"), (53, "maj7"), (48, "maj7"), (55, "sus")]
    bar = T.beat * 4
    for b in range(0, bars, 2):
        root, q = prog[(b // 2) % 4]
        for i, m in enumerate(chord_notes(root, q)):
            T.add(T.tone(mtof(m), bar * 2 + 2, "tri", a=2.5, r=2.5, detune=0.003), b * bar, 0.10, (-0.5, 0.5)[i % 2])
        T.add(T.tone(mtof(root - 12), bar * 2 + 2, "sine", a=2, r=2), b * bar, 0.12)
    penta = [69, 72, 74, 76, 79, 81, 84]
    for _ in range(int(bars * 4 * 0.35)):
        start = T.rng.uniform(bar, max(bar + 0.1, bars * bar - 3))
        T.add(T.tone(mtof(T.rng.choice(penta)), 3, "sine", a=0.005, r=1, decay=1.5), start, 0.07, T.rng.uniform(-0.8, 0.8))
    return "aecho=0.8:0.75:300|550|800:0.35|0.25|0.15,lowpass=f=6000"


def gen_upbeat(T, bars):
    prog = [(48, "maj"), (55, "maj"), (57, "min"), (53, "maj")]
    bar, b8, b16 = T.beat * 4, T.beat / 2, T.beat / 4
    for b in range(bars):
        root, q = prog[b % 4]
        s0 = b * bar
        notes = chord_notes(root + 12, q)
        for i in range(16):  # arp
            T.add(T.tone(mtof(notes[i % 3] + (12 if i % 8 >= 4 else 0)), 0.18, "saw", r=0.05, decay=14),
                  s0 + i * b16, 0.06, 0.3 * (1 if i % 2 else -1))
        for i in range(8):  # bass
            T.add(T.tone(mtof(root - 12 + (12 if i % 2 else 0)), b8 * 0.9, "saw", r=0.03, decay=5), s0 + i * b8, 0.16)
        for i, m in enumerate(notes):  # pad
            T.add(T.tone(mtof(m), bar, "tri", a=0.05, r=0.3), s0, 0.05, (-0.4, 0, 0.4)[i % 3])
        if b == 0 or b >= bars - 1:
            continue
        for i in range(4):
            T.add(T.kick(), s0 + i * T.beat, 0.9)
            T.add(T.hat(), s0 + i * T.beat + b8, 0.35, 0.3)
        for i in (1, 3):
            T.add(T.snare(), s0 + i * T.beat, 0.45, -0.1)
    return "aecho=0.8:0.5:90:0.15"


def gen_cinematic(T, bars):
    prog = [(50, "min"), (46, "maj"), (53, "maj"), (48, "maj")]
    bar, b8 = T.beat * 4, T.beat / 2
    for b in range(bars):
        root, q = prog[b % 4]
        s0 = b * bar
        build = min(1.0, 0.35 + b / max(1, bars) * 0.9)
        for i, m in enumerate(chord_notes(root, q) + [root - 12]):
            T.add(T.tone(mtof(m), bar + 1.5, "saw", a=1.0, r=1.5, detune=0.004), s0, 0.045 * build, (-0.6, 0.6, 0, 0)[i])
        if b >= bars * 0.25:  # ostinato pulse
            for i in range(8):
                T.add(T.tone(mtof(root + (12 if i in (3, 6) else 0)), b8 * 0.8, "saw", r=0.04, decay=9), s0 + i * b8, 0.07 * build)
        if b % 2 == 0 or b >= bars * 0.6:
            T.add(T.boom(), s0, 0.9 * build)
        if b >= bars * 0.6:
            T.add(T.boom(), s0 + 2.5 * T.beat, 0.6 * build)
    return "aecho=0.8:0.8:400|700:0.3|0.2,lowpass=f=9000"


def gen_lofi(T, bars):
    prog = [(53, "maj7"), (52, "min7"), (50, "min7"), (48, "maj7")]
    bar, swing = T.beat * 4, T.beat * 0.58
    for b in range(bars):
        root, q = prog[b % 4]
        s0 = b * bar
        for i, m in enumerate(chord_notes(root, q)):
            T.add(T.tone(mtof(m), bar * 0.95, "rhodes", a=0.01, r=0.4, decay=0.6), s0 + i * 0.012, 0.09, (-0.3, 0.3)[i % 2])
        T.add(T.tone(mtof(root - 24), T.beat * 1.8, "sine", r=0.2), s0, 0.22)
        T.add(T.tone(mtof(root - 24 + 7), T.beat * 1.3, "sine", r=0.2), s0 + 2.5 * T.beat, 0.18)
        if b == 0:
            continue
        T.add(T.kick(low=50), s0, 0.75)
        T.add(T.kick(low=50), s0 + 2.5 * T.beat, 0.6)
        for i in (1, 3):
            T.add(T.snare(), s0 + i * T.beat, 0.3)
        for i in range(4):
            T.add(T.hat(), s0 + i * T.beat, 0.18, 0.4)
            T.add(T.hat(), s0 + i * T.beat + swing, 0.12, 0.4)
    crackle = np.zeros(T.n, dtype=np.float32)
    idx = T.rng.integers(0, T.n, size=int(T.n / SR * 25))
    crackle[idx] = T.rng.uniform(-0.25, 0.25, len(idx))
    T.add(crackle + T.noise(T.n / SR)[: T.n] * 0.004, 0)
    return "lowpass=f=3200,aecho=0.8:0.4:120:0.12"


def gen_dark(T, bars):
    bar = T.beat * 4
    total = bars * bar
    T.add(T.tone(mtof(36), total, "sine", a=3, r=3), 0, 0.22)
    T.add(T.tone(mtof(43), total, "saw", a=5, r=3, detune=0.002), 0, 0.03)
    for b in range(0, bars, 2):
        root = (48, 49, 46, 48)[(b // 2) % 4]
        for i, m in enumerate(chord_notes(root, "dim" if root == 49 else "min")):
            T.add(T.tone(mtof(m), bar * 2 + 2, "tri", a=2, r=2, detune=0.006), b * bar, 0.06, (-0.6, 0.6, 0)[i])
        T.add(T.boom(), b * bar, 0.7)
    for _ in range(max(1, bars // 3)):
        T.add(T.tone(mtof(T.rng.choice([84, 85, 91])), 4, "sine", a=1.5, r=2),
              T.rng.uniform(0, max(1, total - 4)), 0.03, T.rng.uniform(-1, 1))
    return "lowpass=f=5000,aecho=0.8:0.85:500|900:0.35|0.25"


GENERATORS = {"ambient": (gen_ambient, 64), "upbeat": (gen_upbeat, 118), "cinematic": (gen_cinematic, 84),
              "lofi": (gen_lofi, 78), "dark": (gen_dark, 66)}


def generate(mood, seconds, out_path, seed=None, bpm=None):
    fn, default_bpm = GENERATORS[mood]
    seconds = max(seconds, 1.0) + 1.0
    T = Track(seconds, bpm or default_bpm, seed if seed is not None else random.randint(0, 10**6))
    bars = int(np.ceil(seconds / (T.beat * 4))) + 1
    post = fn(T, bars)
    x = np.tanh(T.buf * 1.2) / np.tanh(1.2)
    peak = float(np.max(np.abs(x))) or 1.0
    x = (x / peak * 0.89 * 32767).astype(np.int16)
    raw = out_path + ".raw.wav"
    with wave.open(raw, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(x.tobytes())
    run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-af", post + ",loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", out_path])
    os.remove(raw)
    return out_path


# ---------------------------------------------------------------- library
def find_library_track(music_dir, mood, pick_random):
    if not music_dir or not os.path.isdir(music_dir):
        return None
    files = [os.path.join(root, n) for root, _, names in os.walk(music_dir)
             for n in names if n.lower().endswith(AUDIO_EXT)]
    if mood:
        files = [f for f in files if mood in os.path.relpath(f, music_dir).lower()]
    if not files:
        return None
    files.sort()
    return random.choice(files) if pick_random else files[0]


# ---------------------------------------------------------------- mix
def mix(video, music, out, duration, keep_audio, volume, fade_in, fade_out, duck, loop_music):
    fade_in = min(fade_in, duration / 3)
    fade_out = min(fade_out, duration / 3)
    m_chain = (f"[1:a]atrim=0:{duration:.3f},asetpts=PTS-STARTPTS,"
               f"aformat=sample_rates=48000:channel_layouts=stereo,volume={volume},"
               f"afade=t=in:st=0:d={fade_in:.2f},afade=t=out:st={max(0, duration - fade_out):.3f}:d={fade_out:.2f}[m]")
    if keep_audio:
        parts = [m_chain, "[0:a]aformat=sample_rates=48000:channel_layouts=stereo[o]"]
        if duck:
            parts += ["[o]asplit=2[o1][sc]",
                      "[m][sc]sidechaincompress=threshold=0.04:ratio=8:attack=30:release=400[md]",
                      "[o1][md]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]"]
        else:
            parts += ["[o][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]"]
    else:
        parts = [m_chain, "[m]alimiter=limit=0.95[a]"]
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", video]
    if loop_music:
        cmd += ["-stream_loop", "-1"]
    cmd += ["-i", music, "-filter_complex", ";".join(parts),
            "-map", "0:v:0?", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
            "-t", f"{duration:.3f}", "-movflags", "+faststart", out]
    run(cmd)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video", nargs="?", help="input video (omit with --generate-only)")
    ap.add_argument("-o", "--output", help="output path (default <video>_music.mp4)")
    ap.add_argument("--music", help="specific music file")
    ap.add_argument("--music-dir", default="assets/music", help="local music library folder")
    ap.add_argument("--mood", choices=MOODS, help="mood for library match / generated track")
    ap.add_argument("--random", action="store_true", help="pick a random library track")
    ap.add_argument("--generate", action="store_true", help="force procedural track, skip library")
    ap.add_argument("--replace", action="store_true", help="drop the video's original audio")
    ap.add_argument("--music-volume", type=float, help="default 0.25 with original audio, 0.85 otherwise")
    ap.add_argument("--fade-in", type=float, default=1.5)
    ap.add_argument("--fade-out", type=float, default=2.5)
    ap.add_argument("--duck", action="store_true", help="lower music while original audio (voice) plays")
    ap.add_argument("--bpm", type=float)
    ap.add_argument("--seed", type=int)
    ap.add_argument("--generate-only", metavar="OUT.wav", help="only write a generated track")
    ap.add_argument("--duration", type=float, help="length for --generate-only (seconds)")
    a = ap.parse_args()

    if a.generate_only:
        if not a.duration:
            sys.exit("--generate-only needs --duration")
        generate(a.mood or "ambient", a.duration, a.generate_only, a.seed, a.bpm)
        print(json.dumps({"generated": a.generate_only, "mood": a.mood or "ambient", "duration": a.duration}))
        return

    if not a.video or not os.path.isfile(a.video):
        sys.exit("Video file not found: %s" % a.video)
    duration, has_audio, _ = probe(a.video)
    if duration <= 0:
        sys.exit("Could not read video duration")
    keep_audio = has_audio and not a.replace
    volume = a.music_volume if a.music_volume is not None else (0.25 if keep_audio else 0.85)
    out = a.output or os.path.splitext(a.video)[0] + "_music.mp4"

    tmpdir = tempfile.mkdtemp(prefix="music_")
    source, kind, loop = None, None, True
    if a.music:
        if not os.path.isfile(a.music):
            sys.exit("Music file not found: %s" % a.music)
        source, kind = a.music, "file"
    elif not a.generate:
        lib = find_library_track(a.music_dir, a.mood, a.random)
        if lib:
            source, kind = lib, "library"
    if not source:
        mood = a.mood or "ambient"
        source = generate(mood, duration, os.path.join(tmpdir, f"{mood}.wav"), a.seed, a.bpm)
        kind, loop = f"generated:{mood}", False

    try:
        mix(a.video, source, out, duration, keep_audio, volume, a.fade_in, a.fade_out, a.duck and keep_audio, loop)
    finally:
        shutil.rmtree(tmpdir, ignore_errors=True)
    if kind.startswith("generated"):
        source = None  # temp file removed; re-create with --generate-only + same --seed if needed
    print(json.dumps({"output": out, "duration": round(duration, 2), "music_source": kind, "music": source,
                      "original_audio_kept": keep_audio, "music_volume": volume, "ducking": a.duck and keep_audio},
                     ensure_ascii=False))


if __name__ == "__main__":
    main()
