---
name: comfyui-setup
description: How to install and run ComfyUI (open-source node-based image/video generation, Wan/LTX/Flux workflows) and call it through its local API. Use when the user wants local or self-hosted AI video/image generation, or a ComfyUI workflow as an API.
---

# ComfyUI setup (from the official README, Comfy-Org/ComfyUI, GPL-3.0)

Needs a machine with a GPU for video models. The Claude cloud container has no GPU, so install on the user's computer or a rented GPU box, not here. Say this up front instead of attempting it in the container.

## Install options (easiest first)
1. Comfy Desktop installer (Windows/macOS): https://www.comfy.org/download
2. Windows portable build: unzip and run (docs/installation.md in the repo).
3. comfy-cli: `pip install comfy-cli && comfy install`
4. Manual: working PyTorch first (see docs/installation.md), then
   `git clone https://github.com/Comfy-Org/ComfyUI.git && cd ComfyUI && pip install -r requirements.txt && python main.py`
   Python 3.12-3.14 recommended; Nvidia 20-series and up needs torch built for cu130+.
5. Hosted: Comfy Cloud / Developer Platform (paid, not free).

## Models and workflows
- Maintained ready-to-run templates: https://comfy.org/workflows/ (video: Wan2.2, LTX-Video; image: Flux and others).
- Put model files in `models/` subfolders (checkpoints, diffusion_models, vae, text_encoders, loras) as each template says. Check each model's license before commercial client use.
- Custom nodes via ComfyUI-Manager.
- Offline mode: `--offline` disables the optional paid Comfy API nodes; `--disable-partner-nodes` disables only those.

## Using it from code/automation (n8n, scripts)
- Export a workflow in API format and drive the local server; docs: https://docs.comfy.org/development/comfyui-server/api-examples
- Default server is local; do not expose it to the internet without auth.

## Workflow for Shahin's tasks
- Realistic ad shot: image model for the first frame (keep reference faces/logos fixed via reference/IP-adapter style nodes) then image-to-video model. Prompts in English.
- If no GPU is available, use the connected services instead (openart, kling, veo via skills) and say why.
- Not verified here: exact VRAM needed per model; read each template page.
