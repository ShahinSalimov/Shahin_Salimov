---
name: video-music-mixer
description: Adds background music, synthesized beats/ambient tracks, or local library tracks to video files using FFmpeg. Use whenever the user asks to add music, background audio, or soundtrack to a video.
---

# Video Music Mixer Skill

When the user asks to add music to a video:

1. Check that `ffmpeg` and `ffprobe` are installed (`which ffmpeg ffprobe`). If missing, install with `apt-get install -y ffmpeg` (Linux) or tell the user. Python needs `numpy`.
2. Check for local music in `assets/music/` (or the folder the user names). Files or subfolders named with the mood word (`assets/music/lofi/track1.mp3`, `upbeat_summer.mp3`) are matched by `--mood`.
3. If no music file is given or found, the script generates a procedural soundtrack for the mood: `ambient`, `upbeat`, `cinematic`, `lofi`, `dark`.
4. The script trims/loops music to the video's exact duration, applies fade-in/fade-out, and sets safe levels: `--music-volume 0.25` when the original audio is kept, `0.85` when the video is silent or `--replace` is used.

Script (run from repository root):

```bash
S=.claude/skills/video-music-mixer/scripts/add_music.py

# auto: library track if found, otherwise generated ambient
python3 $S input.mp4

# mood: library file matching "upbeat", otherwise generated upbeat beat
python3 $S input.mp4 --mood upbeat -o out.mp4

# specific file, replace original audio
python3 $S input.mp4 --music song.mp3 --replace

# voiceover video: keep voice, duck music under it
python3 $S input.mp4 --mood lofi --duck

# force a generated track even if a library exists; reproducible with --seed
python3 $S input.mp4 --mood cinematic --generate --seed 7

# only produce a music file (no video)
python3 $S --generate-only bed.wav --mood dark --duration 30
```

Other options: `--music-dir DIR`, `--random` (random library pick), `--fade-in 1.5`, `--fade-out 2.5`, `--bpm N`.

The script prints JSON: `output`, `duration`, `music_source` (`file` / `library` / `generated:<mood>`), `original_audio_kept`, `music_volume`, `ducking`.

Notes:
- Video stream is copied (`-c:v copy`), no re-encode, so picture quality is unchanged; audio is AAC 192k.
- Generated tracks are synthesized locally (royalty-free). For library tracks, remind the user that commercial use in Instagram/TikTok ads needs licensed music.
- Tell the user which source and volume were used; offer another mood or `--seed` if they want a different track.
