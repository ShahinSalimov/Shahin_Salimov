// Mizrab (AI Music Studio) — backend
// Kie.ai (Suno) API-ni təhlükəsiz şəkildə proxy edir: API açarı heç vaxt brauzerə getmir.
import express from "express";
import multer from "multer";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { mockCreate, mockRecord, mockAudio } from "./lib/mock.js";
import { buildTask, TASK_TYPES } from "./lib/tasks.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 5173);
const KIE_API_KEY = process.env.KIE_API_KEY || "";
const MOCK = process.env.KIE_MOCK === "1" || !KIE_API_KEY;
const KIE_BASE = "https://api.kie.ai";
const UPLOAD_BASE = "https://kieai.redpandaai.co";
// Audio proxy yalnız bu domenlərə icazə verir (SSRF qorunması)
const AUDIO_HOSTS = (process.env.AUDIO_HOSTS ||
  "kie.ai,redpandaai.co,aiquickdraw.com,suno.ai,suno.com,sunoapi.org,erweima.ai")
  .split(",").map((h) => h.trim()).filter(Boolean);

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) =>
    cb(null, /^audio\//.test(file.mimetype) || /\.(mp3|wav|m4a|ogg|webm|aac|flac)$/i.test(file.originalname)),
});

async function kie(pathname, { method = "GET", body } = {}) {
  const res = await fetch(KIE_BASE + pathname, {
    method,
    headers: { Authorization: `Bearer ${KIE_API_KEY}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(30000),
  });
  const json = await res.json().catch(() => ({}));
  if (json.code !== 200) {
    const err = new Error(json.msg || `Kie.ai xətası (HTTP ${res.status})`);
    err.status = json.code === 402 ? 402 : 502;
    throw err;
  }
  return json.data;
}

const wrap = (fn) => (req, res) =>
  Promise.resolve(fn(req, res)).catch((e) => {
    console.error("[api]", e.message);
    res.status(e.status || 500).json({ error: e.message });
  });

app.get("/api/status", wrap(async (_req, res) => {
  let credits = null;
  if (!MOCK) {
    try { credits = await kie("/api/v1/chat/credit"); } catch { /* kredit göstərilməyə bilər */ }
  }
  res.json({ mock: MOCK, credits, taskTypes: Object.keys(TASK_TYPES) });
}));

// 1) Audio faylını Kie.ai müvəqqəti yaddaşına yüklə (24 saat saxlanılır)
app.post("/api/upload", upload.single("file"), wrap(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Audio faylı tapılmadı və ya format dəstəklənmir" });
  const ext = (path.extname(req.file.originalname) || ".webm").toLowerCase();
  const fileName = `${randomUUID()}${ext}`;
  if (MOCK) return res.json({ url: `mock://upload/${fileName}`, fileName });

  const fd = new FormData();
  fd.append("file", new Blob([req.file.buffer], { type: req.file.mimetype }), fileName);
  fd.append("uploadPath", "music-studio/vocals");
  fd.append("fileName", fileName);
  const r = await fetch(`${UPLOAD_BASE}/api/file-stream-upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${KIE_API_KEY}` },
    body: fd,
    signal: AbortSignal.timeout(120000),
  });
  const json = await r.json().catch(() => ({}));
  if (!json?.data?.downloadUrl) return res.status(502).json({ error: json.msg || "Fayl yüklənmədi" });
  res.json({ url: json.data.downloadUrl, fileName });
}));

// 2) AI tapşırığı yarat (aranjman, mahnı, söz, stem, WAV...)
app.post("/api/tasks", wrap(async (req, res) => {
  const { type, params } = req.body || {};
  let task;
  try { task = buildTask(type, params || {}); }
  catch (e) { return res.status(400).json({ error: e.message }); }
  if (MOCK) return res.json({ taskId: mockCreate(type, task) });
  const data = await kie("/api/v1/jobs/createTask", { method: "POST", body: task });
  res.json({ taskId: data.taskId });
}));

// 3) Tapşırığın vəziyyəti
app.get("/api/tasks/:id", wrap(async (req, res) => {
  const id = String(req.params.id);
  if (!/^[\w-]{4,80}$/.test(id)) return res.status(400).json({ error: "Yanlış taskId" });
  const d = MOCK ? mockRecord(id) : await kie(`/api/v1/jobs/recordInfo?taskId=${encodeURIComponent(id)}`);
  let result = d.response;
  if (!result && d.resultJson) {
    try { result = JSON.parse(d.resultJson); } catch { result = null; }
  }
  res.json({ state: d.state, failMsg: d.failMsg || null, result: normalizeResult(result) });
}));

// Kie.ai müxtəlif tapşırıqlar üçün fərqli formatda cavab verir — vahid formata salırıq
export function normalizeResult(r) {
  if (!r) return null;
  const tracks = [];
  const list = Array.isArray(r.data) ? r.data : Array.isArray(r.resultObject?.data) ? r.resultObject.data : [];
  for (const t of list) {
    if (t.audio_url || t.stream_audio_url) {
      tracks.push({ id: t.id, title: t.title || "Trek", url: t.audio_url || t.stream_audio_url,
        image: t.image_url || null, duration: t.duration || null, tags: t.tags || "" });
    }
  }
  const files = (r.resultUrls || []).map((u) => ({ url: u, name: decodeURIComponent(u.split("/").pop().split("?")[0]) }));
  const lyrics = (r.resultObject?.lyricsData || r.lyricsData || []).filter((l) => l.text)
    .map((l) => ({ title: l.title, text: l.text }));
  const stemIds = (r.resultObject?.origin_data || []).map((o) => ({ id: o.id, name: o.stem_name || o.name || "" }));
  return { tracks, files, lyrics, stemIds };
}

// 4) Audio proxy — brauzerdə Mix & Master (Web Audio) üçün CORS problemini həll edir
app.get("/api/audio", wrap(async (req, res) => {
  const raw = String(req.query.url || "");
  if (raw.startsWith("mock://")) {
    res.setHeader("Content-Type", "audio/wav");
    return res.send(mockAudio(raw));
  }
  let u;
  try { u = new URL(raw); } catch { return res.status(400).json({ error: "Yanlış URL" }); }
  const okHost = AUDIO_HOSTS.some((h) => u.hostname === h || u.hostname.endsWith("." + h));
  if (u.protocol !== "https:" || !okHost) return res.status(403).json({ error: "Bu mənbəyə icazə yoxdur" });
  const r = await fetch(u, { redirect: "error", signal: AbortSignal.timeout(60000) });
  if (!r.ok) return res.status(502).json({ error: `Audio alınmadı (${r.status})` });
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length > 60 * 1024 * 1024) return res.status(413).json({ error: "Fayl çox böyükdür" });
  res.setHeader("Content-Type", r.headers.get("content-type") || "audio/mpeg");
  res.send(buf);
}));

app.get("/vendor/lame.min.js", (_req, res) =>
  res.sendFile(path.join(__dirname, "node_modules/lamejs/lame.min.js")));
app.use(express.static(path.join(__dirname, "public"), { extensions: ["html"] }));

if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`Mizrab — AI Music Studio: http://localhost:${PORT}  (${MOCK ? "MOCK rejimi — real AI çağırılmır" : "Kie.ai LIVE"})`);
  });
}
