"""Voiceover hissələrini səhnə vaxtlarına yerləşdirir və SFX ilə qarışdırır (ducking)."""
import subprocess, sys
VO = 'public/voiceover.mp3'; VO_INTRO = 'public/voiceover-intro-v2.mp3'; SFX = 'public/sfx.mp3'; OUT = 'public/audio.mp3'
# (mənbə_başla, mənbə_bitir, video_vaxtı, sürət)
SEGS = [
    (0.00, 3.95, 0.20, 1.00, 2),   # hook (yeni giriş səsi, ayrı fayl)
    (4.39, 9.15, 4.60, 1.07),   # problem
    (9.37, 10.24, 9.30, 1.05),  # brend A
    (11.05, 13.55, 10.40, 1.05),# brend B
    (13.88, 22.55, 12.95, 1.00),# veb sayt
    (22.84, 29.87, 22.50, 1.00),# AI video
    (30.18, 36.53, 32.50, 1.00),# biznes sistemi
    (36.81, 42.14, 42.50, 1.00),# avtomatlaşdırma
    (42.41, 47.32, 50.40, 1.00),# hamısı bir komandada
    (47.78, 51.80, 56.20, 1.10),# CTA
]
parts, labels = [], []
for i, seg in enumerate(SEGS):
    a, b, t, r = seg[:4]; src = seg[4] if len(seg) > 4 else 0
    d = int(t * 1000)
    parts.append(f"[{src}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={r},afade=t=in:d=0.02,afade=t=out:st={(b-a)/r-0.04:.3f}:d=0.04,adelay={d}|{d}[v{i}]")
    labels.append(f"[v{i}]")
fc = ";".join(parts) + ";" + "".join(labels) + f"amix=inputs={len(SEGS)}:normalize=0,apad=whole_dur=60,atrim=0:60,loudnorm=I=-15:TP=-1.5:LRA=7,aformat=channel_layouts=stereo,asplit[vk][vm];"
fc += "[1:a]volume=0.55[s];[s][vk]sidechaincompress=threshold=0.02:ratio=8:attack=8:release=300:makeup=1[sd];"
fc += "[sd][vm]amix=inputs=2:normalize=0,alimiter=limit=0.95,apad=whole_dur=60,atrim=0:60[out]"
cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-i', VO, '-i', SFX, '-i', VO_INTRO, '-filter_complex', fc, '-map', '[out]', '-ar', '44100', '-b:a', '192k', OUT]
subprocess.run(cmd, check=True); print('ok', OUT)
