---
name: motion-design-studio
description: Generates programmatic motion graphics, animated title cards, lower thirds, kinetic typography frames, and smooth transitions rendered to video via FFmpeg. Use whenever the user asks for motion design, animated titles, kinetic text, overlays, or programmatic motion scenes.
---

# Motion Design Studio Skill

When the user asks to create a motion design scene, animated title, lower third, or transition clip:

1. Verify `ffmpeg` is available and Python has `numpy` and `Pillow` (`python3 -c "import numpy, PIL"`; install with `pip install numpy pillow` if missing).
2. Choose or adapt a motion preset (`title_card`, `lower_third`, `kinetic_quote`, `wipe_transition`) with explicit timing, easing, fps (`30` or `60`), resolution (`1080x1920` for vertical reels/shorts or `1920x1080` for horizontal), and brand colors.
3. Render with `scripts/render_motion.py` (always add `--preview` so the result can be inspected).
4. Open the preview PNG (6 frames across the timeline) and refine timing, spacing, size or easing if motion feels stiff, then re-render.

## Usage (from repository root)

```bash
S=.claude/skills/motion-design-studio/scripts/render_motion.py

# Title card, vertical reel, brand colors, optional logo (logo is only scaled, never altered)
python3 $S title_card -o title.mp4 --text "Biznesinizi AI ilə böyüdün" --subtitle "ŞAHİN SƏLİMOV · AI VIDEO" \
  --bg "#0E0E14" --fg "#FFFFFF" --accent "#FF5A36" --logo logo.png --preview title.png

# Lower third as transparent overlay (put on top of footage in CapCut/Premiere/FFmpeg)
python3 $S lower_third -o lt.webm --transparent --text "Şahin Səlimov" --subtitle "AI Reklam Videoları" --preview lt.png

# Kinetic typography, *word* = accent color + underline
python3 $S kinetic_quote -o quote.mp4 --size horizontal --text "Hər *saniyə* bir müştəri *qazandırır*" --word-time 0.3

# Transition overlay (alpha), covers the frame fully at the midpoint -> cut there
python3 $S wipe_transition -o wipe.mov --direction diag

# Join two clips with the wipe over the cut (clips are scaled/cropped to --size)
python3 $S wipe_transition -o joined.mp4 --clip-a part1.mp4 --clip-b part2.mp4 --direction right
```

## Options

| Option | Default | Notes |
|---|---|---|
| `--size` | `1080x1920` | `WxH` or `vertical`, `horizontal`, `square`, `feed` (1080x1350) |
| `--fps` | `30` | 24/25/30/50/60 |
| `--duration` | per preset | title 4s, lower third 5s, quote auto (words × word-time + hold), wipe 1s |
| `--bg --fg --accent` | `#0E0E14 #FFFFFF #FF5A36` | hex, brand colors |
| `--easing` | `outCubic` | `linear inCubic outCubic inOutCubic outQuint inOutQuint outExpo outBack` |
| `--font --font-bold` | Inter → DejaVu | any .ttf/.otf; Inter supports Azerbaijani letters (ə ş ğ ı ç ö ü) |
| `--transparent` | off | needs `.webm` (VP9 alpha) or `.mov` (ProRes 4444) |
| `--no-glow` | off | flat gradient background, no moving accent glow |
| `--direction` | `diag` | wipe: `left right up down diag` |
| `--preview PNG` | – | contact sheet of 6 frames (transparency shown on checkerboard) |

Output formats: `.mp4` (H.264, yuv420p, CRF 17, ready for Instagram/TikTok), `.webm`, `.mov`.
The script prints JSON with `output`, `size`, `fps`, `duration`, `frames`, `transparent`, `render_s` (+ `cut_at` when joining).

## Refining

- Stiff entrance → `--easing outExpo` or `outBack`; slower reveal → longer `--duration` / `--word-time`.
- Text too big/small: titles auto-fit to width; shorten the text or split into subtitle.
- Vertical reels: keep key text in the middle ~70% (Instagram/TikTok UI covers the bottom ~20%).
- Overlaying a transparent clip with FFmpeg:
  `ffmpeg -i base.mp4 -c:v libvpx-vp9 -i lt.webm -filter_complex "[0:v][1:v]overlay=0:0:eof_action=pass" -c:a copy out.mp4`
