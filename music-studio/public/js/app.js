import { putAsset, getAsset, deleteAsset, listAssets, newId } from "./db.js";
import { decode, renderMaster, encodeWav, encodeMp3, fmtTime, SR } from "./audio.js";
import { buildCdPackage, CD_MAX_SECONDS, ascii } from "./cd.js";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };

function toast(msg, type = "") {
  const el = h(`<div class="toast ${type}">${esc(msg)}</div>`);
  $("#toasts").append(el);
  setTimeout(() => el.remove(), type === "err" ? 7000 : 4000);
}

// Server yoxdursa (GitHub Pages, kataloq) tətbiq serversiz DEMO rejimində işləyir
let DEMO = null;
async function detectDemo() {
  if (/\.github\.io$/.test(location.hostname) || location.protocol === "file:") return import("./demo.js");
  try {
    const r = await fetch("api/status", { cache: "no-store" });
    if (r.ok && (r.headers.get("content-type") || "").includes("json")) return null;
  } catch { /* server yoxdur */ }
  return import("./demo.js");
}
async function api(path, opts = {}) {
  if (DEMO) return DEMO.handle(path, opts);
  const r = await fetch(path, opts);
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `Server xətası (${r.status})`);
  return j;
}

// ---------- Naviqasiya ----------
function go(view) {
  if (!$(`#view-${view}`)) view = "home";
  $$(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${view}`));
  $$("#nav button").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
  $(`#nav button[data-view="${view}"]`)?.scrollIntoView({ block: "nearest", inline: "center" });
  if (location.hash !== `#${view}`) history.replaceState(null, "", `#${view}`);
  window.scrollTo({ top: 0 });
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-view],[data-go]");
  if (b) go(b.dataset.view || b.dataset.go);
});

// ---------- Status ----------
DEMO = await detectDemo();
api("api/status").then((s) => {
  const el = $("#status");
  if (s.demo) { el.textContent = "DEMO versiya: AI nəticələri nümunə audiodur. Mix & Master, MP3 və CD paketi real işləyir."; el.classList.add("mock"); }
  else if (s.mock) { el.textContent = "DEMO rejimi: AI cavabları simulyasiyadır (KIE_API_KEY qoşulmayıb)"; el.classList.add("mock"); }
  else el.textContent = `AI qoşulub${s.credits != null ? ` · Kredit: ${s.credits}` : ""}`;
}).catch(() => ($("#status").textContent = "Server əlçatan deyil — offline rejim"));

// ---------- Stil seçimləri (UI azərbaycanca, prompt ingiliscə) ----------
const GENRES = [
  ["Azərbaycan pop", "modern Azerbaijani pop, polished radio production, catchy hook, punchy drums, warm synth pads"],
  ["Muğam fusion", "mugham fusion, Azerbaijani traditional meets cinematic, tar and kamancha melodies, emotional, rich strings"],
  ["Toy / Oynaq", "Azerbaijani wedding dance music, energetic 6/8 groove, naghara drums, clarinet and synth lead, festive"],
  ["Ballada", "emotional pop ballad, grand piano, lush strings, soft drums, intimate and cinematic"],
  ["Rep / Meyxana", "Azerbaijani hip-hop, meykhana-inspired flow, hard trap drums, deep 808 bass, dark melodic loop"],
  ["R&B", "modern R&B, smooth groove, warm Rhodes keys, soft 808, airy pads"],
  ["Rok", "pop rock, driving electric guitars, live drums, bass guitar, anthemic chorus"],
  ["Elektron / Dance", "melodic deep house, four-on-the-floor kick, plucky synths, sidechained pads, club energy"],
  ["Akustik", "acoustic singer-songwriter, fingerpicked acoustic guitar, light percussion, natural and warm"],
  ["Türk pop", "Turkish pop, darbuka groove, baglama and strings, modern beat, romantic"],
  ["Lo-fi", "lo-fi chill, dusty vinyl texture, mellow keys, laid-back boom bap drums"],
  ["Orkestr / Film", "cinematic orchestral score, epic strings, brass swells, timpani, choir"],
];
const INSTRUMENTS = [
  ["Piano", "piano"], ["Simli", "string section"], ["Akustik gitara", "acoustic guitar"], ["Elektro gitara", "electric guitar"],
  ["Tar", "Azerbaijani tar"], ["Kamança", "kamancha"], ["Balaban", "balaban"], ["Nağara", "naghara drums"], ["Qaval / Daf", "daf frame drum"],
  ["Klarnet", "clarinet"], ["Saksofon", "saxophone"], ["808 bas", "808 bass"], ["Sintezator", "synth pads"], ["Xor", "choir"], ["Bas gitara", "bass guitar"],
];
const MOODS = [
  ["Romantik", "romantic"], ["Kədərli", "melancholic"], ["Enerjili", "energetic"], ["Epik", "epic"], ["Sakit", "calm"],
  ["Qaranlıq", "dark"], ["Şən", "uplifting"], ["Nostalji", "nostalgic"],
];
const KEYS = ["C major", "C minor", "D major", "D minor", "E major", "E minor", "F major", "F minor", "G major", "G minor", "A major", "A minor", "B major", "B minor"];

function setupChips(form) {
  const data = { genre: GENRES, instruments: INSTRUMENTS, mood: MOODS };
  for (const box of $$("[data-chips]", form)) {
    box.innerHTML = data[box.dataset.chips].map(([az, en]) => `<button type="button" class="chip" aria-pressed="false" data-val="${esc(en)}">${esc(az)}</button>`).join("");
    box.addEventListener("click", (e) => {
      const c = e.target.closest(".chip"); if (!c) return;
      if (box.classList.contains("single")) $$(".chip", box).forEach((x) => x !== c && x.setAttribute("aria-pressed", "false"));
      c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") === "true" ? "false" : "true");
      updateStyle(form);
    });
  }
  const keySel = $("select[name=key]", form);
  if (keySel) keySel.insertAdjacentHTML("beforeend", KEYS.map((k) => `<option>${k}</option>`).join(""));
  form.addEventListener("input", () => updateStyle(form));
  updateStyle(form);
}
function buildStyle(form) {
  const pick = (n) => $$(`[data-chips=${n}] .chip[aria-pressed=true]`, form).map((c) => c.dataset.val);
  const f = new FormData(form), parts = [];
  const g = pick("genre"); parts.push(g[0] || "modern pop, professional studio production");
  const ins = pick("instruments"); if (ins.length) parts.push("featuring " + ins.join(", "));
  const m = pick("mood"); if (m.length) parts.push(m.join(", ") + " mood");
  if (f.get("bpm")) parts.push(`${f.get("bpm")} BPM`);
  if (f.get("key")) parts.push(`in ${f.get("key")}`);
  if (f.get("extra")) parts.push(String(f.get("extra")).trim());
  parts.push("high quality mix, radio-ready master");
  return parts.join(", ");
}
function updateStyle(form) { const el = $(".sp", form); if (el) el.textContent = buildStyle(form); }

// ---------- Asset-lər ----------
let assets = [];
const KIND_AZ = { take: "Dub", ai: "AI", stem: "Stem", master: "Master" };
const urls = new Map();
function playUrl(a) {
  if (a.blob) { if (!urls.has(a.id)) urls.set(a.id, URL.createObjectURL(a.blob)); return urls.get(a.id); }
  return a.remoteUrl && !(DEMO && a.remoteUrl.startsWith("mock://")) ? `api/audio?url=${encodeURIComponent(a.remoteUrl)}` : "";
}
async function refresh() {
  assets = await listAssets();
  for (const sel of $$("select[data-assets]")) {
    const kinds = sel.dataset.assets.split(","), cur = sel.value;
    const opts = assets.filter((a) => kinds.includes(a.kind)).sort((a, b) => kinds.indexOf(a.kind) - kinds.indexOf(b.kind) || b.created - a.created);
    sel.innerHTML = opts.length ? opts.map((a) => `<option value="${a.id}">[${KIND_AZ[a.kind]}] ${esc(a.name)}</option>`).join("")
      : `<option value="">— əvvəlcə səs yaz və ya fayl yüklə —</option>`;
    if (opts.some((a) => a.id === cur)) sel.value = cur;
  }
  renderTakes(); renderLibrary(); renderMix(); renderCd();
}
async function saveAsset(a) {
  const full = { id: newId(), created: Date.now(), ...a };
  if (full.blob && !full.duration) { try { full.duration = (await decode(full.blob)).duration; } catch { /* oxuna bilməyən fayl */ } }
  await putAsset(full); await refresh();
  return full;
}
async function ensureBlob(a) {
  if (a.blob) return a.blob;
  if (DEMO && a.remoteUrl?.startsWith("mock://")) a.blob = DEMO.audio(a.remoteUrl);
  else {
    const r = await fetch(`api/audio?url=${encodeURIComponent(a.remoteUrl)}`);
    if (!r.ok) throw new Error("Audio endirilə bilmədi (link vaxtı keçmiş ola bilər)");
    a.blob = await r.blob();
  }
  try { a.duration ||= (await decode(a.blob)).duration; } catch { /* */ }
  await putAsset(a);
  return a.blob;
}
// AI-yə göndərmək üçün ictimai URL: AI nəticələri öz linki ilə, lokal fayllar serverə yüklənir (24 saat etibarlı)
async function ensureUploaded(a) {
  if (a.remoteUrl && Date.now() - a.created < 13 * 864e5) return a.remoteUrl;
  if (a.uploadUrl && Date.now() - (a.uploadedAt || 0) < 23 * 36e5) return a.uploadUrl;
  const blob = await ensureBlob(a);
  const ext = { "audio/wav": ".wav", "audio/mpeg": ".mp3", "audio/mp4": ".m4a", "audio/ogg": ".ogg" }[blob.type.split(";")[0]] || ".webm";
  const fd = new FormData(); fd.append("file", blob, "audio" + ext);
  toast("Audio serverə yüklənir…");
  const r = await api("api/upload", { method: "POST", body: fd });
  a.uploadUrl = r.url; a.uploadedAt = Date.now(); await putAsset(a);
  return r.url;
}
const decoded = new Map();
async function bufferOf(id) {
  if (decoded.has(id)) return decoded.get(id);
  const a = await getAsset(id); if (!a) throw new Error("Trek tapılmadı");
  const buf = await decode(await ensureBlob(a));
  decoded.set(id, buf); return buf;
}

function itemHtml(a, acts) {
  return `<div class="item" data-id="${a.id}"><div class="meta"><div class="name"><span class="kind">${KIND_AZ[a.kind]}</span>${esc(a.name)}</div>
    <div class="sub">${new Date(a.created).toLocaleString("az")}${a.duration ? " · " + fmtTime(a.duration) : ""}${a.blob ? " · cihazda" : " · onlayn"}</div></div>
    <div class="acts">${acts}</div><audio controls preload="none" src="${playUrl(a)}"></audio></div>`;
}
const ACTS = `<button class="btn sm" data-act="arrange">Aranjman</button><button class="btn sm" data-act="mix">Mix</button>
  <button class="btn sm" data-act="export">Yüklə</button><button class="btn sm" data-act="cd">Alboma</button>
  <button class="btn sm" data-act="rename">Ad</button><button class="btn sm" data-act="del">Sil</button>`;

function renderTakes() {
  const takes = assets.filter((a) => a.kind === "take");
  $("#takes").innerHTML = takes.length ? takes.map((a) => itemHtml(a, ACTS)).join("") : `<div class="empty">Hələ dub yoxdur</div>`;
}
function renderLibrary() {
  const q = $("#libSearch").value.toLowerCase(), k = $("#libKind").value;
  const list = assets.filter((a) => (!k || a.kind === k) && a.name.toLowerCase().includes(q));
  $("#libList").innerHTML = list.length ? list.map((a) => itemHtml(a, ACTS)).join("") : `<div class="empty">Boşdur</div>`;
  navigator.storage?.estimate?.().then(({ usage, quota }) => {
    $("#libUsage").textContent = `İstifadə olunan yaddaş: ${(usage / 1048576).toFixed(1)} MB / ${(quota / 1073741824).toFixed(1)} GB`;
  });
}
$("#libSearch").addEventListener("input", renderLibrary);
$("#libKind").addEventListener("change", renderLibrary);

document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const id = b.closest("[data-id]")?.dataset.id || b.dataset.id;
  const a = assets.find((x) => x.id === id); if (!a) return;
  const act = b.dataset.act;
  if (act === "del") {
    // confirm() bəzi mühitlərdə (iframe) bloklanır — iki addımlı təsdiq
    if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Əminsən?"; setTimeout(() => { delete b.dataset.sure; b.textContent = "Sil"; }, 3000); return; }
    await deleteAsset(id); decoded.delete(id); mix = mix.filter((m) => m.id !== id); cdTracks = cdTracks.filter((x) => x !== id);
    URL.revokeObjectURL(urls.get(id)); urls.delete(id); refresh();
  } else if (act === "rename") {
    const nameEl = b.closest(".item").querySelector(".name");
    const inp = h(`<input aria-label="Yeni ad" maxlength="80" value="${esc(a.name)}" />`);
    nameEl.replaceChildren(inp); inp.focus(); inp.select();
    const save = async () => { const n = inp.value.trim(); if (n && n !== a.name) { a.name = n.slice(0, 80); await putAsset(a); } refresh(); };
    inp.addEventListener("keydown", (ev) => { if (ev.key === "Enter") inp.blur(); if (ev.key === "Escape") { inp.value = a.name; inp.blur(); } });
    inp.addEventListener("blur", save, { once: true });
  } else if (act === "arrange") { await refresh(); $("#arrangeForm [name=asset]").value = id; go("arrange"); }
  else if (act === "vocals") { $("#vocalsForm [name=asset]").value = id; go("vocals"); }
  else if (act === "stems") { $("#stemsForm [name=asset]").value = id; go("stems"); }
  else if (act === "mix") { if (!mix.some((m) => m.id === id)) mix.push({ id, gainDb: 0, pan: 0 }); renderMix(); go("master"); }
  else if (act === "export") { $("#expAsset").value = id; go("export"); }
  else if (act === "cd") { addCd(id); go("export"); }
  else if (act === "wav") { createJob("wav", { taskId: a.taskId, audioId: a.audioId }, $(`#${b.dataset.box}`), { title: a.name + " (WAV)" }); }
});

// ---------- Səs yazısı ----------
let rec = null;
$("#recBtn").addEventListener("click", () => (rec ? stopRec() : startRec()));
function click(ac, t, accent) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.frequency.value = accent ? 1600 : 1000; g.gain.setValueAtTime(0.4, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.06);
}
async function startRec() {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return toast("Bu brauzer səs yazısını dəstəkləmir", "err");
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, autoGainControl: false, noiseSuppression: $("#noiseSup").checked, channelCount: 1 } });
  } catch { return toast("Mikrofon əlçatan deyil. Fayl yüklə və ya “Nümunə vokal” düyməsini sına.", "err"); }
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(stream).connect(an);
  const buf = new Float32Array(an.fftSize);
  const mime = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg"].find((m) => MediaRecorder.isTypeSupported(m)) || "";
  const mr = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 256000 } : undefined);
  const chunks = []; mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const bpm = Math.min(220, Math.max(40, +$("#metroBpm").value || 90)), beat = 60 / bpm;
  rec = { stream, ac, mr, chunks, start: 0, raf: 0, metro: 0 };
  $("#recBtn").classList.add("on"); $("#recHint").textContent = "Yazılır… dayandırmaq üçün bas";
  const loop = () => {
    an.getFloatTimeDomainData(buf); let pk = 0; for (const v of buf) pk = Math.max(pk, Math.abs(v));
    $("#meterFill").style.width = Math.min(100, pk * 100) + "%";
    if (rec.start) $("#recTime").textContent = fmtTime((performance.now() - rec.start) / 1000).padStart(5, "0");
    rec.raf = requestAnimationFrame(loop);
  };
  loop();
  let t0 = ac.currentTime + 0.1;
  if ($("#countIn").checked) { for (let i = 0; i < 4; i++) click(ac, t0 + i * beat, i === 0); t0 += 4 * beat; $("#recHint").textContent = "Hazırlıq: 1-2-3-4…"; }
  if ($("#metroOn").checked) {
    let n = 0, next = t0;
    rec.metro = setInterval(() => { while (next < ac.currentTime + 0.2) { click(ac, next, n++ % 4 === 0); next += beat; } }, 50);
  }
  setTimeout(() => { if (!rec || rec.mr !== mr) return; mr.start(1000); rec.start = performance.now(); $("#recHint").textContent = "Yazılır… dayandırmaq üçün bas"; },
    Math.max(0, (t0 - ac.currentTime) * 1000));
}
async function stopRec() {
  const r = rec; rec = null;
  cancelAnimationFrame(r.raf); clearInterval(r.metro);
  $("#recBtn").classList.remove("on"); $("#meterFill").style.width = "0"; $("#recHint").textContent = "Mikrofon düyməsinə bas";
  if (r.mr.state === "inactive") { r.stream.getTracks().forEach((t) => t.stop()); r.ac.close(); return; }
  await new Promise((res) => { r.mr.onstop = res; r.mr.stop(); });
  r.stream.getTracks().forEach((t) => t.stop()); r.ac.close();
  const blob = new Blob(r.chunks, { type: r.mr.mimeType || "audio/webm" });
  const n = assets.filter((a) => a.kind === "take").length + 1;
  await saveAsset({ kind: "take", name: `Dub ${n}`, blob, mime: blob.type });
  $("#recTime").textContent = "00:00"; toast("Dub saxlanıldı", "ok");
}
$("#sampleBtn").addEventListener("click", async () => {
  const demo = DEMO || (await import("./demo.js"));
  const blob = demo.audio("voice-" + Date.now(), { voice: true });
  await saveAsset({ kind: "take", name: `Nümunə vokal ${assets.filter((a) => a.kind === "take").length + 1}`, blob, mime: blob.type });
  toast("Nümunə vokal əlavə olundu — indi “Aranjman” düyməsinə bas", "ok");
});
$("#fileIn").addEventListener("change", async (e) => {
  const f = e.target.files[0]; if (!f) return;
  if (f.size > 25 * 1048576) return toast("Fayl 25 MB-dan böyükdür", "err");
  await saveAsset({ kind: "take", name: f.name.replace(/\.[^.]+$/, "").slice(0, 80), blob: f, mime: f.type });
  e.target.value = ""; toast("Fayl əlavə olundu", "ok");
});

// ---------- AI tapşırıqları ----------
const JOBS_KEY = "mizrab-jobs";
const store = { // localStorage bəzi mühitlərdə əlçatan olmaya bilər
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* yaddaşsız davam */ } },
};
const pending = () => store.get(JOBS_KEY, []);
const setPending = (l) => store.set(JOBS_KEY, l.slice(-30));
const STATE_AZ = { waiting: "Növbədə", queuing: "Növbədə", generating: "AI işləyir…", success: "Hazırdır", fail: "Uğursuz" };

async function createJob(type, params, box, meta = {}) {
  const card = h(`<div class="card job"><div class="state"><span class="spinner"></span> Göndərilir…</div><div class="out"></div></div>`);
  box.prepend(card);
  try {
    const { taskId } = await api("api/tasks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type, params }) });
    const job = { taskId, type, box: box.id, title: meta.title || "", created: Date.now() };
    setPending([...pending(), job]);
    poll(job, card);
  } catch (e) { failCard(card, e.message); }
}
function failCard(card, msg) {
  card.classList.add("fail"); $(".state", card).innerHTML = `Xəta: ${esc(msg)}`; toast(msg, "err");
}
async function poll(job, card) {
  card ||= (() => { const c = h(`<div class="card job"><div class="state"><span class="spinner"></span> Bərpa olunur…</div><div class="out"></div></div>`); $(`#${job.box}`)?.prepend(c); return c; })();
  let delay = 3000;
  const drop = () => setPending(pending().filter((j) => j.taskId !== job.taskId));
  while (true) {
    if (Date.now() - job.created > 20 * 60e3) { drop(); return failCard(card, "Vaxt bitdi (20 dəq)"); }
    let s;
    try { s = await api(`api/tasks/${encodeURIComponent(job.taskId)}`); }
    catch (e) { if (/null|not found/i.test(e.message)) { drop(); return failCard(card, e.message); } await sleep(delay); continue; }
    const secs = Math.round((Date.now() - job.created) / 1000);
    $(".state", card).innerHTML = `<span class="spinner"></span> ${STATE_AZ[s.state] || s.state} · ${secs} san${job.title ? " · " + esc(job.title) : ""}`;
    if (s.state === "success") { drop(); return showResult(job, card, s.result || {}); }
    if (s.state === "fail") { drop(); return failCard(card, s.failMsg || "AI tapşırığı uğursuz oldu"); }
    await sleep(delay); delay = Math.min(10000, delay * 1.3);
  }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function showResult(job, card, r) {
  card.classList.add("done");
  $(".state", card).textContent = `Hazırdır${job.title ? " · " + job.title : ""}`;
  const out = $(".out", card);
  if (r.lyrics?.length) {
    out.innerHTML = r.lyrics.map((l, i) => `<h3>${esc(l.title || "Variant " + (i + 1))}</h3><div class="lyric">${esc(l.text)}</div>
      <button class="btn sm" data-lyr="${i}">Bu sözlə mahnı yarat</button>`).join("<hr style='border-color:var(--line)'>");
    out.addEventListener("click", (e) => {
      const b = e.target.closest("[data-lyr]"); if (!b) return;
      const l = r.lyrics[+b.dataset.lyr];
      $("#songForm [name=lyrics]").value = l.text; $("#songForm [name=title]").value = l.title || "";
      $("#vocalsForm [name=lyrics]").value = l.text; go("song");
    });
    return;
  }
  const saved = [];
  const kind = job.type === "stems" ? "stem" : "ai";
  for (const t of r.tracks || []) {
    saved.push(await saveAsset({ kind, name: t.title || job.title || "AI trek", remoteUrl: t.url, taskId: job.taskId, audioId: t.id, duration: t.duration || undefined }));
  }
  for (const f of r.files || []) {
    const stemName = f.name.replace(/\.[a-z0-9]+$/i, "").split(/[_-]/).pop();
    const sid = (r.stemIds || []).find((s) => s.name && f.name.includes(s.name))?.id;
    saved.push(await saveAsset({ kind, name: `${job.title || "Trek"} — ${stemName}`, remoteUrl: f.url, taskId: job.taskId, audioId: sid }));
  }
  const wavBtn = (a) => (a.audioId && kind === "ai" ? `<button class="btn sm" data-act="wav" data-box="${job.box}">AI WAV</button>` : "");
  out.innerHTML = saved.length ? `<div class="list">${saved.map((a) => itemHtml(a,
    `<button class="btn sm" data-act="mix">Master et</button><button class="btn sm" data-act="stems">Stem</button><button class="btn sm" data-act="vocals">Vokal</button>
     <button class="btn sm" data-act="export">Yüklə</button><button class="btn sm" data-act="cd">Alboma</button>${wavBtn(a)}`)).join("")}</div>
     <p class="muted">Nəticələr kitabxanaya əlavə olundu və cihaza endirilir (AI linkləri 14 gün etibarlıdır).</p>` : `<div class="empty">Nəticə boşdur</div>`;
  toast("AI nəticəsi hazırdır", "ok");
  // Linklərin vaxtı bitməsin deyə arxa fonda cihaza endir
  for (const a of saved) ensureBlob(a).then(refresh).catch(() => {});
}

// Formlar
const formVals = (form) => Object.fromEntries(new FormData(form));
async function assetFromSelect(form) {
  const a = assets.find((x) => x.id === form.asset.value);
  if (!a) throw new Error("Əvvəlcə audio seç (səs yaz və ya fayl yüklə)");
  return a;
}
function guard(form, fn) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("button[type=submit]", form); btn.disabled = true;
    try { await fn(); } catch (err) { toast(err.message, "err"); } finally { btn.disabled = false; }
  });
}
const arrangeForm = $("#arrangeForm");
setupChips(arrangeForm);
arrangeForm.addEventListener("change", () => $(".cover-only", arrangeForm).classList.toggle("hidden", arrangeForm.mode.value !== "cover"));
guard(arrangeForm, async () => {
  const v = formVals(arrangeForm), a = await assetFromSelect(arrangeForm);
  const uploadUrl = await ensureUploaded(a);
  const style = buildStyle(arrangeForm);
  const common = { uploadUrl, title: v.title, style, model: v.model, vocalGender: v.vocalGender, negativeTags: v.negativeTags, styleWeight: v.styleWeight, audioWeight: v.audioWeight };
  if (v.mode === "cover") await createJob("cover", { ...common, lyrics: v.lyrics }, $("#arrangeJobs"), { title: v.title });
  else await createJob("arrange", { ...common, weirdness: v.weirdness }, $("#arrangeJobs"), { title: v.title });
});
const songForm = $("#songForm");
setupChips(songForm);
guard(songForm, async () => {
  const v = formVals(songForm);
  if (!v.instrumental && !v.lyrics.trim()) throw new Error("Söz yaz və ya “Yalnız instrumental” seç");
  await createJob("song", { title: v.title, lyrics: v.lyrics, style: buildStyle(songForm), instrumental: !!v.instrumental, vocalGender: v.vocalGender, duration: v.duration }, $("#songJobs"), { title: v.title });
});
guard($("#lyricsForm"), async () => {
  const v = formVals($("#lyricsForm"));
  await createJob("lyrics", { prompt: v.prompt }, $("#lyricsJobs"), { title: "Söz" });
});
guard($("#vocalsForm"), async () => {
  const f = $("#vocalsForm"), v = formVals(f), a = await assetFromSelect(f);
  await createJob("vocals", { uploadUrl: await ensureUploaded(a), title: v.title, lyrics: v.lyrics, style: v.style, vocalGender: v.vocalGender }, $("#vocalsJobs"), { title: v.title });
});
guard($("#stemsForm"), async () => {
  const f = $("#stemsForm"), v = formVals(f), a = await assetFromSelect(f);
  const p = a.taskId && a.audioId && a.kind === "ai" ? { taskId: a.taskId, audioId: a.audioId } : { audioUrl: await ensureUploaded(a) };
  await createJob("stems", { ...p, type: v.type }, $("#stemsJobs"), { title: a.name });
});

// ---------- Mix & Master ----------
let mix = [];
const PRESETS = {
  "Balanslı (Streaming)": { low: 0, mid: 0, high: 1, comp: 0.4, reverb: 0.08, width: 1.05, lufs: -14, ceiling: -1 },
  "İsti / Vokal önə": { low: 1.5, mid: 1.5, high: -0.5, comp: 0.45, reverb: 0.12, width: 1, lufs: -14, ceiling: -1 },
  "Parlaq / Pop": { low: 1, mid: -1, high: 2.5, comp: 0.55, reverb: 0.1, width: 1.15, lufs: -11, ceiling: -1 },
  "Klub / Yüksək": { low: 3, mid: -0.5, high: 1.5, comp: 0.7, reverb: 0.05, width: 1.1, lufs: -8.5, ceiling: -0.5 },
  "Akustik / Təbii": { low: 0, mid: 0.5, high: 0.5, comp: 0.2, reverb: 0.15, width: 1, lufs: -16, ceiling: -1 },
  "CD Master": { low: 0.5, mid: 0, high: 1, comp: 0.5, reverb: 0.08, width: 1.05, lufs: -10, ceiling: -0.3 },
};
const mf = $("#masterForm");
$("#masterPresets").innerHTML = Object.keys(PRESETS).map((k, i) => `<button type="button" class="chip" aria-pressed="${i === 0}" data-p="${esc(k)}">${esc(k)}</button>`).join("");
$("#masterPresets").addEventListener("click", (e) => {
  const c = e.target.closest(".chip"); if (!c) return;
  $$("#masterPresets .chip").forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
  for (const [k, v] of Object.entries(PRESETS[c.dataset.p])) mf.querySelector(`[name=${k}]`).value = v;
  showVals();
});
const UNITS = { low: " dB", mid: " dB", high: " dB", lufs: " LUFS", ceiling: " dB", width: "×", comp: "", reverb: "" };
function showVals() { $$(".sliders label", mf).forEach((l) => { const i = $("input", l); $("output", l).textContent = ` ${i.value}${UNITS[i.name]}`; }); }
mf.addEventListener("input", showVals); showVals();

function renderMix() {
  const box = $("#mixTracks");
  mix = mix.filter((m) => assets.some((a) => a.id === m.id));
  box.innerHTML = mix.length ? mix.map((m, i) => {
    const a = assets.find((x) => x.id === m.id);
    return `<div class="mixrow" data-i="${i}"><div class="name"><span class="kind">${KIND_AZ[a.kind]}</span>${esc(a.name)}</div>
      <label>Səviyyə ${m.gainDb} dB<input type="range" min="-24" max="12" step="0.5" value="${m.gainDb}" data-k="gainDb" /></label>
      <label>Pan ${m.pan}<input type="range" min="-1" max="1" step="0.1" value="${m.pan}" data-k="pan" /></label>
      <button class="btn sm" data-rm="${i}">✕</button></div>`;
  }).join("") : `<div class="empty">Mixə trek əlavə et (məs: vokal + minus və ya bir hazır mahnı)</div>`;
}
$("#mixTracks").addEventListener("input", (e) => {
  const k = e.target.dataset.k; if (!k) return;
  const i = +e.target.closest(".mixrow").dataset.i; mix[i][k] = +e.target.value;
  e.target.previousSibling.textContent = `${k === "pan" ? "Pan" : "Səviyyə"} ${e.target.value}${k === "pan" ? "" : " dB"}`;
});
$("#mixTracks").addEventListener("click", (e) => { const b = e.target.closest("[data-rm]"); if (b) { mix.splice(+b.dataset.rm, 1); renderMix(); } });
$("#mixAddBtn").addEventListener("click", () => {
  const id = $("#mixAdd").value; if (!id) return;
  if (!mix.some((m) => m.id === id)) mix.push({ id, gainDb: 0, pan: 0 });
  renderMix();
});
$("#renderBtn").addEventListener("click", async () => {
  if (!mix.length) return toast("Əvvəlcə mixə trek əlavə et", "err");
  const btn = $("#renderBtn"); btn.disabled = true; $("#masterOut").innerHTML = `<p class="muted"><span class="spinner" style="display:inline-block"></span> Emal olunur…</p>`;
  try {
    const tracks = [];
    for (const m of mix) tracks.push({ buffer: await bufferOf(m.id), gainDb: m.gainDb, pan: m.pan });
    const s = Object.fromEntries([...new FormData(mf)].map(([k, v]) => [k, +v]));
    const out = await renderMaster(tracks, s);
    const first = assets.find((a) => a.id === mix[0].id);
    const a = await saveAsset({ kind: "master", name: `${first.name.replace(/ — Master.*$/, "")} — Master`, blob: encodeWav(out), mime: "audio/wav", duration: out.duration });
    decoded.set(a.id, out);
    $("#masterOut").innerHTML = itemHtml(a, `<button class="btn sm primary" data-act="export">MP3 yüklə</button><button class="btn sm" data-act="cd">Alboma</button>`);
    $("#expAsset").value = a.id;
    toast("Master hazırdır və kitabxanaya saxlanıldı", "ok");
  } catch (e) { $("#masterOut").innerHTML = ""; toast("Master xətası: " + e.message, "err"); }
  finally { btn.disabled = false; }
});

// ---------- Export ----------
async function at44k(id) {
  const buf = await bufferOf(id);
  return buf.sampleRate === SR && buf.numberOfChannels === 2 ? buf : renderMaster([{ buffer: buf }], null);
}
async function exportFile(id) {
  const a = assets.find((x) => x.id === id); if (!a) throw new Error("Trek seç");
  const fmt = $("#expFmt").value, buf = await at44k(id), base = ascii(a.name).replace(/[\\/:*?"<>|]/g, "").trim() || "trek";
  const p = $("#expProgress");
  if (fmt === "wav") return new File([encodeWav(buf)], base + ".wav", { type: "audio/wav" });
  const blob = await encodeMp3(buf, +fmt.split("-")[1], { title: a.name, artist: $("#cdArtist").value || "" }, (x) => (p.textContent = `MP3 kodlaşdırılır: ${Math.round(x * 100)}%`));
  p.textContent = "";
  return new File([blob], base + ".mp3", { type: "audio/mpeg" });
}
// Claude artifact daxilində endirmə yalnız platformanın "downloads" icazəsi ilə mümkündür; digər yerlərdə adi endirmə
const hostDownloads = window.claude?.use ? window.claude.use("downloads").catch(() => null) : Promise.resolve(null);
async function download(file) {
  const dl = await hostDownloads;
  if (dl) {
    try { await dl.save({ filename: file.name, data: file }); return true; }
    catch (err) {
      if (err?.code === "declined") return false;
      if (err?.code === "rejected_extension") throw new Error("Bu formatı demo səhifədə endirmək olmur — MP3 və ya CD paketini (ZIP) seç.");
      throw new Error(err?.message || "Fayl endirilmədi");
    }
  }
  const u = URL.createObjectURL(file), aEl = h(`<a href="${u}" download="${esc(file.name)}"></a>`);
  document.body.append(aEl); aEl.click(); aEl.remove(); setTimeout(() => URL.revokeObjectURL(u), 60e3);
  return true;
}
$("#expBtn").addEventListener("click", async (e) => {
  e.target.disabled = true;
  try { const f = await exportFile($("#expAsset").value); if (await download(f)) toast(`${f.name} hazırdır (${(f.size / 1048576).toFixed(1)} MB)`, "ok"); }
  catch (err) { toast(err.message, "err"); } finally { e.target.disabled = false; }
});
if (!navigator.canShare) $("#shareBtn").hidden = true;
$("#shareBtn").addEventListener("click", async (e) => {
  e.target.disabled = true;
  try {
    const f = await exportFile($("#expAsset").value);
    if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f], title: f.name });
    else { download(f); toast("Bu cihazda paylaşma yoxdur — fayl yükləndi"); }
  } catch (err) { if (err.name !== "AbortError") toast(err.message, "err"); } finally { e.target.disabled = false; }
});

// ---------- CD albomu ----------
let cdTracks = store.get("mizrab-cd", []);
function addCd(id) { if (id && !cdTracks.includes(id)) { cdTracks.push(id); renderCd(); } }
function renderCd() {
  cdTracks = cdTracks.filter((id) => assets.some((a) => a.id === id));
  store.set("mizrab-cd", cdTracks);
  const gap = +$("#cdGap").value || 0;
  let total = 0;
  $("#cdList").innerHTML = cdTracks.map((id, i) => {
    const a = assets.find((x) => x.id === id); total += (a.duration || 0) + (i ? gap : 0);
    return `<li class="item"><div class="meta"><div class="name">${String(i + 1).padStart(2, "0")}. ${esc(a.name)}</div><div class="sub">${a.duration ? fmtTime(a.duration) : "müddət bilinmir"}</div></div>
      <div class="acts"><button class="btn sm" data-cd="up" data-i="${i}">↑</button><button class="btn sm" data-cd="down" data-i="${i}">↓</button><button class="btn sm" data-cd="rm" data-i="${i}">✕</button></div></li>`;
  }).join("") || `<div class="empty">Albom boşdur</div>`;
  const pct = (total / CD_MAX_SECONDS) * 100;
  $("#cdBarFill").style.width = Math.min(100, pct) + "%"; $("#cdBarFill").classList.toggle("over", pct > 100);
  $("#cdTime").textContent = `${fmtTime(total)} / 79:57 · ${cdTracks.length} trek`;
}
$("#cdGap").addEventListener("input", renderCd);
$("#cdAddBtn").addEventListener("click", () => addCd($("#cdAdd").value));
$("#cdList").addEventListener("click", (e) => {
  const b = e.target.closest("[data-cd]"); if (!b) return;
  const i = +b.dataset.i, j = b.dataset.cd === "up" ? i - 1 : i + 1;
  if (b.dataset.cd === "rm") cdTracks.splice(i, 1);
  else if (j >= 0 && j < cdTracks.length) [cdTracks[i], cdTracks[j]] = [cdTracks[j], cdTracks[i]];
  renderCd();
});
$("#cdBtn").addEventListener("click", async (e) => {
  if (!cdTracks.length) return toast("Alboma trek əlavə et", "err");
  e.target.disabled = true; const p = $("#cdProgress");
  try {
    const tracks = [];
    for (const [i, id] of cdTracks.entries()) { p.textContent = `Treklər hazırlanır: ${i + 1}/${cdTracks.length}`; tracks.push({ title: assets.find((a) => a.id === id).name, buffer: await at44k(id) }); }
    const album = $("#cdTitle").value.trim() || "Albom", artist = $("#cdArtist").value.trim() || "Naməlum ifaçı";
    const zip = await buildCdPackage({ album, artist, tracks, gap: +$("#cdGap").value || 0, includeMp3: $("#cdMp3").checked, onProgress: (m) => (p.textContent = m) });
    const file = new File([zip], `${ascii(album).replace(/[^\w .-]/g, "").trim() || "album"} - CD.zip`, { type: "application/zip" });
    if (/Android|iPhone|iPad/i.test(navigator.userAgent) && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: file.name }).catch(() => download(file));
    else download(file);
    p.textContent = `Hazırdır: ${file.name} (${(file.size / 1048576).toFixed(1)} MB). ZIP-i aç və “CD-yə necə yazılır?” təlimatına bax.`;
  } catch (err) { p.textContent = ""; toast(err.message, "err"); } finally { e.target.disabled = false; }
});

// ---------- Başlanğıc ----------
await refresh();
if (DEMO) setPending([]); else for (const j of pending()) poll(j); // demo tapşırıqları yaddaşda yaşayır
go(location.hash.slice(1) || "home");
window.addEventListener("hashchange", () => go(location.hash.slice(1)));
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
