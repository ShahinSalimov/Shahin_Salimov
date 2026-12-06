---
name: youtube-video-analyzer
description: Use when the user shares a YouTube link (youtube.com, youtu.be, shorts) and asks to open, watch, analyze, summarize or extract info from it. Gets metadata and transcript with yt-dlp or youtube-transcript-api (no video download), never by opening the watch page in a browser or WebFetch; if the network blocks YouTube, gives the user one short command to run and analyzes the pasted output.
---

# YouTube Video Analyzer

Direct browser/WebFetch access to YouTube watch pages is blocked (Google "sorry"/CAPTCHA redirect). **Do not try to open the watch URL directly.** Use the steps below.

## Step 0: Normalize the link

Extract the 11-character video ID from any form:
- `https://youtu.be/<ID>?si=...`
- `https://www.youtube.com/watch?v=<ID>`
- `https://www.youtube.com/shorts/<ID>`

Use `https://www.youtube.com/watch?v=<ID>` in commands. Drop the `si=` tracking parameter.

## Step 1: If you have a terminal (Bash tool)

Work in a fresh scratch directory and **never download the video itself**.

### A. yt-dlp (metadata + subtitles)
```bash
pip install -q -U yt-dlp
yt-dlp --skip-download --write-info-json --write-auto-subs --write-subs \
  --sub-langs "en.*,az.*,tr.*,ru.*" --sub-format vtt \
  -o "v.%(ext)s" "https://www.youtube.com/watch?v=<ID>"
```
Read `v.info.json` (title, channel, upload_date, duration, view_count, description, chapters, tags) and the `.vtt` file(s).

### B. youtube-transcript-api (transcript only)
```bash
pip install -q -U youtube-transcript-api
python -c "from youtube_transcript_api import YouTubeTranscriptApi as Y; print('\n'.join(f\"{int(s.start)//60:02d}:{int(s.start)%60:02d} {s.text}\" for s in Y().fetch('<ID>', languages=['en','az','tr','ru'])))"
```

### C. Always-available fallback (works even when A and B are blocked)
These hosts were reachable when youtube.com was not:
- oEmbed (title, channel): `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<ID>&format=json` (via WebFetch or curl)
- Thumbnail: `curl -s -o t.jpg https://i.ytimg.com/vi/<ID>/maxresdefault.jpg`, then Read the image and describe it (fall back to `hqdefault.jpg` if 404)

### Signs that the network blocks YouTube
- `Tunnel connection failed: 403 Forbidden (agent proxy: ...)`
- `Sign in to confirm you're not a bot`
- WebFetch redirect to `google.com/sorry`

If you see these, do not retry the same thing in a loop. Do C, then go to Step 2.

## Step 2: If you have no terminal, or YouTube is blocked

Give the user **one short command** to run on their own computer, and ask them to paste the output:

```bash
pip install -U yt-dlp && yt-dlp --skip-download --print "%(title)s | %(channel)s | %(duration_string)s | %(upload_date)s | %(view_count)s" --print description --write-auto-subs --sub-langs "en.*" --sub-format vtt -o "v" "https://www.youtube.com/watch?v=<ID>" && cat v*.vtt
```

Alternative (transcript only):
```bash
pip install -U youtube-transcript-api && youtube_transcript_api <ID> --languages en az tr ru --format text
```

No-install option: YouTube → "...more" under the video → "Show transcript" → copy and paste here.

Analyze the content once the user pastes it.

## Step 3: Output format

Write explanations in the user's language (Azerbaijani for this user). Keep image/video prompts in English. Never invent anything that was not retrieved: state explicitly what could not be obtained.

1. **Main info table**: title, channel, duration, date, views, and which fields were not retrieved
2. **Summary**: 3-5 sentences
3. **Key ideas / timeline**: in `mm:ss` time segments when there is a transcript
4. **Visual and style analysis**: thumbnail, palette, composition, technique (for AI video work)
5. **Practical takeaways**: if relevant to the user's work (AI ad videos), give a ready-to-copy English prompt and a second-by-second scenario skeleton. Make it an original concept inspired by the video's style, not a copy of the video.
