---
name: claude-animation-base
description: Rules and workflow for making a short hand-painted cartoon video by writing code (p5.js + p5.brush, headless Chrome, ffmpeg), taken from JohnHeibel/ClaudeAnimationBase. Use when asked for a code-rendered character animation, storyboard-then-build workflow, or 2D hand-drawn look without a video model.
---

# Claude Animation Base (guide only)
Source: https://github.com/JohnHeibel/ClaudeAnimationBase (MIT, license copied here). Only ANIMATION_GUIDE.md is bundled; its relative links (docs/emotions.jpg, src/*.js, render.mjs) point to files in the upstream repo.

## How to use
1. Read `ANIMATION_GUIDE.md` fully before drawing anything.
2. For real rendering clone the repo into a separate folder: `git clone --depth 1 https://github.com/JohnHeibel/ClaudeAnimationBase`, `npm install`, then `node render.mjs --clip --out=out/video.mp4`. Needs Node.js, Google Chrome and ffmpeg.
3. Upstream workflow: storyboard first, build shot by shot, render contact sheets to check your own work, then write `out/video.mp4`.
4. Without a dedicated GPU, p5.brush watercolour fills render slowly (seconds per frame); the README advises replacing them.

## Caveats
- The sample character "Clawd" is Anthropic's mascot look-alike. For client work, design an original character instead of reusing it.
- This approach suits stylised 2D motion, not photoreal footage. For realistic shots use a video model (see ai-video-realistic-repos and the Kling/Veo skills).
- Not tested here: the render pipeline was not run in this session.
