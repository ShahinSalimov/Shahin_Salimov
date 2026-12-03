#!/bin/bash
# Masters the synthesized bed: echo, compression, fade-out, loudness -14 LUFS
set -e
cd "$(dirname "$0")/.."
python3 tools/music.py public
ffmpeg -v error -y -i public/music_raw.wav -af "aecho=0.8:0.5:60|120:0.18|0.1,highpass=f=30,acompressor=threshold=-14dB:ratio=3:attack=5:release=120,alimiter=limit=0.9,afade=t=out:st=33.2:d=1.8" -ac 2 -ar 48000 public/music_tmp.wav
ffmpeg -v error -y -i public/music_tmp.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 public/music.wav
rm public/music_tmp.wav
