"""Start Viral Factory: python run.py  →  http://127.0.0.1:8770

Phone access on the same Wi-Fi: set VF_HOST=0.0.0.0 and VF_PASSWORD=<password> before starting.
"""
import os
import shutil
import sys
import threading
import webbrowser

import uvicorn

if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
    sys.exit("ffmpeg tapılmadı. Quraşdırın: Windows → 'winget install Gyan.FFmpeg', Mac → 'brew install ffmpeg'.")

HOST = os.environ.get("VF_HOST", "127.0.0.1")
PORT = int(os.environ.get("VF_PORT", "8770"))
if HOST != "127.0.0.1" and not os.environ.get("VF_PASSWORD"):
    sys.exit("Paneli şəbəkəyə açırsınızsa VF_PASSWORD təyin edin.")
if "--no-browser" not in sys.argv:
    threading.Timer(1.5, lambda: webbrowser.open(f"http://127.0.0.1:{PORT}")).start()
uvicorn.run("app.server:app", host=HOST, port=PORT, log_level="warning")
