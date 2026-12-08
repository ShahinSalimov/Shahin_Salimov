---
name: claude-skill-libraries-repos
description: Index of large verified GitHub skill/agent libraries (anthropics/skills, addyosmani/agent-skills, wshobson/agents, VoltAgent/awesome-agent-skills, marketingskills and more) to search when a task has no installed skill. Use to find and install new skills.
---

# Skill Libraries (search here first for gaps)
Verified via GitHub search API on 2026-12-08.

- anthropics/skills (205k, Apache-2.0 per skill) - official skills. INSTALLED with anthropic- prefix: algorithmic-art, pdf, frontend-design, web-artifacts-builder, webapp-testing, skill-creator, mcp-builder. Also INSTALLED later: canvas-design, theme-factory (anthropic- prefix). Not installed: docx, pptx, xlsx (already provided by document-skills plugin), slack-gif-creator, brand-guidelines, doc-coauthoring, internal-comms
- coreyhaines31/marketingskills (MIT, 65k) - ~50 marketing skills; 17 installed with mkt- prefix (social, video, image, ad-creative, copywriting, content-strategy, seo-audit, ads, emails, launch, influencer-marketing, ai-seo, programmatic-seo, cold-email, offers, pricing, referrals). ~30 more remain in the repo
- nextlevelbuilder/ui-ux-pro-max-skill (MIT, 160k) - also has brand, design-system, slides, ui-styling skills
- addyosmani/agent-skills (MIT, 123k), wshobson/agents (MIT, 43k), VoltAgent/awesome-agent-skills (MIT, 38k, 1000+ skills index)
- Leonxlnx/taste-skill (MIT, 127k), pbakaus/impeccable (Apache-2.0, 124k) - design taste/polish
- msitarzewski/agency-agents (MIT, 174k), affaan-m/ECC (MIT, 319k)
- obsidianmd/obsidian-skills (MIT, 57k), K-Dense-AI/scientific-agent-skills (MIT, 60k)
- punkpeye/awesome-mcp-servers (MIT, 99k) - MCP server index
- cheaper-inference/OmniRoute (MIT, 93k) - claims free-tier LLM routing; verify before trusting any key/proxy setup

## How to install one on demand
1. `git clone --depth 1 https://github.com/OWNER/REPO` into the scratchpad.
2. Read SKILL.md fully and `grep -rEn 'curl.*\|.*sh|base64 -d|eval|\.ssh'` over the skill folder.
3. Copy only the skill folder (not the whole repo) to `.claude/skills/<name>/`, make frontmatter `name` equal the folder name.
4. Commit on the development branch.

## Second batch (10 "blind spot" skills), verified 2026-12-08
Installed as-is: unslop (heydamir/unslop, CC BY 4.0, keep attribution), diagram-design (cathrynlavery, MIT), humanizer (blader, MIT), book-to-skill (virgiliojr94, MIT), ponytail (DietrichGebert, MIT; session-wide "minimal code" mode for coding tasks, say "stop ponytail" to turn off), last30days (mvanhorn, MIT; 20MB; most sources want API keys such as SCRAPECREATORS, XAI, OPENAI, BRAVE; which sources work without a key is not verified).
Already present: ui-ux-pro-max (installed earlier), superpowers (plugin).
Not installed on purpose:
- JuliusBrussee/caveman (Apache-2.0/MIT): makes every reply terse. Conflicts with Shahin's preference for detailed answers; install only if he asks.
- D4Vinci/Scrapling (BSD-3): its purpose is bypassing anti-bot and Cloudflare protection on pages. Use official APIs or connectors for client data; for plain public pages web fetch is enough. Install only if Shahin confirms a lawful, permitted target.

## Third batch (motion/animation), installed 2026-12-08
- greensock/gsap-skills (MIT): gsap-core, gsap-timeline, gsap-scrolltrigger, gsap-plugins, gsap-utils, gsap-react, gsap-frameworks, gsap-performance. For web animation in client sites. Check GSAP's own license terms for commercial client work before shipping.
- LottieFiles/motion-design-skill (MIT): motion-design.
