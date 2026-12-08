---
name: claude-code-video-references
description: Vetted notes on 14 shared GitHub repos for code-made video, comics, text-to-motion and Claude video prompt collections, with licenses and verdicts, including one confirmed fake repo to avoid. Use before cloning or running any of them.
---

# Claude-made video / comic repos: verdicts (checked 2026-12-08 from file trees and READMEs)

## DO NOT USE
- **Sarvadh01/aicomicbuilder-generator**: fake. No source code, only README, screenshots and a 112KB index.html; a GitHub Actions workflow with random names and obfuscation commits to the repo every hour to fake activity; invented "184K pulls / PRODUCTION" badges; pushes a Windows "PowerShell Installer" hosted on GitHub Pages. Pattern of a malware lure. Never run what it offers. The real project is LingyiChen-AI/AIComicBuilder. If it was ever run: disconnect, scan, change passwords from a clean device.

## Installed as skills
- lemomo-ai/lemo-opuscar -> skill `lemo-opuscar` (launcher; code MIT, guides/prompts CC BY-NC 4.0, see skill notes).
- JohnHeibel/ClaudeAnimationBase -> skill `claude-animation-base` (guide only, MIT).

## Already known, not installed (too big): kaomei/stickman-video-director (MIT)
One SKILL.md at skills/directing-stickman-videos, repo about 2300 files / 1.7GB. Clone on demand into the scratchpad.

## Reference / apps (not skills), verified licenses
| Repo | What it is | License | Note |
|---|---|---|---|
| LingyiChen-AI/AIComicBuilder | script-to-animated-comic web app (Next.js, AI pipeline) | Apache-2.0 | needs model API keys; self-hosted |
| Yuan-ManX/Innovator | Python AI agent framework for animation/film/game | MIT | early-stage framework; not evaluated |
| TheLocalLab/kimodo.cpp-windows | text-to-3D-motion (NVIDIA Kimodo port), CPU/Vulkan | Apache-2.0 | Windows, build from source, about 17GB of models; has .bat/.ps1 launchers: read before running |
| Jamescd1980/stability-studio | MCP server (138 tools) for Stability Matrix + ComfyUI image/video | MIT | needs local GPU and models; useful with the comfyui-setup skill |
| Vincentwei1021/mg-styles-15 | 15 motion-design styles, each a 10s film with prompt and source | MIT | prompt/style source for Remotion-like work |
| joeseesun/opus-video-prompts | 18 full prompts and 54 public cases of making video by code | no LICENSE file | Chinese; copy ideas, not text |
| yihui-dev/awesome-opus5-5-videos | viral code-made videos with prompts | MIT | |
| athemeroy/awesome-claude-5-5-videos | similar list | CC (variant not checked) | |
| mexicat/pdoom-video, JohnHeibel/PDoomVideo | code-rendered music video examples (three.js / karaoke typography) | MIT (code) | the song is not theirs: do not reuse the audio commercially |

## Rule
Skill-less repos are references. Clone to the scratchpad, read before running, never run installers from unverified repos. Prompts in English for the generation tools.
