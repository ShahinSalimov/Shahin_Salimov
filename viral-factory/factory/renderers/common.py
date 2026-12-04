"""Shared render helpers: ffmpeg frame pipe, fonts, synthesized audio, free TTS, muxing."""
from __future__ import annotations

import asyncio
import colorsys
import math
import shutil
import subprocess
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

SR = 44100

# ---------------------------------------------------------------- sizes
def frame_size(fmt: str, quality: str = "1080") -> tuple[int, int]:
    """short → vertical 9:16, long → horizontal 16:9."""
    base = 1080 if str(quality) == "1080" else 720
    long_side = base * 16 // 9
    return (base, long_side) if fmt == "short" else (long_side, base)


# ---------------------------------------------------------------- video writer
class FrameWriter:
    """Pipes raw RGB frames into ffmpeg (H.264, yuv420p, faststart)."""

    def __init__(self, path: Path, w: int, h: int, fps: int = 30):
        self.path = Path(path)
        self.w, self.h, self.fps = w, h, fps
        self.frames = 0
        self.proc = subprocess.Popen(
            ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
             "-s", f"{w}x{h}", "-r", str(fps), "-i", "-", "-c:v", "libx264", "-preset", "veryfast",
             "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(self.path)],
            stdin=subprocess.PIPE,
        )

    def write(self, img) -> None:
        if isinstance(img, Image.Image):
            if img.mode != "RGB":
                img = img.convert("RGB")
            data = img.tobytes()
        else:
            data = np.ascontiguousarray(img, dtype=np.uint8).tobytes()
        self.proc.stdin.write(data)
        self.frames += 1

    def close(self) -> None:
        self.proc.stdin.close()
        if self.proc.wait() != 0:
            raise RuntimeError("ffmpeg video encode failed")


# ---------------------------------------------------------------- fonts
_FONT_CANDIDATES = {
    "bold": ["DejaVuSans-Bold.ttf", "Inter-Bold.otf", "arialbd.ttf", "Arial Bold.ttf",
             "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
             "/System/Library/Fonts/Supplemental/Arial Bold.ttf", "C:/Windows/Fonts/arialbd.ttf"],
    "regular": ["DejaVuSans.ttf", "Inter-Regular.otf", "arial.ttf",
                "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
                "/System/Library/Fonts/Supplemental/Arial.ttf", "C:/Windows/Fonts/arial.ttf"],
    "mono": ["DejaVuSansMono-Bold.ttf", "consolab.ttf",
             "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",
             "/System/Library/Fonts/Menlo.ttc", "C:/Windows/Fonts/consolab.ttf"],
}
_font_cache: dict = {}


def font(size: int, kind: str = "bold") -> ImageFont.FreeTypeFont:
    key = (size, kind)
    if key not in _font_cache:
        for cand in _FONT_CANDIDATES[kind]:
            try:
                _font_cache[key] = ImageFont.truetype(cand, size)
                break
            except OSError:
                continue
        else:
            _font_cache[key] = ImageFont.load_default(size)
    return _font_cache[key]


def wrap(text: str, fnt, max_w: int, draw: ImageDraw.ImageDraw) -> list[str]:
    lines, cur = [], ""
    for word in text.split():
        trial = f"{cur} {word}".strip()
        if draw.textlength(trial, font=fnt) <= max_w or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = word
    if cur:
        lines.append(cur)
    return lines


def draw_text_block(draw, text, cx, y, max_w, size, fill="white", kind="bold",
                    stroke=0, stroke_fill="black", spacing=1.15) -> int:
    """Centered wrapped text; returns the y below the block."""
    fnt = font(size, kind)
    for line in wrap(text, fnt, max_w, draw):
        w = draw.textlength(line, font=fnt)
        draw.text((cx - w / 2, y), line, font=fnt, fill=fill,
                  stroke_width=stroke, stroke_fill=stroke_fill)
        y += int(size * spacing)
    return y


def hex_rgb(h: str, default=(255, 255, 255)) -> tuple[int, int, int]:
    try:
        h = h.lstrip("#")
        return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
    except (ValueError, AttributeError, IndexError):
        return default


def hsv(h: float, s: float = 0.85, v: float = 1.0) -> tuple[int, int, int]:
    r, g, b = colorsys.hsv_to_rgb(h % 1.0, s, v)
    return int(r * 255), int(g * 255), int(b * 255)


def ease_out(t: float) -> float:
    t = min(max(t, 0.0), 1.0)
    return 1 - (1 - t) ** 3


def ease_back(t: float) -> float:
    t = min(max(t, 0.0), 1.0)
    c = 1.70158
    return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2


# ---------------------------------------------------------------- audio
def silence(seconds: float) -> np.ndarray:
    return np.zeros(int(seconds * SR), dtype=np.float32)


def tone(freq: float, dur: float = 0.12, vol: float = 0.25, kind: str = "pluck") -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    if kind == "pluck":
        env = np.exp(-t * 28)
        sig = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(4 * np.pi * freq * t)
    elif kind == "square":  # 8-bit blip
        env = np.exp(-t * 18)
        sig = np.sign(np.sin(2 * np.pi * freq * t)) * 0.6
    else:
        env = np.exp(-t * 10)
        sig = np.sin(2 * np.pi * freq * t)
    return (sig * env * vol).astype(np.float32)


def pad(seconds: float, root: float = 110.0, vol: float = 0.06, seed: int = 0) -> np.ndarray:
    """Soft ambient drone (original, synthesized) as a background bed."""
    rng = np.random.default_rng(seed)
    n = int(seconds * SR)
    t = np.arange(n) / SR
    out = np.zeros(n, dtype=np.float32)
    for ratio in (1, 1.5, 2, 2.5 if rng.random() > .5 else 3):
        lfo = 0.6 + 0.4 * np.sin(2 * np.pi * t / (7 + rng.random() * 6) + rng.random() * 6)
        out += (np.sin(2 * np.pi * root * ratio * t) * lfo).astype(np.float32)
    fade = np.minimum(1, np.minimum(t / 2, (seconds - t) / 2)).astype(np.float32)
    return out / 4 * vol * fade


def mix_at(track: np.ndarray, clip: np.ndarray, at_s: float, gain: float = 1.0) -> None:
    i = int(at_s * SR)
    if i >= len(track):
        return
    j = min(len(track), i + len(clip))
    track[i:j] += clip[: j - i] * gain


def write_wav(path: Path, samples: np.ndarray) -> None:
    peak = float(np.max(np.abs(samples))) if samples.size else 0
    if peak > 0.98:
        samples = samples / peak * 0.98
    data = (samples * 32767).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())


def read_audio(path: Path) -> np.ndarray:
    """Decode any audio file to mono float32 at SR via ffmpeg."""
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(path), "-f", "f32le",
                          "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


# ---------------------------------------------------------------- free TTS (Microsoft Edge voices)
def tts(text: str, voice: str, out: Path, rate: str = "+0%") -> Path | None:
    """Returns an mp3 path, or None when no voice is set / edge-tts is unreachable."""
    if not voice or not text.strip():
        return None
    try:
        import edge_tts
    except ImportError:
        return None

    async def _go():
        await edge_tts.Communicate(text, voice, rate=rate).save(str(out))

    try:
        asyncio.run(_go())
        return out if out.exists() and out.stat().st_size > 0 else None
    except Exception:  # network blocked, voice name wrong, etc. → render without voice
        return None


def mux(video: Path, audio_wav: Path, out: Path) -> None:
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(video), "-i", str(audio_wav),
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest",
                    "-movflags", "+faststart", str(out)], check=True)


def finish(silent_video: Path, audio: np.ndarray, out: Path) -> Path:
    wav = silent_video.with_suffix(".wav")
    write_wav(wav, audio)
    mux(silent_video, wav, out)
    silent_video.unlink(missing_ok=True)
    wav.unlink(missing_ok=True)
    return out


def thumbnail(video: Path, out: Path, at: float = 1.0) -> None:
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(at), "-i", str(video),
                    "-frames:v", "1", "-q:v", "3", str(out)], check=False)


def has_ffmpeg() -> bool:
    return bool(shutil.which("ffmpeg") and shutil.which("ffprobe"))


def clamp(x, lo, hi):
    return max(lo, min(hi, x))


def lerp(a, b, t):
    return a + (b - a) * t


def angle_diff(a: float, b: float) -> float:
    return (a - b + math.pi) % (2 * math.pi) - math.pi


# ---------------------------------------------------------------- narration timeline
def narrate(texts: list[str], voice: str, tmp: Path, gap: float = 0.35,
            min_dur: float = 1.6, words_per_s: float = 2.6) -> tuple[list[tuple[float, float]], np.ndarray, bool]:
    """Voices each text (free edge-tts). Returns [(start, duration)], audio, voiced?

    When TTS is unavailable the timing falls back to reading speed and the audio is silent.
    """
    tmp.mkdir(parents=True, exist_ok=True)
    clips, voiced = [], False
    for i, txt in enumerate(texts):
        mp3 = tts(txt, voice, tmp / f"line_{i:03d}.mp3") if voice else None
        if mp3:
            clip = read_audio(mp3)
            voiced = True
        else:
            clip = silence(max(min_dur, len(txt.split()) / words_per_s + 0.4))
        clips.append(clip)
    timeline, t = [], 0.6
    for clip in clips:
        d = max(min_dur, len(clip) / SR)
        timeline.append((t, d))
        t += d + gap
    audio = silence(t + 1.5)
    for (start, _), clip in zip(timeline, clips):
        mix_at(audio, clip, start)
    return timeline, audio, voiced
