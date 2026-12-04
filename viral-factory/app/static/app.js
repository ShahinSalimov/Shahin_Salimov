const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let S = null;
let formsFilled = false;
const STATUS_AZ = { queued: "növbədə", rendering: "render olunur", ready: "hazır", scheduled: "planlanıb", uploaded: "YouTube-da", failed: "xəta" };
const DAYS = ["B.e", "Ç.a", "Ç", "C.a", "C", "Ş", "B"];

async function api(path, opts = {}) {
  const r = await fetch(path, opts.body && !(opts.body instanceof FormData)
    ? { ...opts, headers: { "Content-Type": "application/json" }, body: JSON.stringify(opts.body) } : opts);
  if (r.status === 401) { location.href = "/login"; return; }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) { alert(data.detail || "Xəta"); throw new Error(data.detail); }
  return data;
}

document.querySelectorAll("#tabs button").forEach((b) => b.onclick = () => {
  document.querySelectorAll("#tabs button, .tab").forEach((x) => x.classList.remove("on"));
  b.classList.add("on"); $("#" + b.dataset.tab).classList.add("on");
});

function renderHome() {
  const w = S.worker;
  $("#current").textContent = w.current || (w.paused_until * 1000 > Date.now() ? "Limit gözlənilir…" : "boşdur");
  $("#queue").textContent = w.queue.length ? `Növbədə: ${w.queue.length} — ${w.queue.slice(0, 4).join(", ")}` : "";
  $("#counts").innerHTML = Object.entries(STATUS_AZ).map(([k, v]) => `<span class="pill s-${k}">${v}: ${S.counts[k] || 0}</span>`).join(" ");
  $("#log").innerHTML = w.log.slice().reverse().map((l) => `<div><span class="muted">${new Date(l.t * 1000).toLocaleTimeString()}</span> ${esc(l.text)}</div>`).join("");
  if (document.activeElement?.id !== "ap_on") $("#ap_on").checked = !!S.settings.autopilot;
  if (document.activeElement?.id !== "ap_up") $("#ap_up").checked = !!S.settings.auto_upload;
  const box = $("#manualbox");
  box.hidden = !w.manual.length;
  const have = [...document.querySelectorAll("#manual [data-mid]")].map((x) => x.dataset.mid).join();
  if (have !== w.manual.map((m) => m.id).join()) {
    $("#manual").innerHTML = w.manual.map((m) => `
      <div class="manual" data-mid="${m.id}"><b>${esc(m.label)}</b>
        <ol><li>Prompt-u kopyalayın <button class="ghost cp">Kopyala</button>${m.images.length ? ` və bu şəkli claude.ai-yə əlavə edin: ${m.images.map((p) => `<a target="_blank" href="/files/manual-image?path=${encodeURIComponent(p)}">şəkil</a>`).join(" ")}` : ""}</li>
        <li>claude.ai-də göndərin, cavabı (JSON) aşağıya yapışdırın</li></ol>
        <textarea class="prompt" rows="4" readonly>${esc(m.prompt)}</textarea>
        <textarea class="answer" rows="5" placeholder="Claude-un cavabı"></textarea>
        <button class="send">Cavabı göndər</button></div>`).join("");
    document.querySelectorAll("#manual .manual").forEach((el) => {
      $(".cp", el).onclick = () => navigator.clipboard.writeText($(".prompt", el).value);
      $(".send", el).onclick = () => api(`/api/manual/${el.dataset.mid}`, { method: "POST", body: { answer: $(".answer", el).value } }).then(refresh);
    });
  }
}

function renderRefs() {
  $("#reflist").innerHTML = S.references.slice().reverse().map((r) => {
    const st = S.styles.find((s) => s.id === r.style_id);
    return `<div class="card refcard">
      ${r.frames?.length ? `<img src="/files/ref/${r.id}/sheet" alt="">` : ""}
      <div><b>${esc(r.name)}</b> <span class="pill">${esc(r.status)}</span>
      <div class="muted">${r.meta ? `${r.meta.duration_s}s · ${r.meta.orientation}` : esc(r.url || "")}</div>
      ${st ? `<div>Stil: <b>${esc(st.name)}</b> → ${esc(st.renderer)}<br><span class="muted">${esc(st.summary)}</span></div>` : ""}
      ${r.error ? `<div class="err">${esc(r.error)}</div>` : ""}
      <button class="ghost" onclick="api('/api/reference/${r.id}/analyze',{method:'POST'}).then(refresh)">Yenidən analiz et</button></div></div>`;
  }).join("") || `<p class="muted">Hələ referans yoxdur.</p>`;
}

function renderStyles() {
  const sel = $("#rendsel");
  if (!sel.options.length) sel.innerHTML = S.renderers.map((r) => `<option value="${r.id}">${esc(r.title)}</option>`).join("");
  $("#stylelist").innerHTML = S.styles.map((s) => `
    <div class="card style ${s.active ? "" : "off"}">
      <div class="row"><b>${esc(s.name)}</b> <span class="pill">${esc(s.renderer)}</span>
        <span class="pill">${s.format === "both" ? "short + uzun" : s.format === "long" ? "uzun" : "short"}</span>
        ${s.status !== "ok" ? `<span class="pill s-failed">${esc(s.status)}</span>` : ""}
        <label class="right"><input type="checkbox" ${s.active ? "checked" : ""} onchange="patchStyle('${s.id}',{active:this.checked})"> aktiv</label></div>
      ${s.summary ? `<p>${esc(s.summary)}</p>` : ""}
      ${s.why_viral?.length ? `<details><summary>Niyə viral olur / qaydalar</summary><ul>${[...s.why_viral, ...s.content_rules].map((x) => `<li>${esc(x)}</li>`).join("")}</ul></details>` : ""}
      <textarea rows="2" placeholder="Əlavə göstəriş (məs. 'sayğacı göstərmə, daha çox maraq oyatsın')" onchange="patchStyle('${s.id}',{instructions:this.value})">${esc(s.instructions || "")}</textarea>
      <div class="row">
        <button onclick="ideas('${s.id}',1)">1 nümunə video</button>
        <button class="ghost" onclick="ideas('${s.id}',5)">5 video</button>
        <select onchange="patchStyle('${s.id}',{renderer:this.value})">${S.renderers.map((r) => `<option value="${r.id}" ${r.id === s.renderer ? "selected" : ""}>${esc(r.title)}</option>`).join("")}${S.renderers.some((r) => r.id === s.renderer) ? "" : `<option selected>${esc(s.renderer)}</option>`}</select>
        <select onchange="patchStyle('${s.id}',{format:this.value})">${["short", "long", "both"].map((f) => `<option ${f === s.format ? "selected" : ""}>${f}</option>`).join("")}</select>
        <button class="ghost danger" onclick="if(confirm('Stil silinsin?'))api('/api/style/${s.id}',{method:'DELETE'}).then(refresh)">Sil</button>
      </div></div>`).join("") || `<p class="muted">Stil yoxdur. Referans əlavə edin və ya yuxarıdan hazır stil yaradın.</p>`;
}
window.patchStyle = (id, body) => api(`/api/style/${id}`, { method: "PATCH", body }).then(refresh);
window.ideas = (id, n) => api(`/api/style/${id}/ideas`, { method: "POST", body: { n } }).then(refresh);

function renderVideos() {
  const f = $("#vfilter").value;
  const list = S.videos.filter((v) => !f || v.status === f);
  const key = list.map((v) => v.id + v.status + (v.publish_at || "") + (v.stage || "")).join();
  if (renderVideos.key === key) return;
  renderVideos.key = key;
  $("#videolist").innerHTML = list.map((v) => `
    <div class="vcard ${v.format}">
      ${v.thumb ? `<img src="/files/thumb/${v.id}?${v.updated}" onclick="play('${v.id}')">` : `<div class="ph">${STATUS_AZ[v.status] || v.status}</div>`}
      <div class="vbody">
        <span class="pill s-${v.status}">${STATUS_AZ[v.status] || v.status}</span> <span class="pill">${v.format}</span>
        ${v.duration ? `<span class="muted">${Math.round(v.duration)}s</span>` : ""}
        <div class="vt">${esc(v.title)}</div>
        ${v.publish_local ? `<div class="muted">Yayım: ${esc(v.publish_local)}</div>` : ""}
        ${v.youtube_id ? `<a target="_blank" href="https://youtu.be/${v.youtube_id}">YouTube</a>` : ""}
        ${v.status === "rendering" || v.status === "queued" ? `<div class="muted">${esc(v.stage || "")}</div>` : ""}
        ${v.error ? `<div class="err">${esc(v.error)}</div>` : ""}
        <div class="row">
          ${v.file ? `<a class="btn ghost" href="/files/video/${v.id}?download=1">Yüklə</a>` : ""}
          ${v.status === "scheduled" ? `<button class="ghost" onclick="api('/api/video/${v.id}',{method:'PATCH',body:{unschedule:true}}).then(refresh)">Plandan çıxar</button>` : ""}
          ${["ready", "failed", "scheduled"].includes(v.status) ? `<button class="ghost" onclick="api('/api/video/${v.id}/rerender',{method:'POST'}).then(refresh)">Yenidən render</button>` : ""}
          <button class="ghost danger" onclick="if(confirm('Silinsin?'))api('/api/video/${v.id}',{method:'DELETE'}).then(refresh)">Sil</button>
        </div>
      </div></div>`).join("") || `<p class="muted">Video yoxdur.</p>`;
}
$("#vfilter").onchange = () => { renderVideos.key = null; renderVideos(); };
window.play = (id) => {
  const v = S.videos.find((x) => x.id === id);
  $("#pv").src = `/files/video/${id}`;
  $("#pinfo").innerHTML = `<b>${esc(v.title)}</b><p>${esc(v.description).replace(/\n/g, "<br>")}</p><p class="muted">${esc((v.tags || []).join(", "))}</p>
    <details><summary>Addımlar</summary>${(v.steps || []).map((s) => `<div class="muted">${new Date(s.t * 1000).toLocaleString()} · ${esc(s.text)}</div>`).join("")}</details>`;
  $("#player").showModal();
};

function renderPlan() {
  const p = S.plan;
  $("#plansum").innerHTML = `${p.first} → ${p.last}: <b>${p.slots_short}</b> short + <b>${p.slots_long}</b> uzun video.
    Çatışmır: <b>${p.needed.short}</b> short, <b>${p.needed.long}</b> uzun.`;
}

function renderPublish() {
  $("#csok").textContent = S.youtube.client_secret ? "✓ yüklənib" : "";
  $("#ytok").textContent = S.youtube.connected ? "✓ qoşulub" : "";
  $("#quota").textContent = `Bu gün yüklənib: ${S.youtube.quota_today}`;
}

function fillForms() {
  if (formsFilled) return;
  formsFilled = true;
  const s = S.settings, pl = s.plan;
  const sf = $("#setform");
  for (const k of ["brain", "claude_cli_model", "anthropic_key", "anthropic_model", "language", "voice", "quality"]) sf.elements[k].value = s[k] ?? "";
  $("#clistatus").textContent = S.claude_cli ? "Claude Code bu kompüterdə tapıldı." : "Claude Code tapılmadı: 'manual' rejimi seçin və ya README-dəki kimi quraşdırın.";
  const pf = $("#planform");
  pf.elements.start_date.value = pl.start_date || "";
  pf.elements.days.value = pl.days;
  pf.elements.timezone.value = pl.timezone;
  pf.elements.short_times.value = pl.short_times.join(", ");
  pf.elements.long_time.value = pl.long_time;
  $("#lw").innerHTML = DAYS.map((d, i) => `<label><input type="checkbox" value="${i}" ${pl.long_weekdays.includes(i) ? "checked" : ""}>${d}</label>`).join("");
}

$("#setform").onsubmit = (e) => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target));
  api("/api/settings", { method: "POST", body }).then(() => alert("Yadda saxlanıldı"));
};
$("#planform").onsubmit = (e) => {
  e.preventDefault();
  const f = e.target.elements;
  const plan = {
    start_date: f.start_date.value, days: +f.days.value, timezone: f.timezone.value.trim(),
    short_times: f.short_times.value.split(",").map((x) => x.trim()).filter((x) => /^\d{1,2}:\d{2}$/.test(x)),
    long_time: f.long_time.value.trim(),
    long_weekdays: [...document.querySelectorAll("#lw input:checked")].map((x) => +x.value),
  };
  api("/api/settings", { method: "POST", body: { plan } }).then(refresh);
};
$("#refform").onsubmit = (e) => {
  e.preventDefault();
  const btn = $("button", e.target); btn.disabled = true; btn.textContent = "Yüklənir…";
  api("/api/reference", { method: "POST", body: new FormData(e.target) })
    .then(() => { e.target.reset(); refresh(); })
    .finally(() => { btn.disabled = false; btn.textContent = "Əlavə et və analiz et"; });
};
$("#styleform").onsubmit = (e) => {
  e.preventDefault();
  api("/api/style", { method: "POST", body: Object.fromEntries(new FormData(e.target)) }).then(() => { e.target.reset(); refresh(); });
};
$("#fill").onclick = () => api("/api/plan/fill", { method: "POST" }).then((r) => { alert(`Növbəyə qoyuldu: ${r.queued.short} short, ${r.queued.long} uzun`); refresh(); });
$("#assign").onclick = () => api("/api/plan/assign", { method: "POST" }).then((r) => { alert(`Plana yerləşdi: ${r.assigned}`); refresh(); });
const apSave = () => api("/api/autopilot", { method: "POST", body: { on: $("#ap_on").checked, upload: $("#ap_up").checked } });
$("#ap_on").onchange = apSave; $("#ap_up").onchange = apSave;
$("#cs").onchange = (e) => { const fd = new FormData(); fd.append("file", e.target.files[0]); api("/api/youtube/client_secret", { method: "POST", body: fd }).then(refresh); };
$("#ytconnect").onclick = () => api("/api/youtube/connect", { method: "POST" }).then((r) => alert(r.message));
$("#ytupload").onclick = () => api("/api/youtube/upload", { method: "POST" }).then(refresh);
$("#export").onclick = () => api("/api/export", { method: "POST" }).then((r) => { $("#exportres").textContent = `${r.count} video → ${r.path}`; });

async function refresh() {
  S = await api("/api/state");
  if (!S) return;
  fillForms(); renderHome(); renderRefs(); renderStyles(); renderVideos(); renderPlan(); renderPublish();
}
refresh();
setInterval(() => { if (!document.hidden && !document.querySelector("#stylelist textarea:focus, #manual textarea:focus")) refresh(); }, 3000);
