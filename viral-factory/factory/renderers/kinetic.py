"""Motivation / quote videos: kinetic typography over a moving gradient, free voice-over.

Short (9:16, 20-60 s) or long (16:9, several minutes made of many lines).
"""
from __future__ import annotations

import math
import random
import shutil
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

from . import common as C

NAME = "kinetic"
TITLE = "Motivation / kinetic text + voice"
SCHEMA = """params for style "kinetic" (voice-over + animated words):
  lines: list of 6-14 lines for a short, 60-140 lines for a long video; each line max 14 words,
         spoken by the narrator one after another, together they tell ONE story or argument
         with a strong hook in line 1 and a payoff in the last line
  emphasis: list of 3-10 single words from the lines to color with the accent
  palette: two hex colors for the moving background gradient (dark, moody)
  accent: hex color for emphasized words
  particles: true/false (floating dust)
  end_text: optional last card, e.g. "Save this for hard days"
  voice_rate: "-10%" … "+10%" speaking speed"""


def example_params() -> dict:
    return {"lines": ["Nobody is coming to save you.", "And that is the best news you will hear today.",
                      "Because it means the power was always yours."],
            "emphasis": ["Nobody", "power", "yours"], "palette": ["#0b0f1a", "#2a0f2e"],
            "accent": "#ffcc33", "particles": True, "end_text": "", "voice_rate": "-5%"}


def _gradient(w, h, c1, c2, angle) -> Image.Image:
    x = np.linspace(-1, 1, w)[None, :]
    y = np.linspace(-1, 1, h)[:, None]
    t = (x * math.cos(angle) + y * math.sin(angle)) * 0.5 + 0.5
    t = np.clip(t, 0, 1)[..., None]
    a, b = np.array(c1, float), np.array(c2, float)
    arr = (a * (1 - t) + b * t)
    # vignette
    v = 1 - 0.55 * np.clip(x ** 2 + y ** 2, 0, 1.6)[..., None] / 1.6
    return Image.fromarray(np.clip(arr * v, 0, 255).astype(np.uint8), "RGB")


def _layout(line: str, W: int, H: int, size: int, draw) -> list[tuple[str, float, float]]:
    fnt = C.font(size)
    rows = C.wrap(line, fnt, int(W * 0.84), draw)
    total_h = len(rows) * size * 1.2
    y = H / 2 - total_h / 2
    out = []
    for row in rows:
        words = row.split()
        widths = [draw.textlength(w, font=fnt) for w in words]
        space = draw.textlength(" ", font=fnt)
        x = W / 2 - (sum(widths) + space * (len(words) - 1)) / 2
        for w, ww in zip(words, widths):
            out.append((w, x, y))
            x += ww + space
        y += size * 1.2
    return out


def render(spec: dict, out: Path, ctx: dict) -> Path:
    p = {**example_params(), **(spec.get("params") or {})}
    lines = [str(x).strip() for x in p.get("lines", []) if str(x).strip()]
    if not lines:
        raise ValueError("kinetic: params.lines is empty")
    fmt = spec.get("format", "short")
    W, H = C.frame_size(fmt, ctx.get("quality", "1080"))
    fps = 30 if fmt == "short" else 24
    tmp = out.parent / (out.stem + "_tmp")
    voice = ctx.get("voice", "")
    timeline, audio, voiced = C.narrate(lines, voice, tmp, gap=0.25 if fmt == "short" else 0.45)
    end_text = str(p.get("end_text") or "")
    dur = timeline[-1][0] + timeline[-1][1] + (2.2 if end_text else 0.8)
    audio = audio[: int(dur * C.SR)] if len(audio) > dur * C.SR else np.pad(audio, (0, int(dur * C.SR) - len(audio)))
    audio += C.pad(dur, root=98.0, vol=0.05 if voiced else 0.09, seed=len(lines))

    c1, c2 = [C.hex_rgb(c, (20, 20, 30)) for c in (p.get("palette") or ["#0b0f1a", "#2a0f2e"])[:2]]
    grads = [_gradient(W, H, c1, c2, a) for a in (0.6, 2.2, 3.9)]
    accent = C.hex_rgb(p.get("accent", "#ffcc33"), (255, 204, 51))
    emph = {w.lower().strip(".,!?;:'\"") for w in p.get("emphasis", [])}
    rng = random.Random(len(lines))
    dust = [[rng.random() * W, rng.random() * H, rng.uniform(1, 3.5), rng.uniform(8, 30)] for _ in range(70)]
    size = int(min(W, H) * (0.085 if fmt == "short" else 0.07))
    scratch = ImageDraw.Draw(Image.new("RGB", (8, 8)))
    layouts = [_layout(l, W, H, size, scratch) for l in lines]
    word_times = []
    for (start, d), lay in zip(timeline, layouts):
        n = len(lay)
        word_times.append([start + d * 0.85 * i / max(1, n) for i in range(n)])

    raw = out.with_suffix(".silent.mp4")
    wr = C.FrameWriter(raw, W, H, fps)
    fnt = C.font(size)
    cur = 0
    for f in range(int(dur * fps)):
        t = f / fps
        ph = (t / 9.0) % 3
        i0 = int(ph)
        frame = Image.blend(grads[i0], grads[(i0 + 1) % 3], ph - i0)
        d = ImageDraw.Draw(frame)
        if p.get("particles", True):
            for pt in dust:
                y = (pt[1] - t * pt[3]) % H
                x = pt[0] + math.sin(t * 0.4 + pt[1]) * 12
                a = int(90 + 60 * math.sin(t + pt[0]))
                d.ellipse([x - pt[2], y - pt[2], x + pt[2], y + pt[2]], fill=(a, a, a))
        while cur + 1 < len(timeline) and t >= timeline[cur + 1][0] - 0.12:
            cur += 1
        start, ld = timeline[cur]
        line_end = start + ld + 0.15
        if t <= line_end + 0.2 and not (end_text and t > dur - 2.2):
            out_a = 1 - C.clamp((t - line_end) / 0.2, 0, 1)
            for (w, x, y), wt in zip(layouts[cur], word_times[cur]):
                k = C.ease_out((t - wt) / 0.22)
                if k <= 0:
                    continue
                key = w.lower().strip(".,!?;:'\"")
                base = accent if key in emph else (255, 255, 255)
                a = k * out_a
                col = tuple(int(c * a) for c in base)
                d.text((x, y + (1 - k) * size * 0.35), w, font=fnt, fill=col,
                       stroke_width=max(2, size // 22), stroke_fill=(0, 0, 0))
        if end_text and t > dur - 2.2:
            k = C.ease_out((t - (dur - 2.2)) / 0.4)
            C.draw_text_block(d, end_text, W / 2, H * 0.44, W * 0.84, int(size * 0.8),
                              fill=tuple(int(c * k) for c in accent), stroke=4)
        wr.write(frame)
    wr.close()
    shutil.rmtree(tmp, ignore_errors=True)
    return C.finish(raw, audio, out)
