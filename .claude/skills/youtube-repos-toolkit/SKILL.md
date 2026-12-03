---
name: youtube-repos-toolkit
description: Comprehensive reference of major YouTube open-source GitHub repositories, CLI tools, transcript/metadata extractors, downloaders, and automation pipelines.
---

# YouTube Open-Source Repositories & Tooling Reference

Use this catalog whenever selecting, integrating, or automating YouTube workflows (downloading media, extracting transcripts/captions, fetching channel/video metadata, search/scraping, or building automated content/research pipelines).

## 1. Media Downloaders (Video / Audio / Metadata)
- **yt-dlp**: https://github.com/yt-dlp/yt-dlp — Most actively maintained fork of `youtube-dl`. Supports format selection, subtitles, sponsor/chapter metadata, cookies/auth, and JSON metadata dumps (`--dump-json`).
- **pytubefix**: https://github.com/JuanBindez/pytubefix — Actively maintained fork of `pytube` (`https://github.com/pytube/pytube`) updated for modern YouTube signature/cipher changes.

## 2. Transcripts, Subtitles & Captions Extraction
- **youtube-transcript-api**: https://github.com/jdepoix/youtube-transcript-api — Python API to fetch video transcripts/subtitles without a headless browser or YouTube Data API key; supports language fallback and timestamped segments.
- **fabric**: https://github.com/danielmiessler/fabric — AI prompt and workflow framework with built-in YouTube transcript extraction (`yt --transcript`) to summarize and analyze videos.

## 3. Search, Scraping & Data Collection (No API Key / Lightweight)
- **scrapetube**: https://github.com/dermasmid/scrapetube — Python library to scrape YouTube video IDs and metadata from channels, playlists, and search queries without the official API.
- **youtube-search-python**: https://github.com/alexmercerind/youtube-search-python — Search YouTube videos, channels, playlists, and autocomplete suggestions directly in Python without an API key.
- **yt-dlp Flat Search / Playlist**: https://github.com/yt-dlp/yt-dlp#usage-and-options — Use `--flat-playlist` and `ytsearchN:` for fast URL/metadata discovery without downloading media.

## 4. Official API Wrappers & SDKs
- **google-api-python-client**: https://github.com/googleapis/google-api-python-client — Official Google client library for YouTube Data API v3 (channel management, playlist CRUD, search, comments, OAuth2 uploads).
- **google-api-nodejs-client**: https://github.com/googleapis/google-api-nodejs-client — Official Node.js / TypeScript client library for YouTube Data API v3.

## 5. Audio Processing, Speech-to-Text & Video Pipelines
- **faster-whisper**: https://github.com/SYSTRAN/faster-whisper — High-speed CTranslate2 reimplementation of OpenAI Whisper (`https://github.com/openai/whisper`) for local speech-to-text transcription when captions are missing.
- **FFmpeg**: https://github.com/FFmpeg/FFmpeg — Essential engine for audio extraction, format conversion, trimming, clipping Shorts/highlights, and stream concatenation.
- **MoviePy**: https://github.com/Zulko/moviepy — Python library for programmatic video editing, compositing, text overlays, and automated short-form video assembly.

## 6. MCP Servers (Model Context Protocol for Claude Code)
- **mcp-youtube**: https://github.com/anaisbetts/mcp-youtube — MCP server enabling Claude to fetch YouTube subtitles/transcripts directly via `yt-dlp`.
- **youtube-mcp-server**: https://github.com/ZubeidHendricks/youtube-mcp-server — MCP server for interacting with YouTube videos, transcripts, and metadata inside Claude.

## 7. Selection Rules for Claude Code Tasks
1. **Need video/audio file or rich format/metadata JSON?** -> Use `yt-dlp` (`https://github.com/yt-dlp/yt-dlp`).
2. **Need fast text transcript for LLM summarization/RAG?** -> Try `youtube-transcript-api` (`https://github.com/jdepoix/youtube-transcript-api`) first; fall back to `yt-dlp` audio + `faster-whisper` (`https://github.com/SYSTRAN/faster-whisper`).
3. **Need channel/playlist/search discovery without API quota limits?** -> Use `yt-dlp` `--flat-playlist` or `scrapetube` (`https://github.com/dermasmid/scrapetube`).
4. **Need authenticated account actions (uploads, playlist edits)?** -> Use `google-api-python-client` (`https://github.com/googleapis/google-api-python-client`) with OAuth2.
5. **Need programmatic video cutting or Shorts assembly?** -> Use `FFmpeg` (`https://github.com/FFmpeg/FFmpeg`) or `MoviePy` (`https://github.com/Zulko/moviepy`).
