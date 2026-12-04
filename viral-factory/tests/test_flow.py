"""End-to-end flow in manual mode (no LLM, no network): reference → style → ideas → render → plan → export."""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

HOME = Path(tempfile.mkdtemp(prefix="vf_test_"))
os.environ["VF_HOME"] = str(HOME)
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from fastapi.testclient import TestClient  # noqa: E402

from app.server import app  # noqa: E402
from factory import store, worker  # noqa: E402


def wait(cond, timeout=120):
    t = time.time()
    while time.time() - t < timeout:
        if cond():
            return True
        time.sleep(0.3)
    raise AssertionError("timeout; log=" + json.dumps(worker.STATE["log"][-5:], ensure_ascii=False))


def make_clip(path: Path):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "testsrc=size=360x640:rate=25",
                    "-t", "4", "-pix_fmt", "yuv420p", str(path)], check=True)


def test_full_manual_flow():
    with TestClient(app) as c:
        c.post("/api/settings", json={"brain": "manual", "voice": "", "quality": "720",
                                      "plan": {"days": 3, "short_times": ["10:00", "19:00"], "long_weekdays": [],
                                               "start_date": ""}})
        clip = HOME / "ref.mp4"
        make_clip(clip)
        with open(clip, "rb") as fh:
            r = c.post("/api/reference", data={"name": "balls", "note": "satisfying"},
                       files={"file": ("ref.mp4", fh, "video/mp4")})
        assert r.status_code == 200, r.text
        wait(lambda: worker.STATE["manual"])
        m = worker.STATE["manual"][0]
        assert "viral" in m["prompt"] and m["images"]
        analysis = {"name": "Ring Escape", "summary": "ball breaks rings", "why_viral": ["question hook"],
                    "format": "short", "renderer": "physics", "content_rules": ["new mechanic each time"],
                    "topic_directions": ["races", "splits"], "default_params": {"duration": 8}}
        c.post(f"/api/manual/{m['id']}", json={"answer": "Here:\n```json\n" + json.dumps(analysis) + "\n```"})
        wait(lambda: store.styles() and worker.STATE["manual"])
        st = store.styles()[0]
        assert st["renderer"] == "physics" and st["status"] == "ok"
        m = worker.STATE["manual"][0]
        assert "Already produced" in m["prompt"]
        specs = [{"idea": f"idea {i}", "title": f"Ball test {i}", "description": "d #shorts", "tags": ["a"],
                  "params": {"mechanic": ["escape", "split", "grow", "race"][i], "rings": 4, "duration": 6,
                             "seed": i}} for i in range(4)]
        c.post(f"/api/manual/{m['id']}", json={"answer": json.dumps(specs)})
        wait(lambda: len(store.videos()) == 4 and all(v["status"] == "ready" for v in store.videos()), 300)
        assert set(store.history()) >= {"idea 0", "idea 3"}
        # duplicates are rejected
        from factory import brain
        assert brain.normalize_specs(specs, st, "short") == []
        r = c.post("/api/plan/assign").json()
        assert r["assigned"] == 4
        vids = store.videos()
        assert all(v["status"] == "scheduled" and v["publish_at"].endswith("Z") for v in vids)
        assert len({v["publish_at"] for v in vids}) == 4
        state = c.get("/api/state").json()
        assert state["plan"]["slots_short"] == 6 and state["plan"]["needed"]["short"] == 2
        r = c.post("/api/export").json()
        assert r["count"] == 4
        out = Path(r["path"])
        assert (out / "schedule.csv").exists() and len(list(out.rglob("*.mp4"))) == 4
        assert c.get(f"/files/video/{vids[0]['id']}").status_code == 200
    shutil.rmtree(HOME, ignore_errors=True)
