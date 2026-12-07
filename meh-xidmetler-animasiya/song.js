// THE SONG — every sound comes from score.js events -> out/music.wav
const path = require('path');
const { SR, Bus, reverb, pingpong, rng, Pink, SVF, Saw } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock, SERVICES } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), brass = bus(), fx = bus();
const verb = bus(), dly = bus(), asmr = bus(), room = bus();

// ---------- drums: groove under the 7 services (bars 2-15) ----------
const K = I.kick(), CL = I.clap(), HC = [I.hat(false, 11), I.hat(false, 12)], HO = I.hat(true, 14), SH = [I.shaker(1, 15), I.shaker(0, 16)];
const kicks = [];
clock.eachStep(3, 17, 16, (t, b, s) => {
  if (s % 8 === 0) { drums.addMono(K, t, 0.9); kicks.push(t); }
  if (s % 8 === 4) { drums.addMono(CL, t, 0.5); verb.addMono(CL, t, 0.25); }
  if (s % 2 === 0) drums.addMono(s % 4 === 2 ? HC[0] : SH[(s / 2) % 2], t, s % 4 === 2 ? 0.2 : 0.12, s % 4 === 2 ? -0.3 : 0.3);
  if (s % 8 === 6 && b % 2 === 1) drums.addMono(HO, t, 0.1, 0.3);
});
// a crash only on the big hits: logo in, logo out
const CR = I.crash(18);
drums.addMono(CR, ev.logo, 0.3, -0.2);
drums.addMono(CR, ev.outro, 0.4, 0.2);
drums.addMono(K, ev.outro, 1);

// ---------- bass ----------
clock.eachStep(3, 17, 8, (t, b, s) => {
  const c = sc.chordAt(t); if (!c) return;
  const R = c.bass + 12;
  if (s === 0 || s === 3 || s === 4 || s === 6) bass.addMono(I.bass(s === 6 ? R + 12 : R, BEAT / 2 * (s === 0 ? 1.4 : 0.8), { sub: 0.8 }), t, 0.55);
});
bass.addMono(I.bass(m('F2'), 4, { bright: 0.3, sub: 1 }), ev.outro, 0.55);

// ---------- pads ----------
for (const c of sc.chords) {
  const opts = c.t0 >= T(3) && c.t0 < ev.outro ? { cutoff: 2200, attack: 0.08, release: 0.6 } : { cutoff: 1100, attack: 0.6, release: 1.5 };
  for (const n of c.notes) { const { L, R } = I.padNote(n, c.t1 - c.t0, opts); pad.addStereo(L, R, c.t0, 0.09); }
}

// ---------- warm electric-piano chords on beats 1 and 3 (no plinky plucks) ----------
clock.eachStep(3, 17, 8, (t, b, s) => {
  if (s % 4 !== 0) return;
  const c = sc.chordAt(t); if (!c) return;
  for (const n of c.notes) { const e = I.epiano(n, BEAT * 1.8, { index: 0.6, decay: 1.2 }); keys.addMono(e, t, 0.1); verb.addMono(e, t, 0.05); }
});
// soft strings under the whole service section
for (const c of sc.chords) {
  if (c.t0 < T(3) || c.t0 >= ev.outro) continue;
  for (const n of c.notes) { const st = I.strings(n, c.t1 - c.t0, { attack: 0.5, release: 0.8, bright: 0.3, seed: c.bar }); brass.addStereo(st.L, st.R, c.t0, 0.16); }
}

// ---------- title hits: brass stab on each service downbeat ----------
for (const s of SERVICES) {
  const c = sc.chordAt(s.t);
  fx.addMono(I.thud(70, 0.1), s.t, 0.6);
  fx.addMono(I.tom(90, 0.25), s.t, 0.25);
  // whoosh into the cut, ending an 8th early so the hit stays sharp
  fx.addMono(I.noiseSweep(0.6, 500, 5000, { q: 0.8, pink: true, shape: (x) => x * x }), s.t - 0.85, 0.22);
  // the icon drawing itself
  fx.addMono(I.scribble(0.9), s.t + 0.15, 0.07);
}

// ---------- bullets: each line is a marimba note ----------
for (const n of sc.itemNotes) fx.addMono(I.paperFwip(0.8 + n.k * 0.1, 30 + n.svc * 3 + n.k), n.t - 0.02, 0.18, -0.2 + n.k * 0.2);

// ---------- intro: blueprint line + logo ----------
fx.addMono(I.scribble(1.8), ev.lineStart + 0.1, 0.12);
fx.addMono(I.noiseSweep(1.4, 200, 7000, { q: 0.9, pink: true, shape: (x) => x * x }), ev.logo - 1.55, 0.35);
fx.addMono(I.subBoom(2.0), ev.logo, 0.6);
for (const n of ['F3', 'C4', 'F4', 'A4']) { const st = I.strings(m(n), 3.5, { attack: 0.08, release: 1.2, bright: 0.4, seed: 3 }); brass.addStereo(st.L, st.R, ev.logo, 0.12); verb.addStereo(st.L, st.R, ev.logo, 0.08); }

// ---------- outro ----------
fx.addMono(I.noiseSweep(1.4, 200, 8000, { q: 0.9, pink: true, shape: (x) => x * x }), ev.outro - 1.55, 0.35);
fx.addMono(I.subBoom(2.4), ev.outro, 0.75);
for (const n of ['F4', 'A4', 'C5', 'E5']) { const a = I.brassNote(m(n), 2.4, { seed: 7 }); brass.addStereo(a.L, a.R, ev.outro, 0.2); verb.addStereo(a.L, a.R, ev.outro, 0.12); }
for (const n of ['Bb3', 'D4', 'F4', 'A4']) { const e = I.epiano(m(n), 3, { index: 0.5, decay: 2 }); keys.addMono(e, ev.phone, 0.14); verb.addMono(e, ev.phone, 0.1); }


// ---------- ASMR: each service has its own close-up work sound, while its icon draws ----------
const buf = (d) => new Float32Array(Math.round(d * SR));
function noiseBand(d, f, q, env, seed = 1, pink = true) {
  const o = buf(d), P = new Pink(seed), W = rng(seed), F = new SVF();
  for (let i = 0; i < o.length; i++) { const t = i / SR; const x = pink ? P.next() : W(); o[i] = F.bp(x, typeof f === 'function' ? f(t) : f, q) * env(t); }
  return o;
}
function tone(d, f, dec, amp = 1) { const o = buf(d); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * dec) * amp; } return o; }
function hum(d, f, cut, env) { const o = buf(d), S = new Saw(), F = new SVF(); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] = F.lp(S.next(f), cut, 0.8) * env(t); } return o; }
const click = (seed) => noiseBand(0.03, 4500, 2, (t) => Math.exp(-t * 300), seed, false);
const add = (b, t, g, pan = 0) => asmr.addMono(b, t, g, pan);
const ASMR = {
  tikinti: (t0) => { for (let k = 0; k < 4; k++) { const t = t0 + k * BEAT / 2; add(I.thud(150, 0.05), t, 0.5); add(click(k + 3), t, 0.4); } },
  temir: (t0) => { for (let k = 0; k < 2; k++) add(noiseBand(0.7, (t) => 700 + 500 * t, 1.2, (t) => Math.sin(Math.PI * t / 0.7) ** 2 * (0.7 + 0.3 * Math.sin(t * 90)), 20 + k), t0 + k * 0.75, 1.6, k ? 0.3 : -0.3); },
  havalandirma: (t0) => add(noiseBand(1.6, (t) => 500 + 900 * t / 1.6, 0.6, (t) => Math.sin(Math.PI * t / 1.6) ** 1.5, 31), t0, 1.3),
  kondisioner: (t0) => { add(click(42), t0, 0.6, 0.3); add(click(43), t0 + 0.14, 0.5, 0.3); add(noiseBand(1.3, 1100, 0.7, (t) => Math.min(1, t / 0.3) * Math.exp(-(t - 0.3) * (t > 0.3 ? 1.5 : 0)), 41), t0 + 0.3, 1.1); },
  elektrik: (t0) => { add(click(51), t0, 0.7, -0.2); add(click(52), t0 + 0.12, 0.6, 0.2); add(hum(1.3, 100, 900, (t) => Math.min(1, t / 0.1) * Math.exp(-t * 1.5) * 0.25), t0 + 0.2, 0.5);
    const R = U_rng(53); for (let k = 0; k < 9; k++) add(noiseBand(0.04, 3500, 1, (t) => Math.exp(-t * 120), 60 + k, false), t0 + 0.3 + R() * 0.9, 0.5 + R() * 0.4, R() - 0.5); },
  taxta: (t0) => { add(noiseBand(1.2, 2600, 1.5, (t) => Math.abs(Math.sin(2 * Math.PI * 3.3 * t)) * Math.min(1, (1.2 - t) * 4), 71), t0, 1.1, 0.15); add(I.woodTick(0.9), t0 + 1.25, 0.6); add(I.woodTick(1.1), t0 + 1.25 + BEAT / 2, 0.5); },
  isiq: (t0) => { add(click(81), t0, 0.7); add(hum(1.4, 120, 1500, (t) => (t < 0.25 ? (Math.sin(t * 80) > 0 ? 1 : 0.2) : 1) * Math.exp(-t * 0.8) * 0.2), t0 + 0.05, 0.6); },
};
function U_rng(seed) { const r = rng(seed); return () => (r() + 1) / 2; }
for (const s of SERVICES) ASMR[s.key](s.t + 0.2);
// soft tap under every bullet line
for (const n of sc.itemNotes) add(click(90 + n.k), n.t, 0.25, -0.2 + n.k * 0.2);
// pencil on paper while the intro skyline draws
add(noiseBand(1.8, 3200, 1.4, (t) => (0.5 + 0.5 * Math.abs(Math.sin(t * 17))) * Math.min(1, t * 6, (1.8 - t) * 6), 7), ev.lineStart + 0.1, 0.9);
room.addMono(new Float32Array(1), 0, 0);

// ---------- the recorded voiceover, line by line ----------
const Voice = require('./engine/audio/voice');
const voice = bus();
const raw = Voice.decode(path.join(__dirname, sc.VO_FILE));
for (const l of sc.VO) {
  const a = Math.round(l.src0 * SR), b = Math.min(raw.length, Math.round(l.src1 * SR));
  const seg = raw.slice(a, b), f = Math.round(0.01 * SR);
  for (let i = 0; i < f; i++) { seg[i] *= i / f; seg[seg.length - 1 - i] *= i / f; }
  voice.addMono(seg, l.t, 1);
}
// ---------- mix ----------
MIX.sidechain([pad, bass], kicks, { depth: 0.5 });
MIX.duck([drums, bass, pad, keys, brass, fx, asmr, verb, dly], voice, { depth: 0.55, attack: 0.05, release: 0.35 });
const stems = { voice, drums, bass, pad, keys, brass, fx, asmr, verb: reverb(verb, { room: 0.82, damp: 0.35 }), dly: pingpong(dly, BEAT * 0.75, 0.35, 3500) };
const GAIN = { voice: 3.2, drums: 0.22, bass: 0.5, pad: 1.6, keys: 0.75, brass: 1.2, fx: 0.6, asmr: 1.4, verb: 1, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 22);
MIX.fadeOut(mix, DURATION - 1.3, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : -14 });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS` : ''})`);
