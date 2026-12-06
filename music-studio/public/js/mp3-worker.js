// MP3 kodlaşdırma ayrıca thread-də işləyir ki, interfeys donmasın.
importScripts("../vendor/lame.min.js");

const toI16 = (f) => {
  const o = new Int16Array(f.length);
  for (let i = 0; i < f.length; i++) {
    const v = f[i] * 32767 + (Math.random() - Math.random());
    o[i] = v > 32767 ? 32767 : v < -32768 ? -32768 : Math.round(v);
  }
  return o;
};

self.onmessage = (e) => {
  try {
    const { L, R, sampleRate, kbps } = e.data;
    const enc = new lamejs.Mp3Encoder(2, sampleRate, kbps);
    const l = toI16(L), r = toI16(R), chunks = [], step = 1152 * 20;
    for (let i = 0; i < l.length; i += step) {
      const buf = enc.encodeBuffer(l.subarray(i, i + step), r.subarray(i, i + step));
      if (buf.length) chunks.push(new Uint8Array(buf));
      if ((i / step) % 25 === 0) self.postMessage({ progress: i / l.length });
    }
    const end = enc.flush();
    if (end.length) chunks.push(new Uint8Array(end));
    self.postMessage({ chunks });
  } catch (err) {
    self.postMessage({ error: String(err?.message || err) });
  }
};
