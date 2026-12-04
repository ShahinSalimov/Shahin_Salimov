"""JSON storage: settings, styles, references, videos, idea history.

Everything lives in data/ (git-ignored). One lock guards all reads/writes, so the
web panel and the background worker never corrupt each other's files.
"""
from __future__ import annotations

import copy
import json
import os
import threading
import time
import uuid
from pathlib import Path

ROOT = Path(os.environ.get("VF_HOME", Path(__file__).resolve().parent.parent))
DATA = ROOT / "data"
OUTPUT = ROOT / "output"
REFS = DATA / "references"
PLUGINS = DATA / "plugins"
for _d in (DATA, OUTPUT, REFS, PLUGINS):
    _d.mkdir(parents=True, exist_ok=True)

_LOCK = threading.RLock()

DEFAULT_SETTINGS = {
    # LLM: "claude_cli" (your Claude subscription via Claude Code), "anthropic" (API key), "manual"
    "brain": "claude_cli",
    "anthropic_key": "",
    "anthropic_model": "claude-sonnet-5-5",
    "claude_cli_model": "",          # empty = Claude Code default
    "language": "English",           # language of titles, texts and voice-over
    "voice": "en-US-GuyNeural",      # edge-tts voice (free); "" = no voice
    "quality": "1080",               # 1080 or 720
    "plan": {
        "start_date": "",            # YYYY-MM-DD, empty = tomorrow
        "days": 30,
        "timezone": "Asia/Baku",
        "short_times": ["10:00", "19:00"],
        "long_weekdays": [2, 5],     # 0=Mon … 6=Sun
        "long_time": "18:00",
    },
    "youtube": {
        "daily_upload_limit": 6,     # 10 000 quota units / 1 600 per upload
        "category_id": "22",
        "made_for_kids": False,
    },
}


def _read(name: str, default):
    p = DATA / name
    if not p.exists():
        return copy.deepcopy(default)
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return copy.deepcopy(default)


def _write(name: str, value) -> None:
    p = DATA / name
    tmp = p.with_suffix(".tmp")
    tmp.write_text(json.dumps(value, ensure_ascii=False, indent=2), encoding="utf-8")
    os.replace(tmp, p)


def _merge(base: dict, extra: dict) -> dict:
    out = copy.deepcopy(base)
    for k, v in (extra or {}).items():
        out[k] = _merge(out[k], v) if isinstance(v, dict) and isinstance(out.get(k), dict) else v
    return out


# ---------------------------------------------------------------- settings
def get_settings() -> dict:
    with _LOCK:
        return _merge(DEFAULT_SETTINGS, _read("settings.json", {}))


def save_settings(patch: dict) -> dict:
    with _LOCK:
        s = _merge(get_settings(), patch)
        _write("settings.json", s)
        return s


# ---------------------------------------------------------------- generic collections
def _all(name: str) -> list[dict]:
    return _read(name, [])


def _upsert(name: str, item: dict) -> dict:
    with _LOCK:
        items = _all(name)
        for i, it in enumerate(items):
            if it["id"] == item["id"]:
                items[i] = item
                break
        else:
            items.append(item)
        _write(name, items)
        return item


def _delete(name: str, item_id: str) -> None:
    with _LOCK:
        _write(name, [it for it in _all(name) if it["id"] != item_id])


def new_id(prefix: str) -> str:
    return f"{prefix}_{time.strftime('%m%d%H%M%S')}_{uuid.uuid4().hex[:4]}"


# references (uploaded / linked viral videos)
def references() -> list[dict]:
    with _LOCK:
        return _all("references.json")


def save_reference(r: dict) -> dict:
    return _upsert("references.json", r)


def get_reference(rid: str) -> dict | None:
    return next((r for r in references() if r["id"] == rid), None)


# styles (what to produce; built from a reference or a built-in renderer)
def styles() -> list[dict]:
    with _LOCK:
        return _all("styles.json")


def save_style(s: dict) -> dict:
    return _upsert("styles.json", s)


def get_style(sid: str) -> dict | None:
    return next((s for s in styles() if s["id"] == sid), None)


def delete_style(sid: str) -> None:
    _delete("styles.json", sid)


# videos (specs → rendered mp4 → scheduled/uploaded)
def videos() -> list[dict]:
    with _LOCK:
        return _all("videos.json")


def save_video(v: dict) -> dict:
    v["updated"] = time.time()
    return _upsert("videos.json", v)


def get_video(vid: str) -> dict | None:
    return next((v for v in videos() if v["id"] == vid), None)


def delete_video(vid: str) -> None:
    _delete("videos.json", vid)


def update_video(vid: str, **fields) -> dict | None:
    with _LOCK:
        v = get_video(vid)
        if v is None:
            return None
        v.update(fields)
        return save_video(v)


def log_step(vid: str, text: str) -> None:
    with _LOCK:
        v = get_video(vid)
        if v is None:
            return
        v.setdefault("steps", []).append({"t": time.time(), "text": text})
        v["stage"] = text
        save_video(v)


# idea history (to never repeat an idea)
def history() -> list[str]:
    with _LOCK:
        return _read("history.json", [])


def add_history(entries: list[str]) -> None:
    with _LOCK:
        h = history()
        h.extend(entries)
        _write("history.json", h[-2000:])


# youtube quota counter
def quota_used_today() -> int:
    q = _read("quota.json", {})
    return q.get(time.strftime("%Y-%m-%d"), 0)


def add_quota(n: int = 1) -> None:
    with _LOCK:
        day = time.strftime("%Y-%m-%d")
        q = _read("quota.json", {})
        _write("quota.json", {day: q.get(day, 0) + n})
