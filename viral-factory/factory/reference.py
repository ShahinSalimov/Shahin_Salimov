"""Reference videos: download a link (yt-dlp) or take an uploaded file, then extract frames."""
from __future__ import annotations

import json
import shutil
import subprocess
from pathlib import Path

from PIL import Image

from . import store


def ref_dir(rid: str) -> Path:
    d = store.REFS / rid
    d.mkdir(parents=True, exist_ok=True)
    return d


def download(url: str, dest: Path) -> tuple[Path, str]:
    """Download with yt-dlp. Returns (file, title+description)."""
    try:
        import yt_dlp
    except ImportError as e:
        raise RuntimeError("yt-dlp quraşdırılmayıb: pip install yt-dlp") from e
    opts = {"outtmpl": str(dest / "video.%(ext)s"), "format": "mp4/bestvideo[height<=1080]+bestaudio/best",
            "merge_output_format": "mp4", "quiet": True, "no_warnings": True, "noplaylist": True}
    try:
        with yt_dlp.YoutubeDL(opts) as ydl:
            info = ydl.extract_info(url, download=True)
    except Exception as e:  # yt-dlp raises many types
        raise RuntimeError("Linkdən video yüklənmədi (Instagram/TikTok bəzən giriş tələb edir). "
                           "Videonu telefonunuza/kompüterinizə yükləyib fayl kimi əlavə edin. "
                           f"Detal: {str(e)[:200]}") from e
    files = sorted(dest.glob("video.*"), key=lambda p: p.stat().st_size, reverse=True)
    if not files:
        raise RuntimeError("yt-dlp fayl yaratmadı")
    text = f"{info.get('title', '')}\n{info.get('description', '')}".strip()
    return files[0], text


def probe(path: Path) -> dict:
    r = subprocess.run(["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams",
                        str(path)], capture_output=True, text=True)
    try:
        data = json.loads(r.stdout or "{}")
    except json.JSONDecodeError:
        data = {}
    v = next((s for s in data.get("streams", []) if s.get("codec_type") == "video"), {})
    dur = float(data.get("format", {}).get("duration", 0) or 0)
    w, h = int(v.get("width", 0) or 0), int(v.get("height", 0) or 0)
    return {"duration_s": round(dur, 1), "width": w, "height": h,
            "orientation": "vertical" if h > w else "horizontal",
            "has_audio": any(s.get("codec_type") == "audio" for s in data.get("streams", []))}


def extract_frames(path: Path, dest: Path, n: int = 8) -> list[str]:
    meta = probe(path)
    dur = max(meta["duration_s"], 1)
    frames = []
    for i in range(n):
        t = dur * (i + 0.5) / n
        out = dest / f"frame_{i:02d}.jpg"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{t:.2f}", "-i", str(path),
                        "-frames:v", "1", "-vf", "scale='min(720,iw)':-2", "-q:v", "4", str(out)], check=False)
        if out.exists():
            frames.append(str(out))
    if frames:  # contact sheet: one image to drop into claude.ai in manual mode
        ims = [Image.open(f) for f in frames]
        tw = 320
        thumbs = [im.resize((tw, int(im.height * tw / im.width))) for im in ims]
        th = max(t.height for t in thumbs)
        cols = 4
        rows = (len(thumbs) + cols - 1) // cols
        sheet = Image.new("RGB", (tw * cols, th * rows), "black")
        for i, t in enumerate(thumbs):
            sheet.paste(t, ((i % cols) * tw, (i // cols) * th))
        sheet.save(dest / "contact_sheet.jpg", quality=85)
    return frames


def ingest(rid: str, *, url: str = "", upload: Path | None = None) -> dict:
    ref = store.get_reference(rid)
    d = ref_dir(rid)
    if upload is not None:
        video = d / ("video" + (upload.suffix or ".mp4"))
        if upload.resolve() != video.resolve():
            shutil.move(str(upload), video)
        ref["source_text"] = ref.get("source_text", "")
    else:
        video, text = download(url, d)
        ref["source_text"] = text
    ref["video"] = str(video)
    ref["meta"] = probe(video)
    ref["frames"] = extract_frames(video, d)
    ref["status"] = "frames_ready"
    return store.save_reference(ref)
