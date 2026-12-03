---
name: video-creation-repos-toolkit
description: Comprehensive reference of major open-source GitHub repositories for programmatic video editing, automated Shorts/Reels generation, subtitles/captions, TTS voiceovers, and AI video pipelines.
---

# Video Creation & Automation Open-Source Repositories Reference

Use this catalog whenever building, automating, or integrating video production workflows (programmatic video editing, auto-clipping Shorts/Reels, animated subtitles, text-to-speech voiceovers, or AI video generation pipelines).

## 1. Programmatic Video Editing & Rendering Engines
- **FFmpeg**: https://github.com/FFmpeg/FFmpeg — Core CLI multimedia engine for cutting, merging, resizing (9:16 / 16:9), speed ramping, audio mixing, and hardware-accelerated encoding.
- **MoviePy**: https://github.com/Zulko/moviepy — Python library for programmatic video editing, compositing, cuts, transitions, and text overlays.
- **Remotion**: https://github.com/remotion-dev/remotion — Create videos programmatically in React/TypeScript with full CSS/WebGL animations and server-side rendering.
- **Manim**: https://github.com/ManimCommunity/manim — Mathematical and explainer animation engine in Python (3Blue1Brown style diagrams, charts, and motion graphics).
- **Editly**: https://github.com/mifi/editly — Declarative JSON-driven CLI/Node.js tool for slick video assembly, transitions, audio tracks, and title cards on top of FFmpeg.

## 2. Automated Shorts, Reels & Long-to-Short Clipping Pipelines
- **MoneyPrinterTurbo**: https://github.com/harry0703/MoneyPrinterTurbo — End-to-end automated short video generator from a topic/keyword (LLM script + stock footage + TTS voiceover + animated subtitles).
- **MoneyPrinterV2**: https://github.com/FujiwaraChoki/MoneyPrinterV2 — Modular Python automation suite for generating and publishing short-form videos.
- **AutoClip / ClipsAI**: https://github.com/ClipsAI/clipsai — Open-source Python library to automatically convert long-form videos into viral short clips using transcript segmentation and dynamic face-tracking reframing.
- **whisper-timestamped**: https://github.com/linto-ai/whisper-timestamped — Word-level accurate timestamps for Hormozi-style dynamic word-by-word captions on vertical videos.

## 3. Text-to-Speech (TTS) & Voice Cloning
- **edge-tts**: https://github.com/rany2/edge-tts — Free Python module using Microsoft Edge's online neural TTS voices (supports dozens of languages, including Azerbaijani and Turkish, without an API key).
- **Coqui TTS (XTTS-v2)**: https://github.com/idiap/coqui-ai-TTS — Actively maintained fork of Coqui TTS supporting multilingual voice cloning from a short audio sample.
- **Kokoro-TTS / Kokoro-ONNX**: https://github.com/thewh1teagle/kokoro-onnx — Fast, lightweight, high-quality local TTS inference via ONNX.
- **Bark**: https://github.com/suno-ai/bark — Transformer-based text-to-audio model capable of speech, pauses, laughter, and sound effects.

## 4. Subtitles, Burn-In Captions & Audio Sync
- **faster-whisper**: https://github.com/SYSTRAN/faster-whisper — Fast local speech-to-text transcription to generate `.srt` / `.ass` subtitle files for FFmpeg burn-in.
- **pysubs2**: https://github.com/tkarabela/pysubs2 — Python library for creating, styling, and editing `.ass` (Advanced SubStation Alpha) and `.srt` subtitles (colors, karaoke/highlight effects, positioning).
- **Auto-Editor**: https://github.com/WyattBlue/auto-editor — Automatically detects and removes silent pauses and dead air from raw video/audio recordings.

## 5. Generative AI Video, Lip-Sync & Face/Avatar Tools
- **ComfyUI**: https://github.com/comfyanonymous/ComfyUI — Node-based modular GUI and API backend for running Stable Diffusion, Flux, Wan, CogVideoX, and AnimateDiff image/video workflows.
- **Wan2.1**: https://github.com/Wan-Video/Wan2.1 — Open-source text-to-video and image-to-video foundation model suite.
- **SadTalker**: https://github.com/OpenTalker/SadTalker — Audio-driven single-image talking head video generation.
- **LivePortrait**: https://github.com/KwaiVGI/LivePortrait — Portrait animation and expression/lip-sync transfer for images and videos.

## 6. Selection Rules for Claude Code Tasks
1. **Need fast automated assembly, cropping (16:9 to 9:16), or subtitle burn-in?** -> Use `FFmpeg` (`https://github.com/FFmpeg/FFmpeg`) + `pysubs2` (`https://github.com/tkarabela/pysubs2`).
2. **Need data-driven motion graphics, dashboards, or modern web-style video templates?** -> Use `Remotion` (`https://github.com/remotion-dev/remotion`) or `Manim` (`https://github.com/ManimCommunity/manim`).
3. **Need a quick faceless Shorts/Reels pipeline (script -> TTS -> stock/AI clips -> captions)?** -> Use `edge-tts` (`https://github.com/rany2/edge-tts`) + `faster-whisper` (`https://github.com/SYSTRAN/faster-whisper`) + `MoviePy` (`https://github.com/Zulko/moviepy`), or inspect `MoneyPrinterTurbo` (`https://github.com/harry0703/MoneyPrinterTurbo`).
4. **Need to cut dead silence from talking-head videos automatically?** -> Use `Auto-Editor` (`https://github.com/WyattBlue/auto-editor`).
5. **Need local AI image-to-video or custom generative workflows via API?** -> Use `ComfyUI` (`https://github.com/comfyanonymous/ComfyUI`).
