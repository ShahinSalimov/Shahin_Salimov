"""Renderer registry: built-in styles + plugins Claude writes into data/plugins/."""
from __future__ import annotations

import importlib.util
from pathlib import Path

from .. import store
from . import explainer, kinetic, physics

BUILTIN = {m.NAME: m for m in (physics, kinetic, explainer)}

PLUGIN_CONTRACT = """A plugin is ONE python file data/plugins/<name>.py that defines:
  NAME = "<name>"
  TITLE = "human readable title"
  SCHEMA = '''text that documents every key of spec["params"] (used to brief the idea writer)'''
  def example_params() -> dict: ...            # one valid params dict
  def render(spec: dict, out: pathlib.Path, ctx: dict) -> pathlib.Path: ...
spec = {"format": "short"|"long", "title": str, "params": {...}}
ctx = {"quality": "1080"|"720", "voice": edge-tts voice name or ""}
Use only numpy, Pillow and ffmpeg, and import helpers from factory.renderers.common:
  frame_size(fmt, quality) → (W, H); FrameWriter(path, W, H, fps).write(PIL image)/close();
  font(size, "bold"|"regular"|"mono"); draw_text_block(draw, text, cx, y, max_w, size, ...);
  narrate(list_of_lines, voice, tmp_dir) → (timeline[(start, dur)], audio np.float32, voiced);
  tone(freq, dur, vol, "pluck"|"square"|"sine"), pad(seconds), mix_at(track, clip, t), silence(s);
  finish(silent_mp4, audio, out) muxes and returns out.
It must render the video file at `out` and return it. No network calls except via narrate()."""


def plugin_path(name: str) -> Path:
    return store.PLUGINS / f"{name}.py"


def load_plugin(name: str):
    path = plugin_path(name)
    if not path.exists():
        raise FileNotFoundError(f"plugin '{name}' not found: {path}")
    spec = importlib.util.spec_from_file_location(f"vf_plugin_{name}", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)  # plugin code is written by your own Claude on your machine
    return mod


def get(renderer: str):
    if renderer in BUILTIN:
        return BUILTIN[renderer]
    if renderer.startswith("plugin:"):
        return load_plugin(renderer.split(":", 1)[1])
    raise KeyError(f"unknown renderer: {renderer}")


def available() -> list[dict]:
    items = [{"id": k, "title": m.TITLE, "builtin": True} for k, m in BUILTIN.items()]
    for p in sorted(store.PLUGINS.glob("*.py")):
        items.append({"id": f"plugin:{p.stem}", "title": f"Plugin: {p.stem}", "builtin": False})
    return items
