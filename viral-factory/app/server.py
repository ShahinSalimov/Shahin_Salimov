"""Web panel API. Runs on your own computer: python run.py → http://127.0.0.1:8770"""
from __future__ import annotations

import hashlib
import os
import secrets
import shutil
import threading
import time
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import FileResponse, JSONResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles

from factory import planner, publish, reference, store, worker
from factory.renderers import available as renderers_available

STATIC = Path(__file__).parent / "static"
PASSWORD = os.environ.get("VF_PASSWORD", "")
_TOKEN = hashlib.sha256((PASSWORD + "vf").encode()).hexdigest() if PASSWORD else ""



@asynccontextmanager
async def _lifespan(_app):
    worker.start()
    yield


app = FastAPI(title="Viral Factory", lifespan=_lifespan)
app.mount("/static", StaticFiles(directory=STATIC), name="static")


@app.middleware("http")
async def _auth(request: Request, call_next):
    if PASSWORD and request.url.path not in ("/login",) and not request.url.path.startswith("/static"):
        if not secrets.compare_digest(request.cookies.get("vf", ""), _TOKEN):
            if request.url.path.startswith("/api") or request.url.path.startswith("/files"):
                return JSONResponse({"detail": "login required"}, status_code=401)
            return RedirectResponse("/login")
    return await call_next(request)


@app.get("/login")
def login_page():
    return FileResponse(STATIC / "login.html")


@app.post("/login")
def login(password: str = Form(...)):
    if not PASSWORD or not secrets.compare_digest(password, PASSWORD):
        return RedirectResponse("/login?bad=1", status_code=303)
    r = RedirectResponse("/", status_code=303)
    r.set_cookie("vf", _TOKEN, httponly=True, samesite="lax", max_age=60 * 60 * 24 * 30)
    return r


@app.get("/")
def index():
    return FileResponse(STATIC / "index.html")


# ---------------------------------------------------------------- state
@app.get("/api/state")
def state():
    s = store.get_settings()
    safe = {**s, "anthropic_key": "••••" if s.get("anthropic_key") else ""}
    vids = sorted(store.videos(), key=lambda v: (v.get("publish_at") or "9999", -v.get("created", 0)))
    slots = planner.slots(s["plan"])
    counts = {}
    for v in vids:
        counts[v["status"]] = counts.get(v["status"], 0) + 1
    return {
        "settings": safe, "styles": store.styles(), "references": store.references(), "videos": vids,
        "worker": {**worker.STATE, "queue_size": len(worker.STATE["queue"])},
        "plan": {"slots_short": sum(1 for x in slots if x["format"] == "short"),
                 "slots_long": sum(1 for x in slots if x["format"] == "long"),
                 "first": slots[0]["local"] if slots else "", "last": slots[-1]["local"] if slots else "",
                 "needed": planner.needed(s["plan"])},
        "counts": counts, "renderers": renderers_available(),
        "youtube": {"connected": publish.connected(), "client_secret": publish.CLIENT_SECRET.exists(),
                    "quota_today": store.quota_used_today()},
        "claude_cli": bool(shutil.which("claude")),
    }


@app.post("/api/settings")
async def settings(request: Request):
    patch = await request.json()
    if patch.get("anthropic_key", "").startswith("••"):
        patch.pop("anthropic_key")
    return {"ok": True, "settings": store.save_settings(patch)}


# ---------------------------------------------------------------- references
@app.post("/api/reference")
async def add_reference(name: str = Form(""), url: str = Form(""), note: str = Form(""),
                        file: UploadFile | None = File(None)):
    if not url and not (file and file.filename):
        raise HTTPException(400, "Link və ya video faylı lazımdır")
    rid = store.new_id("ref")
    ref = {"id": rid, "name": name or (file.filename if file and file.filename else url)[:60], "url": url,
           "note": note, "status": "new", "created": time.time()}
    store.save_reference(ref)
    if file and file.filename:
        d = reference.ref_dir(rid)
        tmp = d / ("upload" + (Path(file.filename).suffix.lower() or ".mp4"))
        with open(tmp, "wb") as fh:
            shutil.copyfileobj(file.file, fh)
        reference.ingest(rid, upload=tmp)
    worker.enqueue("analyze", ref_id=rid, name=ref["name"])
    return {"ok": True, "id": rid}


@app.post("/api/reference/{rid}/analyze")
def reanalyze(rid: str):
    ref = store.get_reference(rid)
    if not ref:
        raise HTTPException(404)
    worker.enqueue("analyze", ref_id=rid, name=ref["name"])
    return {"ok": True}


@app.get("/files/ref/{rid}/sheet")
def ref_sheet(rid: str):
    p = store.REFS / rid / "contact_sheet.jpg"
    if not p.exists() or ".." in rid:
        raise HTTPException(404)
    return FileResponse(p)


# ---------------------------------------------------------------- styles
@app.post("/api/style")
async def create_style(request: Request):
    b = await request.json()
    st = {"id": store.new_id("st"), "name": b.get("name") or b["renderer"], "renderer": b["renderer"],
          "format": b.get("format", "short"), "summary": b.get("summary", ""),
          "instructions": b.get("instructions", ""), "why_viral": [], "content_rules": [],
          "topic_directions": [x.strip() for x in b.get("topics", "").split("\n") if x.strip()],
          "default_params": {}, "active": True, "status": "ok", "created": time.time()}
    store.save_style(st)
    return {"ok": True, "style": st}


@app.patch("/api/style/{sid}")
async def patch_style(sid: str, request: Request):
    st = store.get_style(sid)
    if not st:
        raise HTTPException(404)
    b = await request.json()
    for k in ("active", "instructions", "format", "renderer", "name"):
        if k in b:
            st[k] = b[k]
    if "renderer" in b and not b["renderer"].startswith("plugin:"):
        st["status"] = "ok"
    store.save_style(st)
    return {"ok": True}


@app.delete("/api/style/{sid}")
def del_style(sid: str):
    store.delete_style(sid)
    return {"ok": True}


@app.post("/api/style/{sid}/ideas")
async def style_ideas(sid: str, request: Request):
    b = await request.json()
    st = store.get_style(sid)
    if not st:
        raise HTTPException(404)
    fmt = b.get("format") or ("short" if st["format"] == "both" else st["format"])
    worker.enqueue("ideas", style_id=sid, n=int(b.get("n", 1)), fmt=fmt, name=st["name"])
    return {"ok": True}


# ---------------------------------------------------------------- plan
@app.post("/api/plan/fill")
def plan_fill():
    s = store.get_settings()
    need = planner.needed(s["plan"])
    added = {"short": 0, "long": 0}
    for fmt, n in need.items():
        styles = [st for st in store.styles() if st.get("active") and st.get("status") == "ok"
                  and st.get("format") in (fmt, "both") and not (fmt == "long" and st["renderer"] == "physics")]
        if not styles or n <= 0:
            continue
        batch = 5 if fmt == "short" else 2
        i = 0
        while n > 0:
            st = styles[i % len(styles)]
            k = min(batch, n)
            worker.enqueue("ideas", style_id=st["id"], n=k, fmt=fmt, name=st["name"])
            n -= k
            added[fmt] += k
            i += 1
    return {"ok": True, "queued": added}


@app.post("/api/plan/assign")
def plan_assign():
    return {"ok": True, "assigned": planner.assign(store.get_settings()["plan"])}


@app.post("/api/autopilot")
async def autopilot(request: Request):
    b = await request.json()
    store.save_settings({"autopilot": bool(b.get("on")), "auto_upload": bool(b.get("upload", False))})
    if not b.get("on"):
        worker.STATE["paused_until"] = 0
    return {"ok": True}


# ---------------------------------------------------------------- videos
def _video(vid: str) -> dict:
    v = store.get_video(vid)
    if not v:
        raise HTTPException(404)
    return v


@app.get("/files/video/{vid}")
def video_file(vid: str, download: int = 0):
    v = _video(vid)
    if not v.get("file") or not Path(v["file"]).exists():
        raise HTTPException(404)
    return FileResponse(v["file"], media_type="video/mp4",
                        filename=(v["title"][:60] + ".mp4") if download else None)


@app.get("/files/thumb/{vid}")
def video_thumb(vid: str):
    v = _video(vid)
    if not v.get("thumb") or not Path(v["thumb"]).exists():
        raise HTTPException(404)
    return FileResponse(v["thumb"])


@app.patch("/api/video/{vid}")
async def patch_video(vid: str, request: Request):
    _video(vid)
    b = await request.json()
    fields = {k: b[k] for k in ("title", "description", "tags") if k in b}
    if b.get("unschedule"):
        fields.update(publish_at=None, publish_local=None, status="ready")
    store.update_video(vid, **fields)
    return {"ok": True}


@app.post("/api/video/{vid}/rerender")
def rerender(vid: str):
    v = _video(vid)
    store.update_video(vid, status="queued", error=None)
    worker.enqueue("render", video_id=vid, name=v["title"][:40])
    return {"ok": True}


@app.delete("/api/video/{vid}")
def delete_video(vid: str):
    v = _video(vid)
    for k in ("file", "thumb"):
        if v.get(k):
            Path(v[k]).unlink(missing_ok=True)
    store.delete_video(vid)
    return {"ok": True}


# ---------------------------------------------------------------- publishing
@app.post("/api/youtube/client_secret")
async def client_secret(file: UploadFile = File(...)):
    data = await file.read()
    if b"client_id" not in data:
        raise HTTPException(400, "Bu client_secret.json faylı deyil")
    publish.CLIENT_SECRET.write_bytes(data)
    return {"ok": True}


@app.post("/api/youtube/connect")
def yt_connect():
    def go():
        try:
            worker.log(publish.connect())
        except Exception as e:  # shown in the panel log
            worker.log(f"YouTube qoşulmadı: {e}")
    threading.Thread(target=go, daemon=True).start()
    return {"ok": True, "message": "Brauzerdə Google giriş pəncərəsi açılır"}


@app.post("/api/youtube/upload")
def yt_upload():
    worker.enqueue("upload")
    return {"ok": True}


@app.post("/api/export")
def export():
    vids = [v for v in store.videos() if v["status"] == "scheduled" and not v.get("exported")
            and v.get("file")]
    if not vids:
        raise HTTPException(400, "İxrac üçün planlanmış (scheduled) yeni video yoxdur")
    root = publish.export_studio(vids)
    return {"ok": True, "path": str(root), "count": len(vids)}


# ---------------------------------------------------------------- manual mode
@app.post("/api/manual/{mid}")
async def manual_answer(mid: str, request: Request):
    b = await request.json()
    worker.submit_manual(mid, b.get("answer", ""))
    return {"ok": True}


@app.get("/files/manual-image")
def manual_image(path: str):
    p = Path(path).resolve()
    if store.REFS.resolve() not in p.parents or not p.exists():
        raise HTTPException(404)
    return FileResponse(p)
