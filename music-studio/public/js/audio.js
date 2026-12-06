// Audio mühərriki: dekod, mix, mastering (EQ, kompressor, reverb, M/S, LUFS, limiter), WAV və MP3 kodlaşdırma.
export const SR = 44100; // CD standartı

let ctx;
const audioCtx = () => (ctx ||= new (window.AudioContext || window.webkitAudioContext)());

export async function decode(blob) {
  const buf = await blob.arrayBuffer();
  return await new Promise((res, rej) => audioCtx().decodeAudioData(buf, res, rej));
}

export const dbToGain = (db) => Math.pow(10, db / 20);

function impulse(off, seconds = 2.2, decay = 3) {
  const len = Math.floor(off.sampleRate * seconds), ir = off.createBuffer(2, len, off.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return ir;
}

/**
 * tracks: [{ buffer: AudioBuffer, gainDb: number, pan: -1..1 }]
 * s: { low, mid, high, comp, reverb, width, lufs, ceiling, fadeIn, fadeOut } (null s → təmiz resample)
 */
export async function renderMaster(tracks, s) {
  const dur = Math.max(...tracks.map((t) => t.buffer.duration));
  const len = Math.ceil(dur * SR);
  const off = new OfflineAudioContext(2, len, SR);
  const bus = off.createGain();
  for (const t of tracks) {
    const src = off.createBufferSource(); src.buffer = t.buffer;
    const g = off.createGain(); g.gain.value = dbToGain(t.gainDb || 0);
    const p = off.createStereoPanner(); p.pan.value = t.pan || 0;
    src.connect(g).connect(p).connect(bus); src.start();
  }
  if (!s) {
    bus.connect(off.destination);
    return off.startRendering();
  }
  const low = off.createBiquadFilter(); low.type = "lowshelf"; low.frequency.value = 120; low.gain.value = s.low;
  const mid = off.createBiquadFilter(); mid.type = "peaking"; mid.frequency.value = 1500; mid.Q.value = 0.8; mid.gain.value = s.mid;
  const high = off.createBiquadFilter(); high.type = "highshelf"; high.frequency.value = 8000; high.gain.value = s.high;
  const hp = off.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 28; // sub-bas gurultusunu kəs
  let node = bus.connect(hp).connect(low).connect(mid).connect(high);
  if (s.comp > 0) {
    const c = off.createDynamicsCompressor();
    c.threshold.value = -8 - s.comp * 22; c.ratio.value = 1.5 + s.comp * 4.5;
    c.knee.value = 8; c.attack.value = 0.012; c.release.value = 0.18;
    node = node.connect(c);
  }
  const out = off.createGain();
  node.connect(out);
  if (s.reverb > 0) {
    const conv = off.createConvolver(); conv.buffer = impulse(off);
    const wet = off.createGain(); wet.gain.value = s.reverb * 0.6;
    node.connect(conv).connect(wet).connect(out);
  }
  out.connect(off.destination);
  const r = await off.startRendering();
  const L = r.getChannelData(0), R = r.getChannelData(1);
  stereoWidth(L, R, s.width);
  fades(L, R, s.fadeIn, s.fadeOut);
  const lufs = loudness(L, R, SR);
  if (Number.isFinite(lufs)) {
    const g = dbToGain(s.lufs - lufs);
    for (let i = 0; i < L.length; i++) { L[i] *= g; R[i] *= g; }
  }
  limiter(L, R, dbToGain(s.ceiling), SR);
  return r;
}

function stereoWidth(L, R, w) {
  if (w === 1) return;
  for (let i = 0; i < L.length; i++) {
    const m = (L[i] + R[i]) * 0.5, sd = (L[i] - R[i]) * 0.5 * w;
    L[i] = m + sd; R[i] = m - sd;
  }
}

function fades(L, R, fin, fout) {
  const n = L.length, a = Math.min(n, Math.floor((fin || 0) * SR)), b = Math.min(n, Math.floor((fout || 0) * SR));
  for (let i = 0; i < a; i++) { const g = i / a; L[i] *= g; R[i] *= g; }
  for (let i = 0; i < b; i++) { const g = i / b, k = n - 1 - i; L[k] *= g; R[k] *= g; }
}

// ITU-R BS.1770-4 inteqrasiya olunmuş loudness (LUFS)
function biquad(x, b0, b1, b2, a0, a1, a2) {
  b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
  const y = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}
function kWeight(x, fs) {
  let G = 3.99984385397, Q = 0.7071752369554193, fc = 1681.9744509555319;
  let A = Math.pow(10, G / 40), w = 2 * Math.PI * fc / fs, al = Math.sin(w) / (2 * Q), c = Math.cos(w), sA = Math.sqrt(A);
  const y = biquad(x, A * ((A + 1) + (A - 1) * c + 2 * sA * al), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - 2 * sA * al),
    (A + 1) - (A - 1) * c + 2 * sA * al, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - 2 * sA * al);
  Q = 0.5003270373253953; fc = 38.13547087613982; w = 2 * Math.PI * fc / fs; al = Math.sin(w) / (2 * Q); c = Math.cos(w);
  return biquad(y, (1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + al, -2 * c, 1 - al);
}
export function loudness(L, R, fs) {
  const kl = kWeight(L, fs), kr = kWeight(R, fs);
  const block = Math.floor(0.4 * fs), hop = Math.floor(0.1 * fs), zs = [];
  for (let s = 0; s + block <= kl.length; s += hop) {
    let sum = 0;
    for (let i = s; i < s + block; i++) sum += kl[i] * kl[i] + kr[i] * kr[i];
    zs.push(sum / block);
  }
  const lk = (z) => -0.691 + 10 * Math.log10(z);
  const abs = zs.filter((z) => lk(z) > -70);
  if (!abs.length) return -Infinity;
  const rel = lk(abs.reduce((a, b) => a + b, 0) / abs.length) - 10;
  const gated = abs.filter((z) => lk(z) > rel);
  return lk(gated.reduce((a, b) => a + b, 0) / gated.length);
}

// Lookahead peak limiter (stereo-linked). Tavanı heç vaxt keçmir.
export function limiter(L, R, ceil, fs) {
  const n = L.length, look = Math.max(1, Math.floor(0.0015 * fs)), rel = 1 - Math.exp(-1 / (0.08 * fs));
  const req = new Float32Array(n);
  for (let i = 0; i < n; i++) { const p = Math.max(Math.abs(L[i]), Math.abs(R[i])); req[i] = p > ceil ? ceil / p : 1; }
  // sürüşən minimum [i, i+look]
  const gmin = new Float32Array(n), dq = new Int32Array(n + look + 1); let h = 0, t = 0;
  for (let j = 0; j < n + look; j++) {
    if (j < n) { while (t > h && req[dq[t - 1]] >= req[j]) t--; dq[t++] = j; }
    const i = j - look;
    if (i >= 0) { while (dq[h] < i) h++; gmin[i] = req[dq[h]]; }
  }
  let env = 1; const sm = new Float32Array(n);
  for (let i = 0; i < n; i++) { env = Math.min(gmin[i], env + (1 - env) * rel); sm[i] = env; }
  // hamarlaşdırma (orta ≤ tələb olunan gain)
  let acc = 0; const win = look + 1;
  for (let i = 0; i < n; i++) {
    acc += sm[i]; if (i >= win) acc -= sm[i - win];
    const g = acc / Math.min(i + 1, win);
    L[i] *= g; R[i] *= g;
  }
}

// --- Kodlaşdırıcılar ---
function toInt16(f, dither = true) {
  const o = new Int16Array(f.length);
  for (let i = 0; i < f.length; i++) {
    let v = f[i] * 32767 + (dither ? Math.random() - Math.random() : 0); // TPDF dither
    o[i] = v > 32767 ? 32767 : v < -32768 ? -32768 : Math.round(v);
  }
  return o;
}

// CD üçün: 16-bit, 44.1 kHz, stereo. padToSector: uzunluğu 588 nümunəyə (1 CD sektoru) tamamlayır
export function encodeWav(buffer, { padToSector = false } = {}) {
  const L = buffer.getChannelData(0), R = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : L;
  let frames = L.length;
  if (padToSector) frames = Math.ceil(frames / 588) * 588;
  const li = toInt16(L), ri = toInt16(R);
  const ab = new ArrayBuffer(44 + frames * 4), v = new DataView(ab);
  const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); v.setUint32(4, 36 + frames * 4, true); w(8, "WAVE"); w(12, "fmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
  v.setUint32(24, buffer.sampleRate, true); v.setUint32(28, buffer.sampleRate * 4, true);
  v.setUint16(32, 4, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, frames * 4, true);
  const out = new Int16Array(ab, 44, frames * 2);
  for (let i = 0; i < L.length; i++) { out[i * 2] = li[i]; out[i * 2 + 1] = ri[i]; }
  return new Blob([ab], { type: "audio/wav" });
}

// ID3v2.3 teqi (ad, ifaçı, albom, trek nömrəsi) — UTF-16 ilə Azərbaycan hərfləri düzgün görünür
function id3({ title, artist, album, track }) {
  const frames = [];
  const text = (id, s) => {
    if (!s) return;
    const body = new Uint8Array(1 + 2 + s.length * 2); body[0] = 1; body[1] = 0xff; body[2] = 0xfe;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); body[3 + i * 2] = c & 255; body[4 + i * 2] = c >> 8; }
    const h = new Uint8Array(10); [...id].forEach((ch, i) => (h[i] = ch.charCodeAt(0)));
    new DataView(h.buffer).setUint32(4, body.length);
    frames.push(h, body);
  };
  text("TIT2", title); text("TPE1", artist); text("TALB", album); text("TRCK", track ? String(track) : "");
  text("TSSE", "Mizrab — AI Music Studio");
  const size = frames.reduce((a, f) => a + f.length, 0);
  const hdr = new Uint8Array([0x49, 0x44, 0x33, 3, 0, 0, (size >> 21) & 127, (size >> 14) & 127, (size >> 7) & 127, size & 127]);
  return [hdr, ...frames];
}

export function encodeMp3(buffer, kbps = 320, tags = {}, onProgress) {
  return new Promise((resolve, reject) => {
    const wk = new Worker(new URL("./mp3-worker.js", import.meta.url));
    const L = buffer.getChannelData(0).slice(), R = (buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : buffer.getChannelData(0)).slice();
    wk.onmessage = (e) => {
      if (e.data.progress !== undefined) return onProgress?.(e.data.progress);
      wk.terminate();
      if (e.data.error) return reject(new Error(e.data.error));
      resolve(new Blob([...id3(tags), ...e.data.chunks], { type: "audio/mpeg" }));
    };
    wk.onerror = (e) => { wk.terminate(); reject(new Error(e.message || "MP3 kodlaşdırma xətası")); };
    wk.postMessage({ L, R, sampleRate: buffer.sampleRate, kbps }, [L.buffer, R.buffer]);
  });
}

export const fmtTime = (s) => {
  s = Math.max(0, Math.round(s || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
