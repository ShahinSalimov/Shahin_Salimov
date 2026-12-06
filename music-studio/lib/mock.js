// MOCK rejimi: KIE_API_KEY olmadan (və ya KIE_MOCK=1) bütün axını kredit xərcləmədən test etmək üçün.
// Real Kie.ai cavab formatını təqlid edir və sintetik audio (WAV) yaradır.
import { randomUUID } from "node:crypto";

const tasks = new Map();
const DELAY_MS = Number(process.env.KIE_MOCK_DELAY || 2500);

export function mockCreate(type, payload) {
  const id = "mock-" + randomUUID();
  tasks.set(id, { type, payload, created: Date.now() });
  if (tasks.size > 500) tasks.delete(tasks.keys().next().value);
  return id;
}

export function mockRecord(id) {
  const t = tasks.get(id);
  if (!t) { const e = new Error("recordInfo is null"); e.status = 404; throw e; }
  const age = Date.now() - t.created;
  if (age < DELAY_MS / 2) return { state: "queuing" };
  if (age < DELAY_MS) return { state: "generating" };
  const title = t.payload.input.title || "AI Demo";
  const track = (n) => ({ id: `${id}-a${n}`, title: `${title} (v${n})`, audio_url: `mock://track/${id}/${n}`,
    image_url: null, duration: 12, tags: t.payload.input.style || t.payload.input.tags || "" });
  switch (t.type) {
    case "lyrics":
      return { state: "success", response: { resultObject: { lyricsData: [
        { title: "Sənin üçün", text: "[Verse]\nGecələr ulduz kimi yanır gözlərin\nKöks ötürür küləklər, susur sözlərim\n\n[Chorus]\nSənin üçün oxuyuram bu gecə\nBakının küləyi kimi sərbəst, incə" },
        { title: "Yol", text: "[Verse]\nUzun yollar keçdim səni tapana qədər\n\n[Chorus]\nBu yol bizimdir, bu səs bizimdir" },
      ] } } };
    case "stems":
      return { state: "success", response: {
        resultUrls: [`mock://stem/${id}/Vocals.wav`, `mock://stem/${id}/Instrumental.wav`],
        resultObject: { origin_data: [{ id: `${id}-v`, stem_name: "Vocals" }, { id: `${id}-i`, stem_name: "Instrumental" }] } } };
    case "wav":
      return { state: "success", response: { resultUrls: [`mock://wav/${id}/master.wav`] } };
    default:
      return { state: "success", response: { data: [track(1), track(2)] } };
  }
}

// Sadə, dinlənilə bilən demo: akkord ardıcıllığı + bas + ritm (12 san, 44.1kHz stereo 16-bit)
export function mockAudio(key) {
  const sr = 44100, secs = 12, n = sr * secs;
  let seed = [...key].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const roots = [220, 174.61, 261.63, 196].map((f) => f * (0.9 + rnd() * 0.2));
  const bpm = 90 + Math.floor(rnd() * 30), beat = 60 / bpm;
  const data = Buffer.alloc(44 + n * 4);
  for (let i = 0; i < n; i++) {
    const t = i / sr, bar = Math.floor(t / (beat * 4)) % 4, f = roots[bar];
    const env = Math.min(1, t * 4) * Math.min(1, (secs - t) * 2);
    let s = 0.12 * (Math.sin(2 * Math.PI * f * t) + Math.sin(2 * Math.PI * f * 1.25 * t) + Math.sin(2 * Math.PI * f * 1.5 * t));
    s += 0.18 * Math.sin(2 * Math.PI * (f / 2) * t);
    const bt = t % beat; s += 0.35 * Math.sin(2 * Math.PI * 60 * bt) * Math.exp(-bt * 25);
    const v = Math.max(-1, Math.min(1, s * env * 0.8));
    const l = Math.round(v * 32767), r = Math.round(v * 0.95 * 32767);
    data.writeInt16LE(l, 44 + i * 4); data.writeInt16LE(r, 46 + i * 4);
  }
  writeWavHeader(data, n, sr);
  return data;
}

function writeWavHeader(b, frames, sr) {
  b.write("RIFF", 0); b.writeUInt32LE(36 + frames * 4, 4); b.write("WAVE", 8);
  b.write("fmt ", 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34);
  b.write("data", 36); b.writeUInt32LE(frames * 4, 40);
}
