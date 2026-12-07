// THE SONG — every sound comes from score.js events -> out/music.wav
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock, SERVICES } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), brass = bus(), fx = bus();
const verb = bus(), dly = bus();

// ---------- drums: groove under the 7 services (bars 2-15) ----------
const K = I.kick(), CL = I.clap(), HC = [I.hat(false, 11), I.hat(false, 12)], HO = I.hat(true, 14), SH = [I.shaker(1, 15), I.shaker(0, 16)];
const kicks = [];
clock.eachStep(2, 16, 16, (t, b, s) => {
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
clock.eachStep(2, 16, 8, (t, b, s) => {
  const c = sc.chordAt(t); if (!c) return;
  const R = c.bass + 12;
  if (s === 0 || s === 3 || s === 4 || s === 6) bass.addMono(I.bass(s === 6 ? R + 12 : R, BEAT / 2 * (s === 0 ? 1.4 : 0.8), { sub: 0.8 }), t, 0.55);
});
bass.addMono(I.bass(m('F2'), 4, { bright: 0.3, sub: 1 }), ev.outro, 0.55);

// ---------- pads ----------
for (const c of sc.chords) {
  const opts = c.t0 >= T(2) && c.t0 < ev.outro ? { cutoff: 2200, attack: 0.08, release: 0.6 } : { cutoff: 1100, attack: 0.6, release: 1.5 };
  for (const n of c.notes) { const { L, R } = I.padNote(n, c.t1 - c.t0, opts); pad.addStereo(L, R, c.t0, 0.09); }
}

// ---------- offbeat plucks in the services ----------
clock.eachStep(2, 16, 8, (t, b, s) => {
  if (s % 2 !== 1) return;
  const c = sc.chordAt(t); if (!c) return;
  for (const n of c.notes) keys.addMono(I.pluck(n + 12, { decay: 0.12, cutoff: 2600 }), t, 0.07, 0.25);
});

// ---------- title hits: brass stab on each service downbeat ----------
for (const s of SERVICES) {
  const c = sc.chordAt(s.t);
  for (const n of c.notes) { const a = I.brassNote(n + 12, BEAT * 0.9, { stab: 1, seed: s.i }); brass.addStereo(a.L, a.R, s.t, 0.22); verb.addStereo(a.L, a.R, s.t, 0.08); }
  fx.addMono(I.thud(70, 0.1), s.t, 0.5);
  // whoosh into the cut, ending an 8th early so the hit stays sharp
  fx.addMono(I.noiseSweep(0.6, 500, 5000, { q: 0.8, pink: true, shape: (x) => x * x }), s.t - 0.85, 0.22);
  // the icon drawing itself
  fx.addMono(I.scribble(0.9), s.t + 0.15, 0.07);
}

// ---------- bullets: each line is a marimba note ----------
for (const n of sc.itemNotes) { const x = I.marimba(n.midi, { thock: 0.2 }); keys.addMono(x, n.t, 0.42, -0.2 + n.k * 0.2); verb.addMono(x, n.t, 0.15); dly.addMono(x, n.t, 0.06); }

// ---------- intro: blueprint line + logo ----------
fx.addMono(I.scribble(1.8), ev.lineStart + 0.1, 0.12);
fx.addMono(I.noiseSweep(1.4, 200, 7000, { q: 0.9, pink: true, shape: (x) => x * x }), ev.logo - 1.55, 0.35);
fx.addMono(I.subBoom(2.0), ev.logo, 0.6);
for (const n of ['F5', 'A5', 'C6', 'F6']) { const b = I.musicBox(m(n)); keys.addMono(b, ev.logo + 0.02, 0.12); verb.addMono(b, ev.logo, 0.2); }
for (const n of ['C5', 'F5', 'A5']) { const b = I.marimba(m(n)); keys.addMono(b, ev.claim + ['C5', 'F5', 'A5'].indexOf(n) * BEAT / 2, 0.3); verb.addMono(b, ev.claim, 0.12); }

// ---------- outro ----------
fx.addMono(I.noiseSweep(1.4, 200, 8000, { q: 0.9, pink: true, shape: (x) => x * x }), ev.outro - 1.55, 0.35);
fx.addMono(I.subBoom(2.4), ev.outro, 0.75);
for (const n of ['F4', 'A4', 'C5', 'E5']) { const a = I.brassNote(m(n), 2.4, { seed: 7 }); brass.addStereo(a.L, a.R, ev.outro, 0.2); verb.addStereo(a.L, a.R, ev.outro, 0.12); }
['C6', 'A5', 'F5', 'C6'].forEach((n, k) => { const b = I.musicBox(m(n)); keys.addMono(b, ev.phone + k * BEAT, 0.16); verb.addMono(b, ev.phone + k * BEAT, 0.2); dly.addMono(b, ev.phone + k * BEAT, 0.08); });

// ---------- mix ----------
MIX.sidechain([pad, bass], kicks, { depth: 0.5 });
const stems = { drums, bass, pad, keys, brass, fx, verb: reverb(verb, { room: 0.82, damp: 0.35 }), dly: pingpong(dly, BEAT * 0.75, 0.35, 3500) };
const GAIN = { drums: 0.42, bass: 0.7, pad: 2.4, keys: 0.95, brass: 1.6, fx: 0.8, verb: 1, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 22);
MIX.fadeOut(mix, DURATION - 2.2, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : -14 });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS` : ''})`);
