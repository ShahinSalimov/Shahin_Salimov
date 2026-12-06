// Serversiz DEMO rejimi (GitHub Pages, kataloq): server API-ni brauzerin içində təqlid edir.
// AI nəticələri sintetik nümunə audiodur. Real AI üçün tətbiq Node serverlə işə salınır.
const tasks = new Map();
const DELAY = 2500;
const uid = () => "demo-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

const LYRICS = [
  { title: "Sənin üçün", text: "[Verse]\nGecələr ulduz kimi yanır gözlərin\nKöks ötürür küləklər, susur sözlərim\n\n[Chorus]\nSənin üçün oxuyuram bu gecə\nBakının küləyi kimi sərbəst, incə" },
  { title: "Yol", text: "[Verse]\nUzun yollar keçdim səni tapana qədər\nHər addımda bir xatirə, bir kədər\n\n[Chorus]\nBu yol bizimdir, bu səs bizimdir" },
];

export async function handle(path, opts = {}) {
  await new Promise((r) => setTimeout(r, 250));
  if (path === "api/status") return { mock: true, demo: true, credits: null };
  if (path === "api/upload") return { url: `mock://upload/${uid()}` };
  if (path === "api/tasks") {
    const { type, params } = JSON.parse(opts.body || "{}");
    if (["arrange", "song", "vocals"].includes(type) && !String(params?.title || "").trim()) throw new Error("\"Mahnının adı\" boş ola bilməz");
    const id = uid();
    tasks.set(id, { type, params: params || {}, created: Date.now() });
    return { taskId: id };
  }
  const m = path.match(/^api\/tasks\/(.+)$/);
  if (m) {
    const id = decodeURIComponent(m[1]), t = tasks.get(id);
    if (!t) throw new Error("recordInfo is null");
    const age = Date.now() - t.created;
    if (age < DELAY / 2) return { state: "queuing" };
    if (age < DELAY) return { state: "generating" };
    return { state: "success", result: result(id, t) };
  }
  throw new Error("Demo rejimində bu əməliyyat yoxdur");
}

function result(id, t) {
  const title = t.params.title || "AI Demo";
  const empty = { tracks: [], files: [], lyrics: [], stemIds: [] };
  if (t.type === "lyrics") return { ...empty, lyrics: LYRICS };
  if (t.type === "stems") return { ...empty,
    files: [{ url: `mock://stem/${id}/Vocals`, name: "Vocals.wav" }, { url: `mock://stem/${id}/Instrumental`, name: "Instrumental.wav" }],
    stemIds: [{ id: id + "-v", name: "Vocals" }, { id: id + "-i", name: "Instrumental" }] };
  if (t.type === "wav") return { ...empty, files: [{ url: `mock://wav/${id}`, name: "master.wav" }] };
  return { ...empty, tracks: [1, 2].map((n) => ({ id: `${id}-a${n}`, title: `${title} (v${n})`, url: `mock://track/${id}/${n}`, duration: 12 })) };
}

// Sintetik demo audio, 12 san, 44.1 kHz stereo WAV. voice:true → vibratolu tək melodiya (nümunə vokal)
export function audio(key, { voice = false } = {}) {
  const sr = 44100, secs = 12, n = sr * secs;
  let seed = [...key].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const roots = [220, 174.61, 261.63, 196].map((f) => f * (0.9 + rnd() * 0.2));
  const melody = [0, 2, 4, 7, 4, 2, 0, -3].map((s) => Math.pow(2, s / 12));
  const beat = 60 / (90 + Math.floor(rnd() * 30));
  const ab = new ArrayBuffer(44 + n * 4), v = new DataView(ab);
  for (let i = 0; i < n; i++) {
    const t = i / sr, f = roots[Math.floor(t / (beat * 4)) % 4];
    const env = Math.min(1, t * 4) * Math.min(1, (secs - t) * 2);
    let s;
    if (voice) {
      const note = melody[Math.floor(t / beat) % melody.length], vib = 1 + 0.006 * Math.sin(2 * Math.PI * 5.5 * t);
      const ph = 2 * Math.PI * f * 2 * note * vib * t, ne = 0.5 + 0.5 * Math.sin(Math.PI * ((t / beat) % 1));
      s = 0.3 * ne * (Math.sin(ph) + 0.35 * Math.sin(2 * ph) + 0.15 * Math.sin(3 * ph));
    } else {
      s = 0.12 * (Math.sin(2 * Math.PI * f * t) + Math.sin(2 * Math.PI * f * 1.25 * t) + Math.sin(2 * Math.PI * f * 1.5 * t));
      s += 0.18 * Math.sin(2 * Math.PI * (f / 2) * t);
      const bt = t % beat; s += 0.35 * Math.sin(2 * Math.PI * 60 * bt) * Math.exp(-bt * 25);
    }
    const x = Math.max(-1, Math.min(1, s * env * 0.8));
    v.setInt16(44 + i * 4, x * 32767, true); v.setInt16(46 + i * 4, x * 0.95 * 32767, true);
  }
  const w = (o, s) => [...s].forEach((c, k) => v.setUint8(o + k, c.charCodeAt(0)));
  w(0, "RIFF"); v.setUint32(4, 36 + n * 4, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 4, true);
  v.setUint16(32, 4, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 4, true);
  return new Blob([ab], { type: "audio/wav" });
}
