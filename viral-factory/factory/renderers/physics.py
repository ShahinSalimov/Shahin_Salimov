"""Satisfying physics shorts: bouncing balls inside rotating rings.

Mechanics: escape (break rings through the gap), split (each hit doubles a ball),
grow (ball grows each bounce until it fills the circle), race (colored balls
compete to escape first). Every collision plays a synthesized note.
"""
from __future__ import annotations

import math
import random
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

from . import common as C

NAME = "physics"
TITLE = "Physics / satisfying balls"
SCHEMA = """params for style "physics" (vertical short, 15-60 s, no voice):
  mechanic: "escape" | "split" | "grow" | "race"
  hook: short question shown on top for the first seconds, e.g. "Can 1 ball break 20 rings?"
  rings: 1-30 (escape/race; split/grow use 1)
  gap_deg: 15-70 size of the gap in each ring
  ring_speed: 20-160 rotation speed in degrees/second (alternates direction per ring)
  gravity: 0-1600 (pixels/s^2)
  balls: list of {"color": "#hex", "label": "short text"} (race: 2-6 balls; others: 1-3)
  max_balls: 2-400 (split mode cap)
  growth: 2-20 (grow mode: pixels added per bounce)
  palette: list of 3-6 hex colors for rings
  background: "#hex"
  show_counter: true/false (live counter at the bottom)
  end_text: text shown in the last 2 seconds, e.g. "Which ring surprised you?"
  duration: 15-60
  seed: any integer (changes the simulation)"""

PENTA = [0, 2, 4, 7, 9]


def example_params() -> dict:
    return {"mechanic": "escape", "hook": "Can 1 ball break all 12 rings?", "rings": 12,
            "gap_deg": 40, "ring_speed": 70, "gravity": 900,
            "balls": [{"color": "#ffffff", "label": ""}], "palette": ["#ff3d7f", "#ffb400", "#3dd6ff"],
            "background": "#07070c", "show_counter": True, "end_text": "Follow for part 2",
            "duration": 30, "seed": 7}


def random_params(rng: random.Random) -> dict:
    mech = rng.choice(["escape", "split", "grow", "race"])
    pal = [C.hsv(rng.random()) for _ in range(rng.randint(3, 5))]
    pal_hex = ["#%02x%02x%02x" % c for c in pal]
    p = {"mechanic": mech, "palette": pal_hex, "background": "#06060a",
         "gravity": rng.choice([0, 600, 900, 1200]), "ring_speed": rng.randint(30, 120),
         "gap_deg": rng.randint(25, 55), "duration": rng.choice([25, 30, 40]),
         "seed": rng.randint(1, 10_000), "show_counter": True}
    if mech == "escape":
        n = rng.randint(8, 25)
        p.update(rings=n, hook=f"Can 1 ball break {n} rings?", balls=[{"color": "#ffffff", "label": ""}],
                 end_text="How many seconds did it take?")
    elif mech == "race":
        names = rng.sample(["RED", "BLUE", "GOLD", "MINT", "PINK", "LIME"], k=rng.randint(2, 4))
        cols = {"RED": "#ff4040", "BLUE": "#3d7bff", "GOLD": "#ffc400", "MINT": "#3dffc0",
                "PINK": "#ff5ad1", "LIME": "#a6ff3d"}
        n = rng.randint(6, 15)
        p.update(rings=n, hook="Pick a color before it starts!",
                 balls=[{"color": cols[x], "label": x} for x in names], end_text="Did your color win?")
    elif mech == "split":
        p.update(rings=1, max_balls=rng.choice([64, 128, 256]), hook="Every bounce = 2 balls",
                 balls=[{"color": pal_hex[0], "label": ""}], end_text="Wait for the end...", gravity=700)
    else:
        p.update(rings=1, growth=rng.randint(4, 10), hook="It grows every time it bounces",
                 balls=[{"color": pal_hex[0], "label": ""}], end_text="Satisfying?", gap_deg=0)
    return p


class Ball:
    __slots__ = ("x", "y", "vx", "vy", "r", "color", "label", "alive", "escaped", "trail")

    def __init__(self, x, y, vx, vy, r, color, label=""):
        self.x, self.y, self.vx, self.vy, self.r = x, y, vx, vy, r
        self.color, self.label = color, label
        self.alive, self.escaped = True, False
        self.trail = []


def render(spec: dict, out: Path, ctx: dict) -> Path:
    p = {**example_params(), **(spec.get("params") or {})}
    rng = random.Random(int(p.get("seed", 1)))
    W, H = C.frame_size(spec.get("format", "short"), ctx.get("quality", "1080"))
    fps = 30
    dur = float(C.clamp(float(p.get("duration", 30)), 8, 180))
    mech = p.get("mechanic", "escape")
    cx, cy = W / 2, H * (0.52 if H > W else 0.5)
    s = min(W, H)
    bg = C.hex_rgb(p.get("background", "#07070c"), (7, 7, 12))
    palette = [C.hex_rgb(c) for c in (p.get("palette") or ["#ffffff"])] or [(255, 255, 255)]

    n_rings = int(C.clamp(int(p.get("rings", 1)), 1, 30)) if mech in ("escape", "race") else 1
    r_out = s * 0.44
    r_in = s * 0.16 if n_rings > 1 else r_out
    gap = math.radians(float(C.clamp(float(p.get("gap_deg", 40)), 0, 80))) if mech in ("escape", "race") else 0
    speed = math.radians(float(p.get("ring_speed", 60)))
    rings = []
    for i in range(n_rings):
        rad = r_in + (r_out - r_in) * (i / max(1, n_rings - 1)) if n_rings > 1 else r_out
        rings.append({"r": rad, "a": rng.random() * 2 * math.pi,
                      "w": speed * (1 if i % 2 == 0 else -1) * (1 + 0.15 * rng.random()),
                      "color": palette[i % len(palette)], "alive": True})
    g = float(p.get("gravity", 900)) * s / 1080
    ball_r = s * (0.022 if mech != "grow" else 0.03)
    balls = []
    specs = p.get("balls") or [{"color": "#ffffff"}]
    if mech == "race":
        specs = specs[:6]
    elif mech in ("escape", "grow"):
        specs = specs[:1]
    for i, b in enumerate(specs):
        ang = rng.random() * 2 * math.pi
        v = s * 0.55
        balls.append(Ball(cx + rng.uniform(-0.3, 0.3) * r_in, cy - r_in * 0.3 + i * ball_r * 2.5,
                          math.cos(ang) * v, math.sin(ang) * v, ball_r,
                          C.hex_rgb(b.get("color", "#ffffff")), str(b.get("label", ""))[:10]))
    max_balls = int(C.clamp(int(p.get("max_balls", 128)), 2, 400))
    growth = float(p.get("growth", 6)) * s / 1080

    audio = C.silence(dur + 0.5)
    note_i = 0
    last_note_t = -1.0
    particles: list[list[float]] = []
    broken = 0
    winner = None
    finish_t = None

    def play(t, octave=0, kind="pluck"):
        nonlocal note_i, last_note_t
        if t - last_note_t < 0.045:
            return
        last_note_t = t
        step = PENTA[note_i % 5] + 12 * ((note_i // 5) % 2 + octave)
        note_i += 1
        C.mix_at(audio, C.tone(261.63 * 2 ** (step / 12), 0.18, 0.22, kind), t)

    def explode(ring, t):
        for _ in range(60):
            a = rng.random() * 2 * math.pi
            particles.append([cx + math.cos(a) * ring["r"], cy + math.sin(a) * ring["r"],
                              math.cos(a) * s * rng.uniform(.1, .5), math.sin(a) * s * rng.uniform(.1, .5),
                              1.0, *ring["color"]])
        C.mix_at(audio, C.tone(130.8, 0.35, 0.3, "sine"), t)

    raw = out.with_suffix(".silent.mp4")
    wr = C.FrameWriter(raw, W, H, fps)
    trail = Image.new("RGB", (W, H), bg)
    fade = Image.new("RGB", (W, H), bg)
    sub = 8
    dt = 1 / fps / sub
    total = int(dur * fps)
    hook = str(p.get("hook", ""))
    end_text = str(p.get("end_text", ""))
    for f in range(total):
        t = f / fps
        for _ in range(sub):
            for rg in rings:
                rg["a"] = (rg["a"] + rg["w"] * dt) % (2 * math.pi)
            new_balls = []
            for b in balls:
                if not b.alive:
                    continue
                b.vy += g * dt
                b.x += b.vx * dt
                b.y += b.vy * dt
                if b.escaped:
                    if b.y - b.r > H or b.x < -b.r or b.x > W + b.r:
                        b.alive = False
                    continue
                inner = next((rg for rg in rings if rg["alive"] and rg["r"] > math.hypot(b.x - cx, b.y - cy) - b.r - 1), None)
                if inner is None:
                    b.escaped = True
                    continue
                dx, dy = b.x - cx, b.y - cy
                d = math.hypot(dx, dy) or 1e-6
                if d + b.r < inner["r"]:
                    continue
                ang = math.atan2(dy, dx)
                # in the second half the gaps widen so every video reaches its finale in time
                g_eff = min(math.pi * 0.9, gap * (1 + max(0.0, t / dur - 0.45) * 6)) if gap else 0
                in_gap = g_eff > 0 and abs(C.angle_diff(ang, inner["a"])) < g_eff / 2
                if in_gap:
                    if d > inner["r"] + b.r:  # fully through the gap → ring breaks
                        inner["alive"] = False
                        broken += 1
                        explode(inner, t)
                        if mech == "race" and winner is None and not any(r["alive"] for r in rings):
                            winner = b
                    continue
                # behind schedule? the hit smashes the ring, so every video reaches its finale in time
                alive_rings = sum(1 for r in rings if r["alive"])
                if gap and alive_rings > max(0.0, dur - 3.5 - t) / 1.1:
                    inner["alive"] = False
                    broken += 1
                    explode(inner, t)
                    if mech == "race" and winner is None and alive_rings == 1:
                        winner = b
                    continue
                # reflect on the wall
                nx, ny = dx / d, dy / d
                vn = b.vx * nx + b.vy * ny
                if vn > 0:
                    b.vx -= 2 * vn * nx
                    b.vy -= 2 * vn * ny
                    boost = 1.0 + (0.004 if mech != "grow" else 0)
                    b.vx *= boost
                    b.vy *= boost
                    play(t)
                    if mech == "split" and len(balls) + len(new_balls) < max_balls:
                        a2 = math.atan2(b.vy, b.vx) + rng.uniform(0.3, 0.9)
                        sp = math.hypot(b.vx, b.vy)
                        nb = Ball(b.x, b.y, math.cos(a2) * sp, math.sin(a2) * sp, b.r,
                                  C.hsv(len(balls) / 37.0), "")
                        new_balls.append(nb)
                    if mech == "grow":
                        b.r = min(b.r + growth, inner["r"] * 0.97)
                        if b.r >= inner["r"] * 0.96 and finish_t is None:
                            finish_t = t
                b.x = cx + nx * (inner["r"] - b.r - 0.5)
                b.y = cy + ny * (inner["r"] - b.r - 0.5)
                sp = math.hypot(b.vx, b.vy)
                cap = s * 2.2
                if sp > cap:
                    b.vx *= cap / sp
                    b.vy *= cap / sp
            balls.extend(new_balls)
        if mech in ("escape", "race") and not any(r["alive"] for r in rings) and finish_t is None:
            finish_t = t
        if finish_t is not None and t > finish_t + 2.5 and t < dur - 2.6:
            # shorten the video: jump to the end card
            total = f + int(2.5 * fps)
            finish_t = dur + 99
            dur = total / fps

        # ---- draw
        trail = Image.blend(trail, fade, 0.22)
        td = ImageDraw.Draw(trail)
        for b in balls:
            if b.alive:
                td.ellipse([b.x - b.r, b.y - b.r, b.x + b.r, b.y + b.r], fill=tuple(int(c * .55) for c in b.color))
        frame = trail.copy()
        d = ImageDraw.Draw(frame)
        for rg in rings:
            if not rg["alive"]:
                continue
            g_eff = min(math.pi * 0.9, gap * (1 + max(0.0, t / dur - 0.45) * 6)) if gap else 0
            start = math.degrees(rg["a"] + g_eff / 2)
            end = math.degrees(rg["a"] - g_eff / 2) + 360
            bb = [cx - rg["r"], cy - rg["r"], cx + rg["r"], cy + rg["r"]]
            wdt = max(3, int(s * 0.008))
            d.arc(bb, start, end, fill=tuple(int(c * .35) for c in rg["color"]), width=wdt * 3)
            d.arc(bb, start, end, fill=rg["color"], width=wdt)
        for pt in particles:
            pt[0] += pt[2] / fps
            pt[1] += pt[3] / fps
            pt[3] += g / fps
            pt[4] -= 1.2 / fps
            if pt[4] > 0:
                rr = 3 + 4 * pt[4]
                d.ellipse([pt[0] - rr, pt[1] - rr, pt[0] + rr, pt[1] + rr],
                          fill=tuple(int(c * pt[4]) for c in pt[5:8]))
        particles[:] = [pt for pt in particles if pt[4] > 0]
        for b in balls:
            if b.alive:
                d.ellipse([b.x - b.r, b.y - b.r, b.x + b.r, b.y + b.r], fill=b.color, outline="white",
                          width=max(1, int(b.r * 0.12)))
                if b.label:
                    fs = max(14, int(s * 0.03))
                    fn = C.font(fs)
                    tw = d.textlength(b.label, font=fn)
                    d.text((b.x - tw / 2, b.y - b.r - fs * 1.3), b.label, font=fn, fill="white",
                           stroke_width=3, stroke_fill="black")
        if hook and t < 4.5:
            a = min(1, t * 3)
            C.draw_text_block(d, hook, W / 2, H * 0.08, W * 0.86, int(s * 0.065 * (0.85 + 0.15 * a)),
                              stroke=6)
        if p.get("show_counter", True):
            alive = sum(1 for b in balls if b.alive)
            if mech == "split":
                txt = f"BALLS: {alive}"
            elif mech == "grow":
                txt = f"SIZE: {int(balls[0].r / ball_r * 100)}%"
            else:
                txt = f"RINGS: {sum(1 for r in rings if r['alive'])}"
            C.draw_text_block(d, txt, W / 2, H * 0.88 if H > W else H * 0.9, W, int(s * 0.05), stroke=5)
        if winner is not None and winner.label:
            C.draw_text_block(d, f"{winner.label} WINS!", W / 2, H * 0.2, W * .9, int(s * 0.09),
                              fill=winner.color, stroke=8)
        if end_text and t > dur - 2.2:
            C.draw_text_block(d, end_text, W / 2, H * 0.42, W * 0.86, int(s * 0.07), stroke=7)
        wr.write(frame)
        if f + 1 >= total:
            break
    wr.close()
    audio = audio[: int(dur * C.SR)]
    return C.finish(raw, audio, out)
