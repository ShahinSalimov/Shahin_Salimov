---
name: music-and-audio-repos
description: Verified free/open-source GitHub repos for AI music generation, TTS, voice cloning, dubbing and browser DAWs. Use for music apps, soundtracks for videos, voiceovers in Azerbaijani/Turkish/English, and audio tooling.
---

# Music, Voice and Audio Repos
Verified via GitHub search API on 2026-12-08.

## Music generation
- multimodal-art-projection/YuE (Apache-2.0, 14k) - full songs with vocals
- timoncool/YuE2-Studio (MIT, 3k) - local UI for YuE2
- fspecii/ace-step-ui (5k, no license listed - ask before redistributing) - Suno-like UI for ACE-Step
- HeartMuLa/heartlib (Apache-2.0, 4k) - song generation models
- leemysw/yovoice (Apache-2.0, 2.5k) - local audio and music studio, mac/Windows
- open-mmlab/Amphion (MIT, 10k) - audio/music/speech toolkit
- 0xShug0/audio.cpp (4.6k) - C++ inference for TTS and audio models

## TTS and voice cloning (multilingual)
- bilibili/GPT-SoVITS (MIT, 64k) - few-shot cloning
- OpenBMB/VoxCPM (Apache-2.0, 44k) - multilingual TTS
- QwenAudio/CosyVoice (Apache-2.0, 25k), index-tts/index-tts (25k), myshell-ai/OpenVoice (MIT, 38k), coqui-ai/TTS (MPL-2.0, 46k, unmaintained since 2024; prefer idiap fork)
- abus-aikorea/voice-pro (GPL-3.0, 14k) - WebUI with Edge-TTS and Kokoro
- Already in video-creation-repos-toolkit: edge-tts, kokoro-onnx, bark. Related installed skill: anthropic-skills:youtube-voiceover-kokoro.
- Check Azerbaijani support per model before promising it to a client; test a sample first. I have not verified az support for any of these.

## Browser/desktop DAWs (reference for building music software)
- gridsound/daw (AGPL, 1.9k) - browser DAW in JS
- nota-daw/nota (AGPL), stargatedaw/stargate (GPL-3.0), Ka1-S/LYNX-SHARE (AGPL, C++/JUCE)
- This repo already contains music-studio/ (Mizrab PWA) - extend it rather than starting over.

## Dubbing / subtitles
- Huanshere/VideoLingo (Apache-2.0), liuzhao1225/YouDub-Desktop (Apache-2.0), krillinai/OpenCreator (Apache-2.0)

## Rules
- Voice cloning only with the speaker's consent. Generated music: check each model's license for commercial use before using in client ads.
