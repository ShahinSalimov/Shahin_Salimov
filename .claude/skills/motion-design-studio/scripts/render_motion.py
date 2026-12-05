#!/usr/bin/env python3
"""Programmatic motion graphics rendered with Pillow + FFmpeg.

Presets:
  title_card       animated title (word mask-reveal), accent line, subtitle, optional logo
  lower_third      name + role bar that wipes in/out (use --transparent for an overlay)
  kinetic_quote    words pop in one by one; wrap words in *asterisks* for accent color
  wipe_transition  layered color wipe; fully covers frame at the midpoint.
                   --clip-a/--clip-b joins two clips with the wipe over the cut.
"""
import argparse
import json
import math
import os
import shutil
import subprocess
import sys
import tempfile
import time

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

# ------------------------------------------------------------------ fonts
FONTS = {
    "bold": ["/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf",
             "/usr/share/fonts/opentype/inter/Inter-Bold.otf",
             "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
             "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
             "C:/Windows/Fonts/arialbd.ttf"],
    "regular": ["/usr/share/fonts/opentype/inter/Inter-Medium.otf",
                "/usr/share/fonts/opentype/inter/Inter-Regular.otf",
                "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
                "/System/Library/Fonts/Supplemental/Arial.ttf",
                "C:/Windows/Fonts/arial.ttf"],
}


def load_font(candidates, size):
    for p in candidates:
        if p and os.path.exists(p):
            return ImageFont.truetype(p, int(size))
    return ImageFont.load_default(int(size))


# ------------------------------------------------------------------ easing
def clamp(x):
    return 0.0 if x < 0 else 1.0 if x > 1 else x


EASE = {
    "linear": lambda t: t,
    "inCubic": lambda t: t ** 3,
    "outCubic": lambda t: 1 - (1 - t) ** 3,
    "inOutCubic": lambda t: 4 * t ** 3 if t < .5 else 1 - (-2 * t + 2) ** 3 / 2,
    "outQuint": lambda t: 1 - (1 - t) ** 5,
    "inOutQuint": lambda t: 16 * t ** 5 if t < .5 else 1 - (-2 * t + 2) ** 5 / 2,
    "outExpo": lambda t: 1.0 if t >= 1 else 1 - 2 ** (-10 * t),
    "outBack": lambda t: 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2,
}


def prog(t, start, dur, ease="outCubic"):
    if dur <= 0:
        return 1.0 if t >= start else 0.0
    return EASE[ease](clamp((t - start) / dur))


# ------------------------------------------------------------------ drawing helpers
def hex_rgba(h, alpha=255):
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(ch * 2 for ch in h)
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    a = int(h[6:8], 16) if len(h) == 8 else alpha
    return (r, g, b, a)


def text_sprite(text, font, fill, tracking=0.0):
    """RGBA sprite; transparent pixels carry the fill RGB so scaling/blur has no dark fringe."""
    asc, desc = font.getmetrics()
    w = (sum(font.getlength(ch) + tracking for ch in text) - tracking) if tracking else font.getlength(text)
    img = Image.new("RGBA", (int(math.ceil(w)) + 8, asc + desc + 8), fill[:3] + (0,))
    d = ImageDraw.Draw(img)
    if tracking:
        x = 4.0
        for ch in text:
            d.text((x, 4), ch, font=font, fill=fill)
            x += font.getlength(ch) + tracking
    else:
        d.text((4, 4), text, font=font, fill=fill)
    return img


def with_alpha(img, a):
    if a >= 0.999:
        return img
    out = img.copy()
    out.putalpha(out.getchannel("A").point([int(i * a) for i in range(256)]))
    return out


def comp(dst, src, x, y):
    x, y = int(round(x)), int(round(y))
    sx0, sy0, dx0, dy0 = max(0, -x), max(0, -y), max(0, x), max(0, y)
    w, h = min(src.width - sx0, dst.width - dx0), min(src.height - sy0, dst.height - dy0)
    if w > 0 and h > 0:
        dst.alpha_composite(src, dest=(dx0, dy0), source=(sx0, sy0, sx0 + w, sy0 + h))


def place(dst, spr, x, y, anchor="mm", alpha=1.0, scale=1.0, blur=0.0):
    if alpha <= 0.004 or scale <= 0.01:
        return
    s = spr
    if abs(scale - 1) > 0.002:
        s = s.resize((max(1, round(s.width * scale)), max(1, round(s.height * scale))), Image.BICUBIC)
    w0, h0, pad = s.width, s.height, 0
    if blur > 0.4:
        pad = int(blur * 3) + 1
        c = Image.new("RGBA", (w0 + 2 * pad, h0 + 2 * pad), s.getpixel((0, 0))[:3] + (0,))
        c.paste(s, (pad, pad))
        s = c.filter(ImageFilter.GaussianBlur(blur))
    s = with_alpha(s, alpha)
    ax = {"l": 0, "m": 0.5, "r": 1}[anchor[0]]
    ay = {"t": 0, "m": 0.5, "b": 1}[anchor[1]]
    comp(dst, s, x - ax * w0 - pad, y - ay * h0 - pad)


def clipped(dst, box, draw_fn):
    """Run draw_fn(layer, ox, oy) on a layer limited to box (x0, y0, x1, y1) = mask reveal."""
    x0, y0, x1, y1 = [int(round(v)) for v in box]
    if x1 <= x0 or y1 <= y0:
        return
    layer = Image.new("RGBA", (x1 - x0, y1 - y0), (0, 0, 0, 0))
    draw_fn(layer, -x0, -y0)
    comp(dst, layer, x0, y0)


def wrap(words, font, maxw):
    lines, cur = [], []
    for w in words:
        if not cur or font.getlength(" ".join(cur + [w])) <= maxw:
            cur.append(w)
        else:
            lines.append(cur)
            cur = [w]
    if cur:
        lines.append(cur)
    return lines


def fit_text(words, candidates, maxw, maxh, start, max_lines, line_gap=1.08):
    size = start
    while size > 14:
        f = load_font(candidates, size)
        lines = wrap(words, f, maxw)
        asc, desc = f.getmetrics()
        if (len(lines) <= max_lines and len(lines) * (asc + desc) * line_gap <= maxh
                and all(f.getlength(" ".join(l)) <= maxw for l in lines)):
            return f, lines
        size = int(size * 0.93)
    f = load_font(candidates, 14)
    return f, wrap(words, f, maxw)


# ------------------------------------------------------------------ background
class Background:
    def __init__(self, W, H, bg, accent, transparent, glow=True):
        self.W, self.H = W, H
        self.glow = None
        if transparent:
            self.base = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            return
        top = np.array(bg[:3], dtype=np.float32)
        grad = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]
        arr = top * (1 - grad) + top * 0.55 * grad
        self.base = Image.fromarray(np.ascontiguousarray(np.broadcast_to(arr, (H, W, 3))).astype(np.uint8)).convert("RGBA")
        if glow:
            g = int(max(W, H) * 0.9)
            small = Image.new("L", (g // 4, g // 4), 0)
            ImageDraw.Draw(small).ellipse((g // 16, g // 16, g // 4 - g // 16, g // 4 - g // 16), fill=255)
            mask = small.filter(ImageFilter.GaussianBlur(g // 28)).resize((g, g), Image.BICUBIC)
            self.glow = Image.new("RGBA", (g, g), accent[:3] + (0,))
            self.glow.putalpha(mask.point([int(i * 0.30) for i in range(256)]))

    def frame(self, t, dur):
        f = self.base.copy()
        if self.glow is not None:
            ph = t / max(dur, 0.1)
            cx = self.W * (0.5 + 0.22 * math.sin(2 * math.pi * (ph * 0.6 + 0.1)))
            cy = self.H * (0.42 + 0.12 * math.cos(2 * math.pi * ph * 0.4))
            comp(f, self.glow, cx - self.glow.width / 2, cy - self.glow.height / 2)
        return f


# ------------------------------------------------------------------ presets
class Ctx:
    def __init__(self, a, W, H):
        self.a, self.W, self.H = a, W, H
        self.bg, self.fg, self.accent = hex_rgba(a.bg), hex_rgba(a.fg), hex_rgba(a.accent)
        self.bold = ([a.font_bold] if a.font_bold else []) + FONTS["bold"]
        self.regular = ([a.font] if a.font else []) + FONTS["regular"]
        self.ease = a.easing
        self.vertical = H > W


def preset_title_card(c):
    a, W, H = c.a, c.W, c.H
    D = a.duration or 4.0
    words = (a.text or "Your Title Here").split()
    f, lines = fit_text(words, c.bold, W * 0.84, H * (0.42 if c.vertical else 0.5),
                        int(min(W, H) * 0.14), 4 if c.vertical else 3)
    asc, desc = f.getmetrics()
    lh = int((asc + desc) * 1.02)
    space = f.getlength(" ")
    sub_spr = None
    if a.subtitle:
        sf = load_font(c.regular, max(16, f.size * 0.34))
        sub_spr = text_sprite(a.subtitle, sf, c.fg, tracking=sf.size * 0.06)
    logo = None
    if a.logo:
        logo = Image.open(a.logo).convert("RGBA")
        target_h = H * (0.07 if c.vertical else 0.11)
        sc = target_h / logo.height
        logo = logo.resize((max(1, round(logo.width * sc)), max(1, round(target_h))), Image.LANCZOS)

    gap = f.size * 0.45
    block_h = len(lines) * lh + gap + 8 + (gap + sub_spr.height if sub_spr else 0) + (logo.height + gap if logo else 0)
    y = (H - block_h) / 2
    logo_y = None
    if logo:
        logo_y, y = y, y + logo.height + gap
    items, k = [], 0  # (sprite, x, line_top, index)
    for li, line in enumerate(lines):
        lw = sum(f.getlength(w) for w in line) + space * (len(line) - 1)
        x = (W - lw) / 2
        for w in line:
            items.append((text_sprite(w, f, c.fg), x - 4, y + li * lh, k))
            x += f.getlength(w) + space
            k += 1
    line_y = y + len(lines) * lh + gap * 0.6
    line_w = min(W * 0.28, max(f.getlength(" ".join(l)) for l in lines))
    sub_y = line_y + gap * 0.7
    stagger = min(0.08, 0.9 / max(1, k))
    t_words_end = 0.15 + k * stagger + 0.7

    def draw(fr, t):
        out = prog(t, D - 0.6, 0.6, "inCubic")
        ga = 1 - out
        if logo is not None:
            p = prog(t, 0.0, 0.8, "outBack")
            place(fr, logo, W / 2, logo_y + logo.height / 2 - out * 20, "mm", clamp(p) * ga, 0.75 + 0.25 * p)
        for li in range(len(lines)):
            top = y + li * lh

            def dl(layer, ox, oy, top=top):
                for s, x, lt, idx in items:
                    if lt != top:
                        continue
                    p = prog(t, 0.15 + idx * stagger, 0.75, c.ease)
                    dy = (1 - p) * lh * 0.9 - out * lh * 0.35
                    place(layer, s, x + ox, lt + oy + dy, "lt", ga, 1.0, blur=(1 - p) * 4)
            clipped(fr, (0, top - lh * 0.1, W, top + lh * 1.05), dl)
        p = prog(t, 0.35 + k * stagger * 0.6, 0.7, "outExpo")
        lw = line_w * p * (1 - out)
        if lw > 1:
            ImageDraw.Draw(fr).rounded_rectangle(
                (W / 2 - lw / 2, line_y, W / 2 + lw / 2, line_y + max(4, f.size * 0.06)), radius=3, fill=c.accent)
        if sub_spr is not None:
            p = prog(t, t_words_end - 0.35, 0.8, c.ease)
            place(fr, sub_spr, W / 2, sub_y + (1 - p) * 24 - out * 12, "mt", p * ga * 0.88)
    return D, draw


def preset_lower_third(c):
    a, W, H = c.a, c.W, c.H
    D = a.duration or 5.0
    base = min(W, H)
    nf = load_font(c.bold, base * (0.072 if c.vertical else 0.05))
    tf = load_font(c.regular, nf.size * 0.56)
    name = text_sprite(a.text or "Name Surname", nf, c.fg)
    role = text_sprite(a.subtitle or "Role / Title", tf, c.bg)
    pad = nf.size * 0.45
    bar_w = max(6, nf.size * 0.16)
    x0 = W * (0.07 if c.vertical else 0.055)
    y_name = H * (0.70 if c.vertical else 0.74)
    name_h = name.height + pad * 0.9
    role_h = role.height + pad * 0.5
    name_w = name.width + pad * 2
    role_w = role.width + pad * 1.6
    panel = c.bg[:3] + (int(255 * 0.88),)

    def draw(fr, t):
        out = prog(t, D - 0.8, 0.65, "inCubic")
        d = ImageDraw.Draw(fr)
        pb = prog(t, 0.0, 0.5, "outExpo") * (1 - prog(t, D - 0.35, 0.3, "inCubic"))
        total_h = name_h + role_h
        if pb > 0.01:
            d.rectangle((x0, y_name + total_h * (1 - pb) / 2, x0 + bar_w, y_name + total_h * (1 + pb) / 2), fill=c.accent)
        px = x0 + bar_w
        pn = prog(t, 0.25, 0.65, "outExpo") * (1 - out)
        if pn > 0.005:
            w = name_w * pn
            d.rectangle((px, y_name, px + w, y_name + name_h), fill=panel)
            pt = prog(t, 0.45, 0.6, c.ease)
            clipped(fr, (px, y_name, px + w, y_name + name_h),
                    lambda L, ox, oy: place(L, name, px + pad + ox - (1 - pt) * name_w * 0.5,
                                            y_name + name_h / 2 + oy, "lm", pt * (1 - out)))
        pr = prog(t, 0.6, 0.6, "outExpo") * (1 - prog(t, D - 0.95, 0.6, "inCubic"))
        if pr > 0.005:
            ry = y_name + name_h
            w = role_w * pr
            d.rectangle((px, ry, px + w, ry + role_h), fill=c.fg)
            pt = prog(t, 0.8, 0.6, c.ease)
            clipped(fr, (px, ry, px + w, ry + role_h),
                    lambda L, ox, oy: place(L, role, px + pad * 0.8 + ox - (1 - pt) * role_w * 0.4,
                                            ry + role_h / 2 + oy, "lm", pt))
    return D, draw


def preset_kinetic_quote(c):
    a, W, H = c.a, c.W, c.H
    raw = (a.text or "Make every *second* count").split()
    words = [w.strip("*") for w in raw]
    accent_flags = [w.startswith("*") or w.endswith("*") for w in raw]
    f, lines = fit_text(words, c.bold, W * 0.84, H * (0.62 if c.vertical else 0.66),
                        int(min(W, H) * 0.15), 6 if c.vertical else 4, line_gap=1.1)
    asc, desc = f.getmetrics()
    lh = int((asc + desc) * 1.06)
    space = f.getlength(" ")
    y = (H - len(lines) * lh) / 2
    items, k = [], 0
    for li, line in enumerate(lines):
        lw = sum(f.getlength(w) for w in line) + space * (len(line) - 1)
        x = (W - lw) / 2
        for w in line:
            col = c.accent if accent_flags[k] else c.fg
            items.append((text_sprite(w, f, col), x + f.getlength(w) / 2, y + li * lh + lh / 2, k,
                          accent_flags[k], f.getlength(w)))
            x += f.getlength(w) + space
            k += 1
    wt = a.word_time
    D = a.duration or (0.3 + k * wt + 1.8 + 0.5)
    pop = "outBack" if c.ease == "outCubic" else c.ease

    def draw(fr, t):
        out = prog(t, D - 0.5, 0.5, "inCubic")
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        for s, cx, cy, idx, acc, w in items:
            st = 0.3 + idx * wt
            p = prog(t, st, 0.5, pop)
            al = clamp((t - st) / 0.18)
            if acc:
                pu = prog(t, st + 0.2, 0.45, "outExpo")
                if pu > 0.01:
                    uh = max(5, f.size * 0.09)
                    ImageDraw.Draw(layer).rectangle(
                        (cx - w / 2, cy + lh * 0.36, cx - w / 2 + w * pu, cy + lh * 0.36 + uh),
                        fill=c.accent[:3] + (int(200 * (1 - out)),))
            place(layer, s, cx, cy - out * lh * 0.3, "mm", al * (1 - out), 0.6 + 0.4 * p, blur=(1 - clamp(p)) * 3)
        z = 1 + 0.05 * (t / D)
        if z > 1.001:
            zw, zh = int(W * z), int(H * z)
            l, tp = (zw - W) // 2, (zh - H) // 2
            layer = layer.resize((zw, zh), Image.BILINEAR).crop((l, tp, l + W, tp + H))
        fr.alpha_composite(layer)
    return D, draw


def preset_wipe_transition(c):
    a, W, H = c.a, c.W, c.H
    D = a.duration or 1.0
    cols = [c.accent, c.fg, c.bg]
    n = len(cols)
    ang = {"right": 0, "left": 180, "down": 90, "up": 270, "diag": 25}[a.direction]
    dx, dy = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    s = xx * dx + yy * dy
    s = (s - s.min()) / (s.max() - s.min())
    stag = D * 0.07
    in_dur = D * 0.45 - (n - 1) * stag
    colors = [np.array(col, dtype=np.uint8) for col in cols]

    def draw(fr, t):
        arr = np.array(fr)
        for i in range(n):
            lead = prog(t, i * stag, in_dur, "inOutCubic") * 1.02
            trail = prog(t, D * 0.55 + (n - 1 - i) * stag, in_dur, "inOutCubic") * 1.02
            m = (s <= lead) & (s > trail) if trail > 0 else (s <= lead)
            if m.any():
                arr[m] = colors[i]
        fr.paste(Image.fromarray(arr, "RGBA"))
    return D, draw


PRESETS = {"title_card": preset_title_card, "lower_third": preset_lower_third,
           "kinetic_quote": preset_kinetic_quote, "wipe_transition": preset_wipe_transition}


# ------------------------------------------------------------------ encode
def encoder_args(out, transparent):
    ext = os.path.splitext(out)[1].lower()
    if ext == ".webm":
        return ["-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p" if transparent else "yuv420p",
                "-b:v", "0", "-crf", "28", "-row-mt", "1", "-auto-alt-ref", "0"]
    if ext == ".mov":
        return (["-c:v", "prores_ks", "-profile:v", "4444", "-pix_fmt", "yuva444p10le"] if transparent
                else ["-c:v", "prores_ks", "-profile:v", "3", "-pix_fmt", "yuv422p10le"])
    if transparent:
        sys.exit("Transparent output needs .webm or .mov (MP4/H.264 has no alpha).")
    return ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "17", "-preset", "medium", "-movflags", "+faststart"]


def checker(w, h, sq=16):
    yy, xx = np.mgrid[0:h, 0:w]
    v = np.where(((xx // sq) + (yy // sq)) % 2 == 0, 200, 150).astype(np.uint8)
    return Image.fromarray(np.dstack([v, v, v, np.full_like(v, 255)]), "RGBA")


def contact_sheet(frames, times, path, W, H):
    tw = 320 if H > W else 480
    th = int(tw * H / W)
    cols = 3
    rows = math.ceil(len(frames) / cols)
    sheet = Image.new("RGBA", (cols * tw + (cols + 1) * 10, rows * (th + 30) + 10), (30, 30, 30, 255))
    lf = load_font(FONTS["regular"], 16)
    for i, (fr, t) in enumerate(zip(frames, times)):
        th_img = checker(tw, th)
        th_img.alpha_composite(fr.resize((tw, th), Image.BILINEAR))
        x, y = 10 + (i % cols) * (tw + 10), 10 + (i // cols) * (th + 30)
        sheet.paste(th_img, (x, y))
        ImageDraw.Draw(sheet).text((x, y + th + 5), f"t={t:.2f}s", font=lf, fill=(220, 220, 220, 255))
    sheet.convert("RGB").save(path)


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", path],
                         capture_output=True, text=True, check=True).stdout
    d = json.loads(out)
    return float(d["format"]["duration"]), any(s["codec_type"] == "audio" for s in d["streams"])


def join_with_transition(a, b, trans, out, W, H, fps, D):
    da, ha = probe(a)
    _, hb = probe(b)
    off = max(0.0, da - D / 2)
    norm = f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={fps},setsar=1,format=yuv420p"
    fc = [f"[0:v]{norm}[va]", f"[1:v]{norm}[vb]", "[va][vb]concat=n=2:v=1:a=0[v]",
          f"[2:v]setpts=PTS-STARTPTS+{off:.3f}/TB[t]", "[v][t]overlay=eof_action=pass:format=auto,format=yuv420p[vo]"]
    maps = ["-map", "[vo]"]
    if ha and hb:
        fc += ["[0:a]aformat=sample_rates=48000:channel_layouts=stereo[aa]",
               "[1:a]aformat=sample_rates=48000:channel_layouts=stereo[ab]", "[aa][ab]concat=n=2:v=0:a=1[ao]"]
        maps += ["-map", "[ao]", "-c:a", "aac", "-b:a", "192k"]
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", a, "-i", b, "-i", trans, "-filter_complex", ";".join(fc), *maps,
           "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-movflags", "+faststart", out]
    p = subprocess.run(cmd, capture_output=True, text=True)
    if p.returncode:
        sys.exit("FFmpeg join failed:\n" + p.stderr[-1500:])
    return off


def parse_size(s):
    named = {"vertical": "1080x1920", "horizontal": "1920x1080", "square": "1080x1080", "feed": "1080x1350"}
    w, h = named.get(s, s).lower().split("x")
    return int(w) // 2 * 2, int(h) // 2 * 2


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("preset", choices=PRESETS)
    ap.add_argument("-o", "--output", required=True, help=".mp4 / .webm / .mov")
    ap.add_argument("--text", help="title / name / quote (*word* = accent in kinetic_quote)")
    ap.add_argument("--subtitle", help="subtitle (title_card) or role (lower_third)")
    ap.add_argument("--size", default="1080x1920", help="WxH or vertical|horizontal|square|feed")
    ap.add_argument("--fps", type=int, default=30, choices=[24, 25, 30, 50, 60])
    ap.add_argument("--duration", type=float, help="seconds (preset default if omitted)")
    ap.add_argument("--bg", default="#0E0E14")
    ap.add_argument("--fg", default="#FFFFFF")
    ap.add_argument("--accent", default="#FF5A36")
    ap.add_argument("--font", help="regular font file (.ttf/.otf)")
    ap.add_argument("--font-bold", help="bold font file")
    ap.add_argument("--easing", default="outCubic", choices=EASE)
    ap.add_argument("--logo", help="logo image for title_card (scaled only, never altered)")
    ap.add_argument("--word-time", type=float, default=0.28, help="kinetic_quote seconds per word")
    ap.add_argument("--direction", default="diag", choices=["left", "right", "up", "down", "diag"])
    ap.add_argument("--transparent", action="store_true", help="alpha background (.webm or .mov)")
    ap.add_argument("--no-glow", action="store_true", help="flat background without moving accent glow")
    ap.add_argument("--preview", help="save a contact-sheet PNG of 6 frames for inspection")
    ap.add_argument("--clip-a", help="wipe_transition: first clip")
    ap.add_argument("--clip-b", help="wipe_transition: second clip")
    a = ap.parse_args()

    W, H = parse_size(a.size)
    joining = bool(a.preset == "wipe_transition" and a.clip_a and a.clip_b)
    transparent = a.transparent
    if a.preset == "wipe_transition":
        transparent = joining or a.output.lower().endswith((".webm", ".mov"))
    tmpdir = tempfile.mkdtemp(prefix="motion_")
    render_out = os.path.join(tmpdir, "wipe.mov") if joining else a.output

    c = Ctx(a, W, H)
    D, draw = PRESETS[a.preset](c)
    bg = Background(W, H, c.bg, c.accent, transparent, glow=not a.no_glow and a.preset != "wipe_transition")
    n = max(1, round(D * a.fps))
    sample_idx = {round(i * (n - 1) / 5) for i in range(6)} if a.preview else set()
    samples, sample_t = [], []

    cmd = ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-r", str(a.fps),
           "-i", "-", *encoder_args(render_out, transparent), "-r", str(a.fps), render_out]
    t0 = time.time()
    try:
        proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)
        for i in range(n):
            t = i / a.fps
            fr = bg.frame(t, D)
            draw(fr, t)
            proc.stdin.write(fr.tobytes())
            if i in sample_idx:
                samples.append(fr)
                sample_t.append(t)
        proc.stdin.close()
        err = proc.stderr.read().decode()
        if proc.wait():
            sys.exit("FFmpeg encode failed:\n" + err[-1500:])
        if a.preview:
            contact_sheet(samples, sample_t, a.preview, W, H)
        result = {"output": a.output, "preset": a.preset, "size": f"{W}x{H}", "fps": a.fps, "duration": round(D, 2),
                  "frames": n, "transparent": transparent and not joining}
        if joining:
            result["cut_at"] = round(join_with_transition(a.clip_a, a.clip_b, render_out, a.output, W, H, a.fps, D) + D / 2, 2)
    finally:
        shutil.rmtree(tmpdir, ignore_errors=True)
    result["render_s"] = round(time.time() - t0, 1)
    if a.preview:
        result["preview"] = a.preview
    print(json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    main()
