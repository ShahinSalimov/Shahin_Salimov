---
name: animasofff
description: Use when the user says "animasofff hazırla" (or just "animasofff"), or asks for a gritty hand-drawn 2D satirical animation (charcoal/pencil texture, desaturated grey-sepia world, one single color accent, melancholic social-commentary mood). Produces original story concepts, a locked style block, character sheets, copy-ready English image and video prompts, and second-by-second scenarios with a separate prompt per shot.
---

# animasofff: Gritty Hand-Drawn Satirical Animation Style

## 0. STANDING RULE: "animasofff hazırla"

When the user writes **"animasofff hazırla"** (no other details needed), always deliver exactly this package, without asking questions:

| # | Format | Length | Aspect | Shots |
|---|---|---|---|---|
| 1 | **LONG** (YouTube) | 90-120 s | 16:9 | 12-15 shots, about 8 s each |
| 2 | **SHORT A** (Reels/TikTok/Shorts) | 30 s | 9:16 | 5 shots (structure in section 6) |
| 3 | **SHORT B** (Reels/TikTok/Shorts) | 30 s | 9:16 | 5 shots (structure in section 6) |

The three animations are **three different stories** (not cut-downs of each other), each with its own theme, its own character and its own accent color.

### Never repeat: the history check (mandatory)

1. **Before writing**, read `.claude/skills/animasofff/history.md`.
2. Each new animation must differ from **every** entry in the history and from the other two in the same package in all of these: **theme**, **central metaphor**, **accent object + color**, **main character**, **ending type**. Titles must be new as well.
3. Rotate settings (city, village, office, sea, school, hospital, market, space, etc.) and character types (age, gender, profession) so that consecutive packages also feel different, not just technically distinct.
4. **After delivering**, append the three new entries to `history.md` (in the table format given there, with today's date), then commit and push the file to the current working branch, so the history survives across sessions. If the push fails, tell the user.

If the user adds details (a brand, a topic, a length), keep the package of 1 long + 2 short and apply the details, still under the no-repeat check.

### YOU MAKE THE ANIMATIONS (user's rule)

"animasofff hazırla" means **Claude produces the finished animation videos itself**. The user does NOT want prompts. Do not hand over prompt lists; use prompts only internally.

Pipeline (kie.ai is connected via proxy, no key needed; send `Authorization: Bearer dummy`):
1. Check balance first: `GET https://api.kie.ai/api/v1/chat/credit`. If generation returns `code 402`, stop and tell the user (in Azerbaijani) that credits must be topped up at kie.ai; do not substitute prompt lists.
2. Keyframes: `POST https://api.kie.ai/api/v1/jobs/createTask` with `{"model":"google/imagen4","input":{"prompt":"...","aspect_ratio":"16:9" or "9:16","negative_prompt":"..."}}`.
3. Clips: image-to-video on the same endpoint, e.g. `wan/2-6-image-to-video` (`image_urls` array, `duration` "5"/"10"/"15", keeps the image's aspect ratio, includes audio) or `kling/v2-1-pro` (`image_url`, `duration` "5"/"10").
4. Poll `GET https://api.kie.ai/api/v1/jobs/recordInfo?taskId=...` until `data.state` is `success`; parse `data.resultJson` (a JSON string) for `resultUrls`. Check `code` in every response body (errors come with HTTP 200).
5. Download clips, join them in order with ffmpeg (add music/ambience if the clips have none), and deliver the final MP4 files to the user (SendUserFile), saved under `animasofff_output/` in the project.
6. Then log the package in `history.md` as before.

Write a short summary for the user in Azerbaijani: title, logline, length, and the files. No prompts.

### Package output format (internal planning only)

For each of the 3 animations, in this order:
1. **Title + one-line logline** (logline in Azerbaijani)
2. **Concept**: theme, metaphor, accent object + color, ending (short table)
3. **CHARACTER line** (English, from the template in section 4)
4. **Character sheet prompt** (English)
5. **Second-by-second scenario table** (Azerbaijani descriptions)
6. **Per shot**: one image prompt + one video prompt, each in its own code block, each containing the full STYLE BLOCK and CHARACTER line
7. **Sound/music note** (one or two lines)

## Source and honesty note

This style was derived from the thumbnail and title of a short animation ("WORK | EAT | REPEAT", Osaid Films | Animation) shared by the user. The video itself, its story and its motion could not be watched. Everything below describes the **visual style and genre**, which is generic and reusable. It is not a recreation of that film.

- Never reproduce that film's specific characters, scenes, title or story.
- Always create **original** characters and stories in this style.
- Do not present the source's motion or pacing as known: the motion rules below are a recommended interpretation, not an observation.

## 1. Genre DNA

| Element | Rule |
|---|---|
| Genre | Short 2D animated social satire / tragicomedy, usually without dialogue |
| Themes | Routine and burnout, poverty vs. hard work, consumerism, phone addiction, loneliness, the system vs. the individual, the gap between effort and reward |
| Tone | Melancholic, quietly ironic, a dark joke rather than a slapstick one |
| Storytelling | Visual metaphor carries the message (an empty plate with one pea = a whole salary). Few words, often none |
| Structure | A loop or a cycle that repeats, then either a bitter punchline or a small turn toward hope |
| Length | 30-90 s for Reels/TikTok; 1-3 min for YouTube |

## 2. Visual DNA (style lock)

**Line and texture**
- Hand-drawn, slightly shaky ink outlines
- Charcoal and graphite shading, rough paper grain, smudges
- Crosshatching in shadows, dirty and scratched surfaces

**Palette**
- 90-95% of the frame: desaturated grey, warm grey, sepia, muted brown
- **One single saturated color accent** per frame (e.g. a green pea, a red balloon, a phone screen glow, a yellow coin). The accent always carries the meaning of the scene
- Never more than one accent color in a shot

**Characters**
- Elongated, oversized, egg-shaped or oval heads; small bodies
- Pale, almost paper-white face; small black dot eyes; tiny worried mouth
- Messy, spiky hair; stubble
- Worn, patched, oversized clothing
- Sad, tired, resigned expressions; slumped posture

**Worlds**
- Cramped poor rooms: bare hanging bulb, peeling walls, old iron bed, alarm clock, rusty enamel mug
- Industrial cities: smoking chimneys, power poles, fog, overcast skies, a pale sun
- Crowds of identical faceless workers walking in one direction

**Composition**
- Split frames: the individual's inner world on one side, the system or crowd on the other (a window, a door or a wall as a divider)
- Strong foreground object carrying the metaphor (plate, mug, clock)
- Cinematic 16:9 wide shots for YouTube, 9:16 vertical for Reels/TikTok

## 3. STYLE BLOCK (paste into every prompt)

```
gritty hand-drawn 2D animation style, shaky ink outlines, charcoal and graphite shading, rough paper grain texture, crosshatched shadows, desaturated grey and sepia palette, only one small saturated color accent in the frame, melancholic satirical tone, cartoon character with elongated pale oval head, tiny black dot eyes, messy spiky hair, worn patched clothes
```

**Negative prompt (when the tool supports it):**
```
3D render, Pixar style, anime, glossy, vibrant colors, multiple accent colors, photorealistic, clean vector lines, smooth gradients, cute chibi, text, watermark, logo
```

## 4. Character template

Fill this in for every new character and reuse the exact same wording in every shot for consistency:

```
[NAME]: a thin cartoon [man/woman/old man/child] with an elongated pale oval head, tiny black dot eyes, [hair description], [stubble/no stubble], wearing [worn clothing with patches], [one signature item, e.g. a cracked wristwatch], tired posture
```

Consistency rules:
- Generate the character sheet first (front, side, 3/4), then use it as the image reference for every shot.
- Keep the signature item in every shot.
- Do not change hair, clothing or head shape between shots.

## 5. Prompt templates

### Image (keyframe)
```
[STYLE BLOCK], [CHARACTER], [action], in [location], [split-frame or composition note], the only color in the frame is [accent object] in [color], [camera angle], [16:9 or 9:16]
```

### Video (single shot, 5-10 s)
```
2D hand-drawn animation, [STYLE BLOCK]. [CHARACTER] [action, one clear beat]. [Background motion: smoke drifting, crowd marching, light flickering]. Camera: [slow push-in / static / slow pan], subtle line boil and frame jitter like traditional hand-drawn animation, limited animation at 12 fps feel, [accent object] stays the only color, no text, [16:9 or 9:16].
```

### Motion rules (recommended interpretation)
- Slow, heavy movements. Sighs, blinks, a head turning slowly
- Line boil (outlines gently vibrating) to sell the hand-drawn look
- Static or slow camera; no fast whip pans except in "repeat" montages
- Repetition montages: the same action cut faster and faster

### Sound direction (for the editor)
- Ambient: ticking clock, distant factory hum, rain, footsteps of a crowd
- Music: sparse solo piano, music box, or melancholic accordion
- Sharp sound accents on the metaphor (the single pea dropping onto the plate)

## 6. Scenario structure (default 30 s, 9:16)

| Time | Beat | Purpose |
|---|---|---|
| 0-3 s | Hook: strong metaphor image (the accent object) | Stop the scroll |
| 3-10 s | The routine: the character inside the system | Set up the problem |
| 10-18 s | The cost: what the routine takes or gives back (the irony) | Emotional punch |
| 18-25 s | The loop repeats, faster | Show the trap |
| 25-30 s | Ending: bitter punchline OR the accent color spreads and the world starts to color | Message / brand twist |

For ads, the brand or product enters at the 25-30 s beat as **the source of the color**: the grey world starts to fill with color from the product. Keep the logo and product exactly as given in the reference image, without changing it.

## 7. Output format for this user

- Explanations in Azerbaijani; all prompts in English, in copy-ready code blocks
- Give the scenario as a second-by-second table
- For a multi-shot video: one separate image prompt and one separate video prompt per shot, each including the full STYLE BLOCK and CHARACTER line (do not use "same as above")
- Specify the aspect ratio (9:16 for Reels/TikTok unless the user says otherwise)
- If the topic is missing, ask one short question (topic/brand, length, platform); otherwise proceed with a stated assumption

## 8. Example (original concept)

**Concept:** "SCROLL" — a man's life is drained by his phone; the screen glow is the only color.

| Time | Shot |
|---|---|
| 0-3 s | Close-up: a cyan phone screen glowing in a dark grey room |
| 3-10 s | The man lies on an iron bed scrolling; the clock hands spin |
| 10-18 s | Window: friends outside walk away into the fog and disappear |
| 18-25 s | Faster cuts: scroll, clock, scroll, clock; he grows older with grey hair |
| 25-30 s | The phone dies; in the black reflection he sees his old face. Silence |

Shot 1, image:
```
gritty hand-drawn 2D animation style, shaky ink outlines, charcoal and graphite shading, rough paper grain texture, crosshatched shadows, desaturated grey and sepia palette, only one small saturated color accent in the frame, melancholic satirical tone, extreme close-up of a cracked smartphone lying on a worn blanket in a dark cramped room, the only color in the frame is the glowing cyan phone screen lighting dust in the air, low angle, 9:16
```

Shot 1, video:
```
2D hand-drawn animation, gritty hand-drawn 2D animation style, shaky ink outlines, charcoal and graphite shading, rough paper grain texture, desaturated grey and sepia palette, only one small saturated color accent. A cracked smartphone on a worn blanket lights up with a cyan glow, dust particles drift through the light. Camera: very slow push-in, subtle line boil and frame jitter like traditional hand-drawn animation, the cyan screen stays the only color, no text, 9:16.
```
