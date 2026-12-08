---
name: ai-video-realistic-repos
description: Verified free/open-source GitHub repos for AI video generation, realistic text/image-to-video models, ComfyUI workflows, talking heads, lip-sync, avatars, animation and agentic video production. Use when choosing a tool for AI ad videos, animation videos or realistic video.
---

# AI Video, Animation and Realistic Video Repos
Verified with the GitHub search API on 2026-12-08 (stars / license / last push). Re-check before relying on a repo: `gh api repos/OWNER/NAME --jq '.pushed_at,.license.spdx_id,.archived'`.
Licensing: AGPL/GPL/NOASSERTION repos are fine to run locally; check terms before shipping them inside a paid client product.

## Open video models (run locally or via ComfyUI)
- (setup guide: comfyui-setup skill)
- Wan-Video/Wan2.2 (Apache-2.0, 19k) - text/image-to-video, strong realism
- Lightricks/LTX-Video (Apache-2.0, 11k) - fast open video model
- zai-org/CogVideo (Apache-2.0, 13k) - CogVideoX t2v/i2v
- Comfy-Org/ComfyUI (GPL-3.0, 150k) - node graph + API; hosts Wan/LTX/Flux workflows
- ATH-MaaS/ComfyUI-Copilot (MIT) - AI assistant for building ComfyUI workflows
- mcmonkeyprojects/SwarmUI (MIT) - modular image/video gen UI
- LykosAI/StabilityMatrix (AGPL) - one-click installer/manager for SD, ComfyUI etc.

## Agentic video production (skills / pipelines)
- heygen-com/hyperframes (Apache-2.0, 97k) - HTML-to-video, Claude-driven editor. INSTALLED as skills: hyperframes, hyperframes-cli, reverse-any-video, hyperframes-media-use, hyperframes-slideshow
- nexu-io/openmotion (Apache-2.0, 19k) - Claude Motion / CapCut alternative. INSTALLED: openmotion*, 6 skills
- openfilm/openfilm (MIT, 10k) - turns a coding agent into a video agent. INSTALLED: openfilm
- OpenMontageInc/OpenMontage (AGPL, 86k) - agentic production system, 12 pipelines
- kaomei/stickman-video-director (MIT, 10k) - script to stickman animation skill (repo is ~1.7GB; clone on demand)
- Vincentwei1021/video-shotcraft (Apache-2.0, 25k) - Remotion product promo skill (57MB; clone on demand)
- Vincentwei1021/video-talkcraft (voiceover-driven motion design; 38MB; clone on demand; needs FISH_AUDIO_API_KEY for its TTS path)
- alchaincyf/huashu-art-motion (MIT, 8k) - 35 art styles for code-driven animation (75MB; clone on demand)
- lemomo-ai/lemo-opuscar (NOASSERTION, 26k) - 99 film styles in code for Claude Code
- rea-video: JuneYaooo/rea-video (Apache-2.0, 17k) - reverse-engineer any video shot by shot, and how to remake it
- HBAI-Ltd/Toonflow-app (MIT, 23k), ArcReel/ArcReel (AGPL, 7k) - script to storyboard to video workbenches for short drama/ads
- ATH-MaaS/Pixelle-Video (Apache-2.0, 30k), harry0703/MoneyPrinterTurbo (MIT, 148k) - topic to short video, auto
- krillinai/OpenCreator (Apache-2.0, 15k), Huanshere/VideoLingo (Apache-2.0, 19k) - dubbing/translation/subtitles for 100+ languages

## Talking head, lip-sync, avatar
- TMElyralab/MuseTalk (MIT, 7k) - real-time lip sync
- antgroup/echomimic_v2 (Apache-2.0, 4.7k) - half-body human animation from audio
- KlingAIResearch/LivePortrait (19k) - portrait animation
- duixcom/Duix-Avatar (16.7k, NOASSERTION) - offline digital human
- facefusion/facefusion (30k, NOASSERTION) - face tools; only with consent of the person shown
- OpenTalker/SadTalker (14k, last push 2024)
- DanielSWolf/rhubarb-lip-sync (2D mouth animation)

## Editing engines
- Zulko/moviepy (MIT), kajisho5/ffmpeg-skill (MIT; INSTALLED as ffmpeg-skill), jub0t/Concat (AGPL, CapCut alternative), mutonby/openshorts (MIT, long to 9:16 shorts), getopenscreen/openscreen (MIT), storytold/filmcraft and effectcraft (Apache-2.0, Rust), dmtrKovalenko/fframes (MIT)
- See also existing skills: video-creation-repos-toolkit, youtube-repos-toolkit

## Rules
1. Client-facing realistic work: keep faces/logos from reference images unchanged; do not use face-swap tools on real people without written consent.
2. Prompt writing for Kling/Veo/Seedance/Wan: use installed skills social-media-skills:kling, :veo-3, anthropic-skills:video-model-prompting first; this catalog is for choosing tools.
3. Clone big repos into the scratchpad, never into the project; read SKILL.md before running anything.

## See also (added later)
- claude-code-video-references: verdicts on 14 more repos, including the fake aicomicbuilder-generator. Installed: lemo-opuscar, claude-animation-base.
