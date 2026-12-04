"""Month plan: publishing slots (shorts per day + long videos per week) and slot assignment."""
from __future__ import annotations

from datetime import date, datetime, time, timedelta, timezone
from zoneinfo import ZoneInfo

from . import store


def slots(plan: dict, today: date | None = None) -> list[dict]:
    """All publishing slots of the plan, sorted. Each: {at (UTC ISO), local, format}."""
    tz = ZoneInfo(plan.get("timezone") or "UTC")
    today = today or datetime.now(tz).date()
    start = date.fromisoformat(plan["start_date"]) if plan.get("start_date") else today + timedelta(days=1)
    out = []
    for i in range(int(plan.get("days", 30))):
        day = start + timedelta(days=i)
        for hm in plan.get("short_times", []):
            out.append(_slot(day, hm, tz, "short"))
        if day.weekday() in set(plan.get("long_weekdays", [])):
            out.append(_slot(day, plan.get("long_time", "18:00"), tz, "long"))
    return sorted(out, key=lambda s: s["at"])


def _slot(day: date, hm: str, tz: ZoneInfo, fmt: str) -> dict:
    h, m = (int(x) for x in hm.split(":"))
    local = datetime.combine(day, time(h, m), tz)
    return {"at": local.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "local": local.strftime("%Y-%m-%d %H:%M"), "format": fmt}


def free_slots(plan: dict) -> list[dict]:
    taken = {v.get("publish_at") for v in store.videos() if v.get("publish_at")}
    now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    return [s for s in slots(plan) if s["at"] not in taken and s["at"] > now]


def needed(plan: dict) -> dict:
    """How many shorts / longs are still missing for the plan."""
    fs = free_slots(plan)
    waiting = [v for v in store.videos() if not v.get("publish_at") and v["status"] != "failed"]
    return {
        "short": max(0, sum(1 for s in fs if s["format"] == "short") - sum(1 for v in waiting if v["format"] == "short")),
        "long": max(0, sum(1 for s in fs if s["format"] == "long") - sum(1 for v in waiting if v["format"] == "long")),
    }


def assign(plan: dict) -> int:
    """Give every unscheduled rendered video the earliest free slot of its format."""
    fs = free_slots(plan)
    n = 0
    vids = sorted((v for v in store.videos() if v["status"] == "ready" and not v.get("publish_at")),
                  key=lambda v: v.get("created", 0))
    # rotate styles: avoid two videos of the same style back to back
    by_fmt: dict[str, list] = {"short": [], "long": []}
    for v in vids:
        by_fmt.setdefault(v["format"], []).append(v)
    for fmt, queue in by_fmt.items():
        queue = _interleave(queue)
        for slot in [s for s in fs if s["format"] == fmt]:
            if not queue:
                break
            v = queue.pop(0)
            store.update_video(v["id"], publish_at=slot["at"], publish_local=slot["local"], status="scheduled")
            n += 1
    return n


def _interleave(vids: list[dict]) -> list[dict]:
    groups: dict[str, list] = {}
    for v in vids:
        groups.setdefault(v.get("style_id", ""), []).append(v)
    out = []
    while any(groups.values()):
        for k in list(groups):
            if groups[k]:
                out.append(groups[k].pop(0))
    return out


def unschedule_missed() -> int:
    """Scheduled but not uploaded videos whose time has passed go back to 'ready'."""
    now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    n = 0
    for v in store.videos():
        if v["status"] == "scheduled" and v.get("publish_at", "9") < now:
            store.update_video(v["id"], status="ready", publish_at=None, publish_local=None)
            n += 1
    return n
