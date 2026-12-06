// Studiya xidmətlərini Kie.ai (Suno) createTask payload-larına çevirir və validasiya edir.
const MODELS = ["V6", "V6_MINI", "V6_WILD", "V5_5", "V5"];

const str = (v, max, name, required = false) => {
  const s = typeof v === "string" ? v.trim() : "";
  if (required && !s) throw new Error(`"${name}" boş ola bilməz`);
  if (s.length > max) throw new Error(`"${name}" maksimum ${max} simvol ola bilər`);
  return s;
};
const num01 = (v) => (v === undefined || v === null || v === "" ? undefined : Math.min(1, Math.max(0, Math.round(Number(v) * 100) / 100)));
const model = (m) => (MODELS.includes(m) ? m : "V6");
const gender = (g) => (g === "m" || g === "f" ? g : undefined);
const url = (u, name) => {
  const s = str(u, 2000, name, true);
  if (!/^(https:\/\/|mock:\/\/)/.test(s)) throw new Error(`"${name}" düzgün URL deyil`);
  return s;
};
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== ""));

export const TASK_TYPES = {
  // Musiqiçinin öz səsinin üzərinə tam aranjman (instrumental) qurur — səs olduğu kimi qalır
  arrange: (p) => ({
    model: "ai-music-api/add-instrumental",
    input: clean({
      upload_url: url(p.uploadUrl, "Vokal faylı"),
      title: str(p.title, 80, "Mahnının adı", true),
      tags: str(p.style, 1000, "Stil", true),
      negative_tags: str(p.negativeTags, 200, "İstənməyən elementlər") || "low quality, noise, distortion",
      model: model(p.model),
      vocal_gender: gender(p.vocalGender),
      style_weight: num01(p.styleWeight),
      audio_weight: num01(p.audioWeight),
      weirdness_constraint: num01(p.weirdness),
    }),
  }),
  // Səs yazısını (və ya zümzüməni) yeni stildə tam mahnıya çevirir (cover / remake)
  cover: (p) => {
    const instrumental = !!p.instrumental;
    return {
      model: "ai-music-api/upload-and-cover-audio",
      input: clean({
        upload_url: url(p.uploadUrl, "Audio faylı"),
        instrumental,
        model: model(p.model),
        title: str(p.title, 80, "Mahnının adı"),
        style: str(p.style, 1000, "Stil", true),
        lyrics: instrumental ? undefined : str(p.lyrics, 5000, "Söz"),
        vocal_gender: instrumental ? undefined : gender(p.vocalGender),
        negative_tags: str(p.negativeTags, 200, "İstənməyən elementlər"),
        audio_weight: num01(p.audioWeight),
        style_weight: num01(p.styleWeight),
      }),
    };
  },
  // Sıfırdan: söz + stil → tam mahnı
  song: (p) => {
    const instrumental = !!p.instrumental;
    const lyrics = instrumental ? "" : str(p.lyrics, 5000, "Söz");
    const d = Number(p.duration);
    return {
      model: "ai-music-api/generate",
      input: clean({
        custom_mode: true,
        instrumental,
        model: model(p.model),
        title: str(p.title, 80, "Mahnının adı", true),
        style: str(p.style, 1000, "Stil", true),
        lyrics: lyrics || undefined,
        negative_tags: str(p.negativeTags, 200, "İstənməyən elementlər"),
        vocal_gender: instrumental ? undefined : gender(p.vocalGender),
        style_weight: num01(p.styleWeight),
        duration: d >= 10 && d <= 360 ? Math.round(d) : undefined,
      }),
    };
  },
  // Hazır beat/minusun üzərinə AI vokal əlavə edir
  vocals: (p) => ({
    model: "ai-music-api/add-vocals",
    input: clean({
      upload_url: url(p.uploadUrl, "Minus/beat faylı"),
      title: str(p.title, 80, "Mahnının adı", true),
      style: str(p.style, 1000, "Vokal stili", true),
      lyrics: str(p.lyrics, 5000, "Söz"),
      negative_tags: str(p.negativeTags, 200, "İstənməyən elementlər") || "off-key, robotic",
      vocal_gender: gender(p.vocalGender),
      model: model(p.model),
    }),
  }),
  // AI söz yazarı
  lyrics: (p) => ({
    model: "ai-music-api/generate-lyrics",
    input: { prompt: str(p.prompt, 200, "Mövzu", true) },
  }),
  // Stem ayırma: vokal / minus və ya alətlər üzrə
  stems: (p) => {
    const type = ["separate_vocal", "split_stem"].includes(p.type) ? p.type : "separate_vocal";
    const input = p.taskId && p.audioId
      ? { task_id: str(p.taskId, 100, "taskId", true), audio_id: str(p.audioId, 100, "audioId", true) }
      : { audio_url: url(p.audioUrl, "Audio faylı") };
    return { model: "ai-music-api/separate-vocals", input: { ...input, type } };
  },
  // Studiya keyfiyyətli WAV (yalnız Kie.ai-da yaradılmış treklər üçün)
  wav: (p) => ({
    model: "ai-music-api/convert-to-wav-format",
    input: { task_id: str(p.taskId, 100, "taskId", true), audio_id: str(p.audioId, 100, "audioId", true) },
  }),
};

export function buildTask(type, params) {
  const fn = Object.hasOwn(TASK_TYPES, type) ? TASK_TYPES[type] : null;
  if (!fn) throw new Error(`Naməlum xidmət: ${type}`);
  return fn(params);
}
