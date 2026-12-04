"""The 'brain': Claude analyses references, invents new ideas and (optionally) writes new renderers.

Three modes (Settings → brain):
  claude_cli  – runs your local Claude Code (`claude -p`), billed to your Claude subscription, no API key
  anthropic   – Anthropic API key (pay per token)
  manual      – free: the panel shows the prompt, you paste it into claude.ai and paste the answer back
"""
from __future__ import annotations

import json
import re
import shutil
import subprocess

from . import store
from .renderers import BUILTIN, PLUGIN_CONTRACT, get as get_renderer


class ManualNeeded(Exception):
    """Raised in manual mode: the prompt must be answered by the user in claude.ai."""

    def __init__(self, prompt: str, images: list[str] | None = None):
        super().__init__("manual answer needed")
        self.prompt = prompt
        self.images = images or []


class BrainError(RuntimeError):
    pass


# ---------------------------------------------------------------- transport
def ask(prompt: str, images: list[str] | None = None, *, allow_write: bool = False,
        timeout: int = 1200, force_mode: str | None = None) -> str:
    s = store.get_settings()
    mode = force_mode or s["brain"]
    if mode == "manual":
        raise ManualNeeded(prompt, images)
    if mode == "anthropic":
        return _anthropic(prompt, images, s)
    return _claude_cli(prompt, images, s, allow_write, timeout)


def _claude_cli(prompt, images, s, allow_write, timeout) -> str:
    exe = shutil.which("claude")
    if not exe:
        raise BrainError("Claude Code tapılmadı. Quraşdırın: npm install -g @anthropic-ai/claude-code, "
                         "sonra terminalda bir dəfə `claude` yazıb hesabınıza daxil olun. "
                         "Və ya Ayarlarda 'manual' rejimini seçin.")
    if images:
        prompt = ("First use the Read tool to look at these frames of the reference video, in order:\n"
                  + "\n".join(images) + "\n\n" + prompt)
    tools = "Read,Write,Edit,Bash(python:*),Bash(python3:*),Bash(ffprobe:*)" if allow_write else "Read"
    cmd = [exe, "-p", "--output-format", "text", "--allowedTools", tools]
    if allow_write:
        cmd += ["--permission-mode", "acceptEdits"]
    if s.get("claude_cli_model"):
        cmd += ["--model", s["claude_cli_model"]]
    try:
        r = subprocess.run(cmd, input=prompt, capture_output=True, text=True, encoding="utf-8",
                           timeout=timeout, cwd=str(store.ROOT))
    except subprocess.TimeoutExpired as e:
        raise BrainError("Claude Code vaxtında cavab vermədi") from e
    out = (r.stdout or "").strip()
    if r.returncode != 0 or not out:
        msg = (r.stderr or r.stdout or "").strip()[-600:]
        if "limit" in msg.lower():
            raise BrainError("Claude istifadə limiti doldu. Limit sıfırlanandan sonra 'Davam et' basın. " + msg)
        raise BrainError(f"Claude Code xətası: {msg}")
    return out


def _anthropic(prompt, images, s) -> str:
    if not s.get("anthropic_key"):
        raise BrainError("Anthropic API açarı yoxdur (Ayarlar)")
    import base64
    import anthropic

    content = []
    for path in images or []:
        data = base64.b64encode(open(path, "rb").read()).decode()
        content.append({"type": "image", "source": {"type": "base64", "media_type": "image/jpeg", "data": data}})
    content.append({"type": "text", "text": prompt})
    client = anthropic.Anthropic(api_key=s["anthropic_key"])
    try:
        with client.messages.stream(model=s.get("anthropic_model") or "claude-sonnet-5-5", max_tokens=16000,
                                    messages=[{"role": "user", "content": content}]) as st:
            msg = st.get_final_message()
    except anthropic.APIError as e:
        raise BrainError(f"Anthropic API xətası: {e}") from e
    return "".join(b.text for b in msg.content if getattr(b, "type", "") == "text")


def parse_json(text: str):
    """Pull the first JSON object/array out of a model answer (handles ```json fences)."""
    m = re.search(r"```(?:json)?\s*(.+?)```", text, re.S)
    if m:
        text = m.group(1)
    starts = [i for i in (text.find("{"), text.find("[")) if i >= 0]
    if not starts:
        raise BrainError("Cavabda JSON tapılmadı")
    start = min(starts)
    opener = text[start]
    closer = "}" if opener == "{" else "]"
    end = text.rfind(closer)
    try:
        return json.loads(text[start:end + 1])
    except json.JSONDecodeError as e:
        raise BrainError(f"JSON oxunmadı: {e}") from e


# ---------------------------------------------------------------- prompts
def renderer_menu() -> str:
    from .renderers import available

    lines = []
    for r in available():
        mod = get_renderer(r["id"])
        lines.append(f"- {r['id']}: {mod.TITLE}\n{mod.SCHEMA}")
    return "\n\n".join(lines)


def analysis_prompt(ref: dict) -> str:
    s = store.get_settings()
    return f"""You are a viral short-form video strategist and motion designer.
I am giving you frames of a reference video that went viral (metadata below). Study it.
Your job: describe its FORMAT and why it works, so we can produce many ORIGINAL videos in the same
format and logic — never copies (new ideas, new texts, new visuals, our own music).

Reference metadata: {json.dumps(ref.get('meta', {}), ensure_ascii=False)}
Source title/description (may be empty): {ref.get('source_text', '')[:1500]}
What the owner liked about it: {ref.get('note', '')}
Output language for viewer-facing texts: {s['language']}

We can render these styles programmatically (no stock footage, no AI video models):
{renderer_menu()}

If none of them can reproduce the core visual mechanic, set "renderer" to "new_plugin" and write a
precise "plugin_brief" (what is on screen, how it moves, timing, sound, text overlays, 9:16 or 16:9)
so a programmer can build it with Python + Pillow + numpy + ffmpeg.

Answer ONLY with JSON:
{{
 "name": "short style name, latin letters",
 "summary": "what the video is in 2 sentences",
 "why_viral": ["hook mechanics", "retention mechanics", "share/comment trigger", "..."],
 "format": "short" or "long",
 "renderer": "one of the ids above or new_plugin",
 "renderer_reason": "...",
 "content_rules": ["rules every new video in this style must follow"],
 "topic_directions": ["10-20 broad directions for new ideas, all different from the reference"],
 "default_params": {{ ...valid params for the chosen renderer... }},
 "plugin_brief": "only for new_plugin"
}}"""


def ideas_prompt(style: dict, n: int, fmt: str) -> str:
    s = store.get_settings()
    mod = get_renderer(style["renderer"])
    hist = store.history()[-250:]
    length = ("vertical Short, 15-60 seconds" if fmt == "short"
              else "horizontal long video, 6-12 minutes (many lines/steps)")
    return f"""You produce ORIGINAL videos for a YouTube channel in a proven viral format.
Style "{style['name']}": {style.get('summary', '')}
Why it works: {json.dumps(style.get('why_viral', []), ensure_ascii=False)}
Rules: {json.dumps(style.get('content_rules', []), ensure_ascii=False)}
Idea directions: {json.dumps(style.get('topic_directions', []), ensure_ascii=False)}
Extra instructions from the owner: {style.get('instructions', '')}
Video length/format: {length}
Viewer-facing language: {s['language']}

Renderer and its params:
{mod.SCHEMA}
Example params: {json.dumps(style.get('default_params') or mod.example_params(), ensure_ascii=False)}

Already produced ideas — DO NOT repeat or closely paraphrase any of them:
{json.dumps(hist, ensure_ascii=False)}

Create {n} NEW videos. Each one a clearly different idea (different topic, mechanic, emotion or twist).
Facts must be true. No copyrighted characters, brands, song lyrics or real people.
Answer ONLY with a JSON array of {n} objects:
[{{"idea": "one-line idea (used to avoid repeats)",
   "title": "YouTube title, max 90 chars, curiosity, no clickbait lies",
   "description": "2-4 lines + 3-5 hashtags",
   "tags": ["8-15 tags"],
   "params": {{ ...valid params for renderer {style['renderer']} ... }} }}]"""


def plugin_prompt(style: dict, name: str, ref_frames: list[str]) -> str:
    return f"""Write a new video renderer plugin for my viral video factory (project root = current dir).
Style: {style['name']} — {style.get('summary', '')}
What to build: {style.get('plugin_brief', '')}
Reference frames (look at them with Read): {', '.join(ref_frames)}
The result must be ORIGINAL: same format and mechanic, our own visuals, our own synthesized sound.

{PLUGIN_CONTRACT}

Write the file data/plugins/{name}.py (NAME = "{name}"). Then test it:
  python -c "import sys;sys.path.insert(0,'.');from factory.renderers import load_plugin;from pathlib import Path;m=load_plugin('{name}');print(m.render({{'format':'short','params':m.example_params()}},Path('output/_plugin_test_{name}.mp4'),{{'quality':'720','voice':''}}))"
Fix errors until it renders a playable mp4. Reply with one line: DONE or the error you could not fix."""


# ---------------------------------------------------------------- high level
def normalize_specs(raw, style: dict, fmt: str) -> list[dict]:
    if isinstance(raw, dict):
        raw = raw.get("videos") or raw.get("items") or [raw]
    hist = {h.lower().strip() for h in store.history()}
    out = []
    for it in raw if isinstance(raw, list) else []:
        if not isinstance(it, dict) or not isinstance(it.get("params"), dict):
            continue
        idea = str(it.get("idea") or it.get("title") or "").strip()
        if not idea or idea.lower() in hist:
            continue
        hist.add(idea.lower())
        out.append({"idea": idea, "title": str(it.get("title", idea))[:100],
                    "description": str(it.get("description", "")),
                    "tags": [str(t) for t in it.get("tags", [])][:20],
                    "params": {**(style.get("default_params") or {}), **it["params"]},
                    "format": fmt, "renderer": style["renderer"], "style_id": style["id"]})
    return out


def builtin_renderer_ids() -> list[str]:
    return list(BUILTIN)
