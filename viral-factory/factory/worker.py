"""Background worker: one thread executes tasks in order; an autopilot loop keeps the plan filled."""
from __future__ import annotations

import queue
import re
import threading
import time
import traceback
from pathlib import Path

from . import brain, planner, publish, reference, store
from .renderers import common, get as get_renderer

STATE = {"current": None, "queue": [], "log": [], "paused_until": 0, "manual": []}
_Q: "queue.Queue[tuple]" = queue.Queue()
_LOCK = threading.Lock()
_started = False


def log(msg: str) -> None:
    with _LOCK:
        STATE["log"].append({"t": time.time(), "text": msg})
        STATE["log"] = STATE["log"][-80:]


def label(task: tuple) -> str:
    kind, args = task[0], task[1]
    return {"analyze": "Referans analizi", "ideas": "Yeni ideyalar", "render": "Render",
            "plugin": "Yeni stil kodu (plugin)", "upload": "YouTube-a yükləmə"}.get(kind, kind) + \
        (f" · {args.get('name', '')}" if args.get("name") else "")


def enqueue(kind: str, **args) -> None:
    task = (kind, args)
    with _LOCK:
        STATE["queue"].append(label(task))
    _Q.put(task)


# ---------------------------------------------------------------- handlers
def do_analyze(ref_id: str, answer: str | None = None, **_):
    ref = store.get_reference(ref_id)
    if ref.get("status") == "new":
        ref["status"] = "downloading"
        store.save_reference(ref)
        ref = reference.ingest(ref_id, url=ref.get("url", ""))
    prompt = brain.analysis_prompt(ref)
    sheet = str(Path(ref["frames"][0]).parent / "contact_sheet.jpg") if ref.get("frames") else None
    text = answer or brain.ask(prompt, ref.get("frames", []) if store.get_settings()["brain"] != "manual"
                               else ([sheet] if sheet else []))
    data = brain.parse_json(text)
    renderer = str(data.get("renderer", "")).strip()
    style = {"id": store.new_id("st"), "name": str(data.get("name") or ref["name"])[:40],
             "ref_id": ref_id, "summary": data.get("summary", ""), "why_viral": data.get("why_viral", []),
             "format": "long" if data.get("format") == "long" else "short",
             "content_rules": data.get("content_rules", []), "topic_directions": data.get("topic_directions", []),
             "default_params": data.get("default_params") or {}, "plugin_brief": data.get("plugin_brief", ""),
             "instructions": ref.get("note", ""), "active": True, "created": time.time()}
    if renderer == "new_plugin" or renderer.startswith("plugin:") and not _plugin_exists(renderer):
        slug = re.sub(r"[^a-z0-9]+", "_", style["name"].lower()).strip("_")[:24] or "custom"
        style.update(renderer=f"plugin:{slug}", status="needs_plugin", active=False)
        store.save_style(style)
        if store.get_settings()["brain"] == "claude_cli":
            enqueue("plugin", style_id=style["id"], name=style["name"])
        else:
            log(f"'{style['name']}' üçün yeni render kodu lazımdır. Bunu yalnız Claude Code rejimi yazır; "
                f"indi ən yaxın hazır stil seçə bilərsiniz (Stillər → Renderer).")
    else:
        if renderer not in [r["id"] for r in _renderers()]:
            renderer = "kinetic"
        style.update(renderer=renderer, status="ok")
        store.save_style(style)
        enqueue("ideas", style_id=style["id"], n=1, fmt=style["format"], name=style["name"] + " (nümunə)")
    ref["status"] = "analyzed"
    ref["style_id"] = style["id"]
    store.save_reference(ref)
    log(f"Analiz hazırdır: {style['name']} → {style['renderer']}")


def _renderers():
    from .renderers import available
    return available()


def _plugin_exists(rid: str) -> bool:
    from .renderers import plugin_path
    return plugin_path(rid.split(":", 1)[1]).exists()


def do_plugin(style_id: str, **_):
    style = store.get_style(style_id)
    name = style["renderer"].split(":", 1)[1]
    ref = store.get_reference(style.get("ref_id", "")) or {}
    res = brain.ask(brain.plugin_prompt(style, name, ref.get("frames", [])), allow_write=True, timeout=2400)
    if not _plugin_exists(style["renderer"]):
        raise brain.BrainError(f"Plugin faylı yaranmadı: {res[-300:]}")
    get_renderer(style["renderer"])  # import check
    style.update(status="ok", active=True)
    store.save_style(style)
    log(f"Yeni stil kodu hazırdır: {name}")
    enqueue("ideas", style_id=style_id, n=1, fmt=style["format"], name=style["name"] + " (nümunə)")


def do_ideas(style_id: str, n: int, fmt: str, answer: str | None = None, **_):
    style = store.get_style(style_id)
    if not style:
        return
    text = answer or brain.ask(brain.ideas_prompt(style, n, fmt))
    specs = brain.normalize_specs(brain.parse_json(text), style, fmt)
    if not specs:
        raise brain.BrainError("Yeni ideya alınmadı (hamısı təkrar və ya səhv formatda idi)")
    store.add_history([s["idea"] for s in specs])
    for sp in specs:
        vid = store.new_id("v")
        store.save_video({"id": vid, "status": "queued", "created": time.time(), "steps": [], **sp})
        enqueue("render", video_id=vid, name=sp["title"][:40])
    log(f"{len(specs)} yeni ideya: {style['name']}")


def do_render(video_id: str, **_):
    v = store.get_video(video_id)
    if not v or v["status"] not in ("queued", "failed", "rendering"):
        return
    store.update_video(video_id, status="rendering", error=None)
    store.log_step(video_id, "Render başladı")
    s = store.get_settings()
    out_dir = store.OUTPUT / "videos"
    out_dir.mkdir(parents=True, exist_ok=True)
    out = out_dir / f"{video_id}.mp4"
    mod = get_renderer(v["renderer"])
    t0 = time.time()
    mod.render({"format": v["format"], "title": v["title"], "params": v["params"]}, out,
               {"quality": s["quality"], "voice": s["voice"]})
    meta = reference.probe(out)
    common.thumbnail(out, out.with_suffix(".jpg"), min(8.0, meta["duration_s"] * 0.3))
    store.update_video(video_id, status="ready", file=str(out), thumb=str(out.with_suffix(".jpg")),
                       duration=meta["duration_s"])
    store.log_step(video_id, f"Hazırdır ({time.time() - t0:.0f} san render)")
    if s.get("autopilot"):
        planner.assign(s["plan"])


def do_upload(**_):
    if not publish.connected():
        log("YouTube qoşulmayıb — yükləmə keçildi")
        return
    planner.unschedule_missed()
    due = sorted((v for v in store.videos() if v["status"] == "scheduled" and not v.get("youtube_id")),
                 key=lambda v: v["publish_at"])
    for v in due:
        try:
            yid = publish.upload(v)
        except publish.PublishError as e:
            log(str(e))
            if "limit" in str(e).lower():
                return
            store.update_video(v["id"], error=str(e))
            continue
        store.update_video(v["id"], youtube_id=yid, status="uploaded")
        log(f"YouTube-a yükləndi (yayım: {v.get('publish_local')}): {v['title'][:50]}")


HANDLERS = {"analyze": do_analyze, "ideas": do_ideas, "render": do_render, "plugin": do_plugin,
            "upload": do_upload}


# ---------------------------------------------------------------- manual answers
def submit_manual(mid: str, answer: str) -> None:
    with _LOCK:
        item = next((m for m in STATE["manual"] if m["id"] == mid), None)
        if item:
            STATE["manual"].remove(item)
    if item:
        _persist_manual()
        enqueue(item["kind"], answer=answer, **item["args"])


def _persist_manual():
    store._write("manual.json", STATE["manual"])  # noqa: SLF001 – same package


def _restore():
    STATE["manual"] = store._read("manual.json", [])  # noqa: SLF001
    for v in store.videos():  # resume interrupted renders after a restart
        if v["status"] in ("queued", "rendering"):
            enqueue("render", video_id=v["id"], name=v["title"][:40])
    for r in store.references():
        if r.get("status") in ("new", "downloading", "frames_ready"):
            r["status"] = "new" if not r.get("frames") else "frames_ready"
            store.save_reference(r)


# ---------------------------------------------------------------- loops
def _run():
    while True:
        task = _Q.get()
        kind, args = task
        with _LOCK:
            lb = label(task)
            if lb in STATE["queue"]:
                STATE["queue"].remove(lb)
            STATE["current"] = lb
        try:
            HANDLERS[kind](**args)
        except brain.ManualNeeded as m:
            with _LOCK:
                STATE["manual"].append({"id": store.new_id("m"), "kind": kind, "label": lb,
                                        "args": {k: v for k, v in args.items() if k != "answer"},
                                        "prompt": m.prompt, "images": m.images})
            _persist_manual()
            log(f"Manual cavab gözlənilir: {lb}")
        except brain.BrainError as e:
            log(f"{lb}: {e}")
            if "limit" in str(e).lower():
                STATE["paused_until"] = time.time() + 1800
                time.sleep(5)
            _mark_failed(kind, args, str(e))
        except Exception as e:  # keep the worker alive whatever happens
            log(f"{lb}: XƏTA {e}")
            traceback.print_exc()
            _mark_failed(kind, args, str(e))
        finally:
            with _LOCK:
                STATE["current"] = None


def _mark_failed(kind, args, err):
    if kind == "render" and args.get("video_id"):
        store.update_video(args["video_id"], status="failed", error=err[:500])
    if kind == "analyze" and args.get("ref_id"):
        r = store.get_reference(args["ref_id"])
        if r:
            r.update(status="failed" if not r.get("frames") else "frames_ready", error=err[:500])
            store.save_reference(r)


_rr = {"short": 0, "long": 0}
_last_upload = 0.0


def _autopilot():
    global _last_upload
    while True:
        time.sleep(20)
        try:
            s = store.get_settings()
            if not s.get("autopilot") or time.time() < STATE["paused_until"]:
                continue
            planner.assign(s["plan"])
            if s.get("auto_upload") and time.time() - _last_upload > 1800 and publish.connected():
                _last_upload = time.time()
                enqueue("upload")
            if not _Q.empty() or STATE["current"] or STATE["manual"]:
                continue
            need = planner.needed(s["plan"])
            pending = sum(1 for v in store.videos() if v["status"] in ("queued", "rendering"))
            if pending:
                continue
            for fmt in ("short", "long"):
                if need[fmt] <= 0:
                    continue
                active = [st for st in store.styles() if st.get("active") and st.get("format") in (fmt, "both")
                          and st.get("status") == "ok" and not (fmt == "long" and st["renderer"] == "physics")]
                if not active:
                    continue
                st = active[_rr[fmt] % len(active)]
                _rr[fmt] += 1
                enqueue("ideas", style_id=st["id"], n=min(5 if fmt == "short" else 2, need[fmt]), fmt=fmt,
                        name=st["name"])
                break
        except Exception:
            traceback.print_exc()


def start():
    global _started
    if _started:
        return
    _started = True
    _restore()
    threading.Thread(target=_run, daemon=True).start()
    threading.Thread(target=_autopilot, daemon=True).start()
