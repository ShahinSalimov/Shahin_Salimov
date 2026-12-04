"""8-bit / pixel-art explainers ("How does X work?") with narration and a chiptune bed.

Frames are drawn at low resolution and upscaled with nearest-neighbour → real pixel look.
"""
from __future__ import annotations

import math
import random
import shutil
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

from . import common as C

NAME = "explainer"
TITLE = "8-bit explainer (how things work)"
ICONS = ["gear", "bolt", "fire", "drop", "wind", "bulb", "arrow", "wave", "magnet", "chip", "eye",
         "film", "piston", "wheel", "sun", "heart", "clock", "rocket"]
SCHEMA = f"""params for style "explainer" (pixel-art step-by-step explanation + voice):
  topic: what is explained, e.g. "How a film projector works"
  hook: first spoken line, a surprising question or fact (max 16 words)
  steps: list of steps (short: 4-7, long: 20-60); each step is
         {{"heading": "2-4 WORDS", "text": "one or two spoken sentences (max 30 words)", "icon": one of {ICONS}}}
         steps must explain the mechanism in the correct physical order, factually accurate
  outro: last spoken line (payoff or question to the viewer)
  palette: 4 hex colors, retro console feeling, first one dark (background)"""


def example_params() -> dict:
    return {"topic": "How a film projector works", "hook": "A movie is a lie your brain agrees to believe.",
            "steps": [{"heading": "THE LAMP", "text": "A very bright lamp shines through the film.", "icon": "bulb"},
                      {"heading": "THE SHUTTER", "text": "A spinning shutter blocks the light while the film moves.", "icon": "gear"},
                      {"heading": "24 FRAMES", "text": "Twenty-four still pictures a second feel like motion.", "icon": "film"}],
            "outro": "Your brain fills the gaps. That is cinema.",
            "palette": ["#0f0f23", "#ffcc00", "#00e5ff", "#ff4d6d"]}


def _icon(d: ImageDraw.ImageDraw, kind: str, cx: float, cy: float, r: float, t: float, cols) -> None:
    a, b, c = cols
    if kind in ("gear", "wheel", "clock"):
        rot = t * (2 if kind == "gear" else 1)
        teeth = 8 if kind == "gear" else 12
        for i in range(teeth):
            ang = rot + i * 2 * math.pi / teeth
            x, y = cx + math.cos(ang) * r, cy + math.sin(ang) * r
            d.rectangle([x - r * .18, y - r * .18, x + r * .18, y + r * .18], fill=a)
        d.ellipse([cx - r * .8, cy - r * .8, cx + r * .8, cy + r * .8], fill=a)
        d.ellipse([cx - r * .3, cy - r * .3, cx + r * .3, cy + r * .3], fill=c)
        if kind == "clock":
            d.line([cx, cy, cx + math.cos(t * 3) * r * .7, cy + math.sin(t * 3) * r * .7], fill=b, width=3)
    elif kind in ("bolt", "chip"):
        on = int(t * 4) % 2 == 0
        if kind == "bolt":
            pts = [(cx + r * .2, cy - r), (cx - r * .5, cy + r * .1), (cx, cy + r * .1), (cx - r * .2, cy + r),
                   (cx + r * .5, cy - r * .1), (cx, cy - r * .1)]
            d.polygon(pts, fill=a if on else b)
        else:
            d.rectangle([cx - r * .6, cy - r * .6, cx + r * .6, cy + r * .6], fill=a)
            for i in range(4):
                o = -r * .45 + i * r * .3
                for s in (-1, 1):
                    d.line([cx + o, cy + s * r * .6, cx + o, cy + s * r], fill=b if on else c, width=3)
                    d.line([cx + s * r * .6, cy + o, cx + s * r, cy + o], fill=b if on else c, width=3)
    elif kind in ("fire", "sun", "bulb", "rocket"):
        flick = 1 + 0.12 * math.sin(t * 13)
        if kind == "sun":
            for i in range(12):
                ang = t + i * math.pi / 6
                d.line([cx + math.cos(ang) * r * .7, cy + math.sin(ang) * r * .7,
                        cx + math.cos(ang) * r * flick, cy + math.sin(ang) * r * flick], fill=b, width=4)
            d.ellipse([cx - r * .55, cy - r * .55, cx + r * .55, cy + r * .55], fill=a)
        elif kind == "bulb":
            d.ellipse([cx - r * .6 * flick, cy - r * .8, cx + r * .6 * flick, cy + r * .3], fill=a)
            d.rectangle([cx - r * .25, cy + r * .3, cx + r * .25, cy + r * .7], fill=c)
        elif kind == "rocket":
            y = cy + math.sin(t * 3) * r * .1
            d.polygon([(cx, y - r), (cx - r * .35, y + r * .4), (cx + r * .35, y + r * .4)], fill=c)
            d.polygon([(cx - r * .2, y + r * .4), (cx + r * .2, y + r * .4), (cx, y + r * flick)], fill=a)
        else:
            d.polygon([(cx, cy - r * flick), (cx - r * .6, cy + r * .6), (cx + r * .6, cy + r * .6)], fill=c)
            d.polygon([(cx, cy - r * .4 * flick), (cx - r * .35, cy + r * .6), (cx + r * .35, cy + r * .6)], fill=a)
    elif kind in ("drop", "wave", "wind"):
        for i in range(3):
            y = cy - r * .5 + i * r * .5
            pts = [(cx - r + k * r / 6, y + math.sin(t * 4 + k * .9 + i) * r * .15) for k in range(13)]
            d.line(pts, fill=[a, b, c][i], width=4)
        if kind == "drop":
            d.ellipse([cx - r * .3, cy - r * .9 + (t * 60 % (r * 1.2)), cx + r * .3, cy - r * .3 + (t * 60 % (r * 1.2))], fill=b)
    elif kind == "magnet":
        d.arc([cx - r * .7, cy - r * .7, cx + r * .7, cy + r * .7], 0, 180, fill=c, width=int(r * .35))
        d.rectangle([cx - r * .7, cy - r * .5, cx - r * .35, cy], fill=a)
        d.rectangle([cx + r * .35, cy - r * .5, cx + r * .7, cy], fill=b)
    elif kind == "eye":
        d.ellipse([cx - r, cy - r * .5, cx + r, cy + r * .5], fill=a)
        px = cx + math.sin(t * 1.5) * r * .35
        d.ellipse([px - r * .3, cy - r * .3, px + r * .3, cy + r * .3], fill=c)
    elif kind == "heart":
        k = 1 + 0.1 * abs(math.sin(t * 5))
        d.ellipse([cx - r * .8 * k, cy - r * .6 * k, cx, cy + r * .1], fill=c)
        d.ellipse([cx, cy - r * .6 * k, cx + r * .8 * k, cy + r * .1], fill=c)
        d.polygon([(cx - r * .78 * k, cy - r * .1), (cx + r * .78 * k, cy - r * .1), (cx, cy + r * .9 * k)], fill=c)
    elif kind in ("film", "piston"):
        off = (t * r) % (r * .5)
        if kind == "film":
            d.rectangle([cx - r, cy - r * .55, cx + r, cy + r * .55], fill=c)
            for i in range(-3, 5):
                x = cx - r + i * r * .5 + off
                if cx - r <= x <= cx + r - r * .2:
                    d.rectangle([x, cy - r * .5, x + r * .2, cy - r * .38], fill=a)
                    d.rectangle([x, cy + r * .38, x + r * .2, cy + r * .5], fill=a)
            d.rectangle([cx - r * .4, cy - r * .3, cx + r * .4, cy + r * .3], fill=b)
        else:
            y = cy + math.sin(t * 5) * r * .4
            d.rectangle([cx - r * .5, cy - r, cx + r * .5, cy + r], outline=c, width=4)
            d.rectangle([cx - r * .45, y - r * .2, cx + r * .45, y + r * .2], fill=a)
            d.line([cx, y, cx, cy + r * 1.3], fill=b, width=5)
    else:  # arrow
        x = cx + math.sin(t * 3) * r * .2
        d.polygon([(x + r, cy), (x, cy - r * .6), (x, cy - r * .25), (x - r, cy - r * .25),
                   (x - r, cy + r * .25), (x, cy + r * .25), (x, cy + r * .6)], fill=a)


def _chiptune(dur: float, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    out = C.silence(dur)
    roots = [220.0, 174.6, 196.0, 261.6]
    step = 0.18
    n = int(dur / step)
    for i in range(n):
        root = roots[(i // 16) % 4]
        f = root * [1, 1.25, 1.5, 2][int(rng.integers(0, 4)) if i % 4 else 0]
        C.mix_at(out, C.tone(f, 0.14, 0.05, "square"), i * step)
        if i % 8 == 0:
            C.mix_at(out, C.tone(root / 2, 0.3, 0.07, "square"), i * step)
    return out


def render(spec: dict, out: Path, ctx: dict) -> Path:
    p = {**example_params(), **(spec.get("params") or {})}
    fmt = spec.get("format", "short")
    W, H = C.frame_size(fmt, ctx.get("quality", "1080"))
    px = 4 if fmt == "short" else 5            # pixel size
    w, h = W // px, H // px
    fps = 24 if fmt == "long" else 30
    pal = [C.hex_rgb(c) for c in (p.get("palette") or [])][:4]
    while len(pal) < 4:
        pal.append([(15, 15, 35), (255, 204, 0), (0, 229, 255), (255, 77, 109)][len(pal)])
    bg, a, b, c = pal
    steps = [s for s in p.get("steps", []) if isinstance(s, dict)]
    segs = [{"heading": str(p.get("topic", "")).upper(), "text": str(p.get("hook", "")), "icon": "eye"}]
    segs += [{"heading": str(s.get("heading", "")).upper()[:22], "text": str(s.get("text", "")),
              "icon": s.get("icon") if s.get("icon") in ICONS else "gear"} for s in steps]
    if p.get("outro"):
        segs.append({"heading": "", "text": str(p["outro"]), "icon": "heart"})
    segs = [s for s in segs if s["text"].strip()]
    tmp = out.parent / (out.stem + "_tmp")
    timeline, voice_audio, voiced = C.narrate([s["text"] for s in segs], ctx.get("voice", ""), tmp, gap=0.4)
    dur = timeline[-1][0] + timeline[-1][1] + 1.0
    audio = np.zeros(int(dur * C.SR), np.float32)
    audio[: min(len(audio), len(voice_audio))] += voice_audio[: len(audio)]
    audio += _chiptune(dur, len(segs)) * (0.6 if voiced else 1.2)

    rng = random.Random(7)
    stars = [(rng.randrange(w), rng.randrange(h), rng.random()) for _ in range(90)]
    big, small = C.font(max(10, w // 11), "mono"), C.font(max(7, w // (20 if fmt == "short" else 34)), "mono")
    raw = out.with_suffix(".silent.mp4")
    wr = C.FrameWriter(raw, W, H, fps)
    cur = 0
    for f in range(int(dur * fps)):
        t = f / fps
        while cur + 1 < len(timeline) and t >= timeline[cur + 1][0] - 0.1:
            cur += 1
        seg, (start, sd) = segs[cur], timeline[cur]
        img = Image.new("RGB", (w, h), bg)
        d = ImageDraw.Draw(img)
        for x, y, z in stars:
            yy = (y + t * 6 * (0.3 + z)) % h
            d.point((x, yy), fill=tuple(int(v * (0.3 + 0.5 * z)) for v in (c if z > .7 else (200, 200, 220))))
        if seg["heading"]:
            hw = d.textlength(seg["heading"], font=big)
            d.text(((w - hw) / 2, h * (0.12 if fmt == "short" else 0.08)), seg["heading"], font=big, fill=a)
        k = C.ease_back((t - start) / 0.5)
        r = (min(w, h) * (0.22 if fmt == "short" else 0.17)) * max(0.05, k)
        icx, icy = (w / 2, h * 0.4) if fmt == "short" else (w * 0.27, h * 0.52)
        _icon(d, seg["icon"], icx, icy, r, t, (a, b, c))
        prog = C.clamp((t - start) / max(0.5, sd * 0.85), 0, 1)
        shown = seg["text"][: int(len(seg["text"]) * prog)]
        box_w = w * (0.86 if fmt == "short" else 0.44)
        lines = C.wrap(shown, small, int(box_w), d)
        y = h * 0.62 if fmt == "short" else h * 0.3
        x0 = (w - box_w) / 2 if fmt == "short" else w * 0.5
        for ln in lines:
            d.text((x0, y), ln, font=small, fill=(240, 240, 240))
            y += small.size * 1.35
        if int(t * 3) % 2 == 0 and prog < 1:
            d.rectangle([x0, y, x0 + small.size * .5, y + small.size], fill=b)
        # progress bar
        total_prog = (cur + prog) / len(segs)
        d.rectangle([0, h - 3, w * total_prog, h], fill=b)
        wr.write(img.resize((W, H), Image.NEAREST))
    wr.close()
    shutil.rmtree(tmp, ignore_errors=True)
    return C.finish(raw, audio, out)
