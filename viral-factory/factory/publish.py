"""Publishing: YouTube Data API upload with scheduled publishAt, or export for YouTube Studio bulk upload."""
from __future__ import annotations

import csv
import re
import shutil
from datetime import datetime, timezone
from pathlib import Path

from . import store

SCOPES = ["https://www.googleapis.com/auth/youtube.upload"]
CLIENT_SECRET = store.DATA / "client_secret.json"
TOKEN = store.DATA / "youtube_token.json"


class PublishError(RuntimeError):
    pass


# ---------------------------------------------------------------- YouTube API
def _credentials(interactive: bool):
    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials

    creds = Credentials.from_authorized_user_file(str(TOKEN), SCOPES) if TOKEN.exists() else None
    if creds and creds.expired and creds.refresh_token:
        creds.refresh(Request())
        TOKEN.write_text(creds.to_json(), encoding="utf-8")
    if creds and creds.valid:
        return creds
    if not interactive:
        raise PublishError("YouTube hesabı qoşulmayıb (Panel → YouTube → Hesabı qoş)")
    if not CLIENT_SECRET.exists():
        raise PublishError("client_secret.json yüklənməyib (README, addım 'YouTube API')")
    from google_auth_oauthlib.flow import InstalledAppFlow

    flow = InstalledAppFlow.from_client_secrets_file(str(CLIENT_SECRET), SCOPES)
    creds = flow.run_local_server(port=0, open_browser=True)  # opens Google consent in your browser
    TOKEN.write_text(creds.to_json(), encoding="utf-8")
    return creds


def connect() -> str:
    _credentials(interactive=True)
    return "YouTube hesabı qoşuldu"


def connected() -> bool:
    return TOKEN.exists()


def upload(v: dict) -> str:
    """Uploads one video as private with publishAt → YouTube publishes it itself at that time."""
    from googleapiclient.discovery import build
    from googleapiclient.errors import HttpError
    from googleapiclient.http import MediaFileUpload

    s = store.get_settings()["youtube"]
    if store.quota_used_today() >= int(s["daily_upload_limit"]):
        raise PublishError("Bugünkü yükləmə limiti doldu (YouTube API kvotası). Sabah davam edəcək.")
    yt = build("youtube", "v3", credentials=_credentials(interactive=False), cache_discovery=False)
    title = v["title"][:100]
    if v["format"] == "short" and "#shorts" not in (title + v.get("description", "")).lower():
        v["description"] = v.get("description", "") + "\n#shorts"
    status = {"privacyStatus": "private", "selfDeclaredMadeForKids": bool(s["made_for_kids"])}
    if v.get("publish_at"):
        if v["publish_at"] <= datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"):
            raise PublishError("Yayım vaxtı keçib — videonu yenidən planlayın")
        status["publishAt"] = v["publish_at"]
    body = {"snippet": {"title": title, "description": v.get("description", "")[:4900],
                        "tags": v.get("tags", [])[:30], "categoryId": str(s["category_id"])},
            "status": status}
    media = MediaFileUpload(v["file"], chunksize=8 * 1024 * 1024, resumable=True, mimetype="video/mp4")
    try:
        req = yt.videos().insert(part="snippet,status", body=body, media_body=media)
        resp = None
        while resp is None:
            _, resp = req.next_chunk()
    except HttpError as e:
        txt = str(e)
        if "quotaExceeded" in txt or "uploadLimitExceeded" in txt:
            store.add_quota(999)
            raise PublishError("YouTube bugünkü limiti doldurdu. Sabah davam edəcək.") from e
        raise PublishError(f"YouTube xətası: {txt[:300]}") from e
    store.add_quota(1)
    return resp["id"]


# ---------------------------------------------------------------- Studio export (no API needed)
def _slug(text: str) -> str:
    return re.sub(r"[^a-zA-Z0-9]+", "_", text).strip("_")[:50] or "video"


def export_studio(videos: list[dict]) -> Path:
    """Copies scheduled videos into output/studio/<date>/ with a .txt card each + schedule.csv.

    In YouTube Studio: Create → Upload videos → select up to 15 files, then for each one paste the
    title/description from its .txt and set Visibility → Schedule → the date/time from the card.
    """
    root = store.OUTPUT / "studio"
    root.mkdir(parents=True, exist_ok=True)
    rows = []
    for v in sorted(videos, key=lambda x: x.get("publish_at") or "~"):
        day = (v.get("publish_local") or "unscheduled")[:10]
        d = root / day
        d.mkdir(parents=True, exist_ok=True)
        hm = (v.get("publish_local") or "0000 00:00")[11:16].replace(":", "")
        base = f"{hm}_{v['format']}_{_slug(v['title'])}"
        shutil.copy2(v["file"], d / f"{base}.mp4")
        card = (f"PUBLISH (local time): {v.get('publish_local') or '-'}\n\nTITLE:\n{v['title']}\n\n"
                f"DESCRIPTION:\n{v.get('description', '')}\n\nTAGS:\n{', '.join(v.get('tags', []))}\n")
        (d / f"{base}.txt").write_text(card, encoding="utf-8")
        rows.append([v.get("publish_local") or "", v["format"], f"{day}/{base}.mp4", v["title"]])
        store.update_video(v["id"], exported=True)
    with open(root / "schedule.csv", "w", newline="", encoding="utf-8-sig") as fh:
        w = csv.writer(fh)
        w.writerow(["publish_local", "format", "file", "title"])
        w.writerows(rows)
    return root
