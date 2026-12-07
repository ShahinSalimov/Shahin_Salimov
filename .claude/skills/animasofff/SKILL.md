---
name: animasofff
description: Use when the user says "animasofff hazırla" (or just "animasofff"). This command now produces ONLY the NANA serial: sequential episodes about NANA, the lonely grandmother of the YouTube channel "Nana's Red Thread", in a gritty hand-drawn 2D style (charcoal/pencil texture, desaturated grey-sepia world, a single red accent, melancholic and quietly satirical mood). Each call makes the NEXT episode, continuing the story, plus two connected shorts, as finished videos.
---

# animasofff: the NANA serial

## 0. STANDING RULES

### Rule 1: NANA only
The user's rule: **this command makes only NANA animations.** All other characters and topics from earlier versions of this skill (SCROLL, KAMAL / PRICE TAG, LALA / PURPLE KITE, any new random main character) are **cancelled**. Other characters appear only as side characters in NANA's world.

### Rule 2: it is a serial
NANA's stories are a **serial**: episodes go in order, each one continues from the previous one, and what happens stays happened (continuity). Every "animasofff hazırla" makes **the next episode**.

- Read `history.md` first: the **Series state** (what is true in NANA's world now) and the **Episode log**.
- The new episode is episode N+1. It follows the season arc in `history.md` and starts where the last one ended.
- Persistent changes carry over: if the stray dog joined in an earlier episode, it is in later ones; if a box was finally opened, it stays opened; seasons move forward in order (winter -> spring -> summer -> autumn -> winter).
- Each episode still works for a new viewer on its own (one clear story with its own beginning and end), but ends with a small hook toward the next episode (a knock on the door, a letter on the table, a sound from outside).
- No dialogue and no on-screen text inside the episode. The channel can add "Episode N" in the title and thumbnail.

### The package for one "animasofff hazırla"

| # | Format | Length | Aspect | Shots | What it is |
|---|---|---|---|---|---|
| 1 | **LONG: Episode N** (YouTube) | 90-120 s | 16:9 | 12-15 shots, about 8 s each | the next episode of the serial |
| 2 | **SHORT A** (Shorts/Reels/TikTok) | 30 s | 9:16 | 5 shots (section 6) | a summary of Episode N: the hook and the setup, cut off right before the turning point |
| 3 | **SHORT B** (Shorts/Reels/TikTok) | 30 s | 9:16 | 5 shots (section 6) | a second summary of Episode N from another angle: the emotional peak, cut off before the ending |

**The shorts are summaries (trailers) of that same long episode** (user's rule): they retell Episode N's key moments so that anyone who wants the rest watches the long episode. They do not tell new stories and **never show the ending**.

- Use the episode's own scenes and red object. Re-draw the key shots as 9:16 keyframes (same scene, same prompt wording, vertical composition) instead of cropping the 16:9 clips; crop a 16:9 clip only when the subject already fits a vertical frame.
- Short A and Short B must not be the same cut: A follows the start of the story (hook, routine, the problem), B jumps to the strongest emotional moment.
- Both end on an open question, then a 2-3 s end card added in editing (ffmpeg drawtext on grey paper): `Full episode on the channel` (English, the channel's language). Tell the user to set the long episode as the Short's **Related video** when uploading.

If the user adds details (an episode topic, a length, "only the episode"), apply them, still under the continuity and no-repeat rules.

### No-repeat check (mandatory)
Each new episode must differ from every logged episode in: **central metaphor**, **red object**, **key event**, **ending type**. Titles are new. Rotate endings: bitter punchline, quiet sadness, small hope, warm turn where the red spreads into the grey world; never more than two bitter endings in a row.

### After delivering
Append the three rows to the Episode log, update the **Series state** (season now, who is in NANA's life, what changed, the open hook), mark the used arc step as done, then commit and push `history.md` to the current working branch. If the push fails, tell the user.

### YOU MAKE THE ANIMATIONS (user's rule)

"animasofff hazırla" means **Claude produces the finished animation videos itself AND uploads them** (user's rule, 2026-12-07: "Animasofff hazırla deyəndə sənə, sənə yüklə əmrini də vermiş oluram... Sən son ana kimi davam et bitir"). The command is the full approval for the whole chain: make the episode, cut the shorts, deliver the files, upload all three to YouTube as PRIVATE and update the history. Do not stop to ask for confirmation at any step (drafts, upload, publish); go to the end and report. The user does NOT want prompts. Use prompts only internally.

Pipeline (free, code-drawn; the default since 2026-12-07 because kie.ai credits are not affordable). Use the animation-studio skill:
1. Copy the previous episode's project (`nana-epNN/`) to `nana-epNN+1/`, keep `engine/`, `index.html` and NANA's `nana()`/`head()` drawing from `film.js` (she is drawn after `nana-reference/master-reference.jpg`). Rewrite `score.js` (shots, events, the NANA piano theme Am-F-Dm-E kept), `song.js` and the scenes in `film.js` for the new episode. Keep `U.pickFormat('16:9')` so the same film renders 9:16.
2. `node song.js`; check `node engine/render.js stills ...` and `sheet` in 16:9 and with `--format 9:16`; fix what is off (NANA must match the master reference, one red accent only).
3. `node engine/render.js formats 16:9,9:16 4` in the background (~10 min per format), then `verify --format 16:9`.
4. Shorts: cut segments from `out/<name>-9x16.mp4` with ffmpeg (input-side `-ss`/`-t`, short audio fades), freeze the last frame 2 s with `tpad=stop_mode=clone` while the sound continues, add a 3 s end card (warm paper `0xD9D4CA` 1080x1920, Caveat-Bold "Full episode" / "on the channel" with a trailing no-break space so the italic glyph is not clipped, red line, red "Nana"). Avoid cutting into dip-to-black transitions. Re-encode the long episode with `-crf 20 -preset slow -movflags +faststart`.
5. Save to `animasofff_output/episode-NN/` (`nana-epNN-long-16x9.mp4`, `-short-A.mp4`, `-short-B.mp4`; mp4s are git-ignored) and send them with SendUserFile.
6. Update `history.md` as above, commit and push the project and history.
7. Upload (step 8 below), then report.

Optional paid route (only if the user tops up kie.ai and asks for it): kie.ai via proxy (`Authorization: Bearer dummy`), check `GET https://api.kie.ai/api/v1/chat/credit`, keyframes `google/imagen4` via `POST /api/v1/jobs/createTask`, clips `wan/2-6-image-to-video` or `kling/v2-1-pro`, poll `/api/v1/jobs/recordInfo`; on `code 402` tell the user and fall back to the free route.

8. **Upload to YouTube as PRIVATE (user's rule).** The user makes videos public himself. Always `privacyStatus: "private"`, never public or scheduled:
   - Channel: **Nana's Red Thread** (`@nanasredthread`), platformAccountId `UCTYVXuHdRgudbI3vmtl1b3A`; confirm with `vidiq_social_account_list` (platform YOUTUBE). If not connected, call `vidiq_connect_youtube_channel`, show the link and wait.
   - `vidiq_video_upload` with `localFile` returns a shell command: run it (it uploads to storage.googleapis.com), then call again with the uploadId until `ready`.
   - `vidiq_social_post_draft_create` per video: title (`Nana | Episode N: <Title>`; shorts: `<hook line> #shorts`), a 1-2 sentence description + hashtags (shorts point to the long episode), tags, `categoryId` 1, privacyStatus private. Then publish right away with `vidiq_social_post_publish` (the command itself is the approval), and check `vidiq_social_post_status` until each has a postUrl.
   - **vidIQ free plan: 3 YouTube uploads a day** (resets at midnight Pacific). One package = exactly 3 uploads, so one package per day. If the limit is hit, leave the remaining drafts unpublished, tell the user, and publish them on the next run.
   - Report the YouTube links and remind him to set the long episode as each Short's Related video.

Write a short summary for the user in Azerbaijani: episode number, title, logline, what changed in the series, the hook for the next episode, length, and the files. No prompts.

### Planning (internal only)

For the episode and each short:
1. Title + one-line logline (logline in Azerbaijani)
2. Concept: where it starts (from the last state), key event, metaphor, red object, season, ending, hook
3. Second-by-second scenario
4. Per shot: one image prompt + one video prompt, each with the full STYLE BLOCK and NANA line
5. Sound/music note

## 1. NANA's world (series bible)

- **NANA** lives alone in an emptied snowy village; hers is the only lit window.
- Three faded photos of her children hang on the wall; their faces are smudged.
- She knits red scarves and sends them by bus in string-tied boxes; the boxes come back. Shelves are full of returned boxes.
- Her table is set for four; three chairs stay empty.
- **Red = love and connection.** The one red object in each frame carries the meaning of the scene.
- No dialogue. Music and sound only, so the channel works worldwide.
- Tone: melancholic, quietly satirical (the world's indifference is the dark joke), but not hopeless: some episodes end with warmth.
- Flashbacks (when the children were small) may be drawn in warm color; the present stays grey with one red accent.

## 2. Visual DNA (style lock)

- Hand-drawn, slightly shaky ink outlines; charcoal and graphite shading; rough paper grain; crosshatched shadows
- 90-95% of the frame desaturated grey, warm grey, sepia; **one saturated red accent** per frame, never a second color (flashbacks excepted)
- Worlds: cramped old village house (iron stove, wall clock, rag rugs, teapot), snowy village road, rusted bus stop, abandoned houses, grey city in the finale
- Composition: strong foreground object carrying the metaphor; 16:9 wide shots for YouTube, 9:16 for Shorts

## 3. STYLE BLOCK (paste into every prompt)

```
gritty hand-drawn 2D animation style, shaky ink outlines, charcoal and graphite shading, rough paper grain texture, crosshatched shadows, desaturated grey and sepia palette, only one small saturated red accent in the frame, melancholic and quietly satirical tone
```

**Negative prompt (when the tool supports it):**
```
3D render, Pixar style, anime, glossy, vibrant colors, multiple accent colors, photorealistic, clean vector lines, smooth gradients, cute chibi, big eyes, stubble, text, watermark, logo
```

## 4. NANA character lock (never change)

```
NANA: a thin cartoon old woman with a long narrow pale wrinkled face, long thin pointed nose, big round ears, tiny black dot eyes set above large round thin-wire glasses that sit low on her nose (right lens cracked), sad raised eyebrows, gentle closed-mouth smile, grey hair parted in the middle in a messy top bun with many wild curly stray strands, thick fuzzy charcoal shawl with lighter cross-stitched patches over a long worn dark-grey dress with a ragged hem, thin bony hands with long fingers, dark flat shoes, slightly hunched tired posture, warm sepia aged-paper background
```

- **MASTER REFERENCE (user's rule: always use it): `.claude/skills/animasofff/nana-reference/master-reference.jpg`.** Every NANA drawing, keyframe and animated frame must match it. Look at it before each episode. Its key traits:
  - long narrow pale face, tapering to a small chin; long thin pointed nose; big round ears
  - tiny black dot eyes set ABOVE the glasses; sad raised eyebrows; forehead wrinkles; a gentle closed-mouth smile
  - large round thin-wire glasses sitting low on the nose, the right lens cracked
  - grey hair parted in the middle, swept down past the ears, a messy top bun with many wild curly stray strands
  - thick fuzzy charcoal shawl with lighter patches sewn on with visible cross-stitches
  - thin bony hands with long fingers; the red yarn ball is her signature prop
  - warm sepia/beige aged-paper background, charcoal ink lines; the only saturated color is red
- Older references (secondary): `nana-reference/character-sheet.jpg` (front, side, 3/4) and `nana-reference/portrait.jpg` (channel logo portrait). If they disagree with the master reference, the master reference wins.
- In the code-drawn pipeline (animation-studio), NANA's `head()`/`nana()` drawing in each episode's `film.js` must follow the master reference; copy it from the previous episode, don't redraw her from scratch.
- Same wording in every prompt; never change hair, glasses, shawl or head shape. Indoors she may wear grey felt slippers.
- Recurring side characters, once introduced, get their own locked line here (add it when they first appear) and keep it in every later episode.

## 5. Prompt templates (internal)

### Image (keyframe)
```
[STYLE BLOCK], [NANA line], [action], in [location], [composition note], the only color in the frame is [red object], [camera angle], [16:9 or 9:16]
```

### Video (single shot, 5-10 s)
```
2D hand-drawn animation, [STYLE BLOCK]. [NANA line] [one clear action beat]. [Background motion: snow falling, stove fire flickering, clock pendulum swinging]. Camera: [slow push-in / static / slow pan], subtle line boil and frame jitter like traditional hand-drawn animation, limited animation at 12 fps feel, [red object] stays the only color, no text, no dialogue, [16:9 or 9:16].
```

### Motion rules
- Slow, heavy movements: sighs, blinks, trembling hands, a slow head turn
- Line boil to sell the hand-drawn look; static or slow camera
- Repetition montages: the same action cut faster and faster

### Sound
- Ambient: ticking wall clock, wind, crackling stove, creaking floor, distant bus engine
- Music: sparse solo piano, cello or music box; one recurring NANA theme (a simple piano motif) in every episode
- A sharp sound accent on the red object (the yarn ball dropping, the box landing on the shelf)

## 6. Short structure (30 s, 9:16): summary of the episode

| Time | Short A (the start) | Short B (the peak) | Purpose |
|---|---|---|---|
| 0-3 s | the episode's red object in a striking image | the episode's most emotional image | Stop the scroll |
| 3-12 s | NANA's routine in this episode | quick recap: what she wanted | Set up |
| 12-22 s | the problem appears | the peak moment, cut off | Tension |
| 22-27 s | freeze on her reaction, unresolved | freeze on her face, unresolved | Open question |
| 27-30 s | end card: `Full episode on the channel` | end card: `Full episode on the channel` | Drive to the long episode |

## 7. Output for this user

- Explanations in Azerbaijani; any prompts the user explicitly asks for in English, in copy-ready code blocks
- Scenarios as second-by-second tables, one separate prompt per shot (never "same as above")

## Source note

The base visual style was derived from the thumbnail and title of a short animation ("WORK | EAT | REPEAT", Osaid Films | Animation). Never reproduce that film's characters, scenes, title or story. NANA and her stories are original.
