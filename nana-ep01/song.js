// NANA Episode 1: soft e-piano theme, low strings, wind, clock ticks, footsteps, bus, the box, the yarn ball.
const path = require('path');
const { SR, Bus, reverb } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, S } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const keys = bus(), pad = bus(), amb = bus(), fx = bus(), verb = bus();

// piano theme
for (const n of sc.piano) {
  const x = I.epiano(n.midi, n.dur * 1.6, { index: 0.55, decay: 1.6 });
  keys.addMono(x, n.t, 0.42, 0.1); verb.addMono(x, n.t, 0.35);
  const lo = I.epiano(n.midi - 12, n.dur * 1.2, { index: 0.3, decay: 1.2 });
  keys.addMono(lo, n.t, 0.1, -0.1);
}
// low strings (thinned out in the montage, swelling on the shelves)
for (const c of sc.chords) {
  if (c.t0 >= DURATION) continue;
  const g = c.t0 >= S.shelves[0] && c.t0 < S.shelves[1] ? 0.1 : c.t0 >= S.montage[0] && c.t0 < S.montage[1] ? 0.03 : 0.06;
  for (const n of c.notes) {
    const s = I.strings(n - 12, Math.min(c.t1, DURATION) - c.t0 + 0.4, { attack: 0.9, release: 1.5, bright: 0.25, seed: n });
    pad.addStereo(s.L, s.R, c.t0, g);
  }
}
// montage music box
for (const n of sc.montageNotes) { const x = I.musicBox(n.midi, { decay: 0.8 }); keys.addMono(x, n.t, 0.16, 0.2); verb.addMono(x, n.t, 0.15); }

// wind: always, stronger outside
amb.addMono(I.noiseSweep(DURATION, 500, 380, { q: 0.6, pink: true }), 0, 0.16);
for (const nm of ['village', 'walk', 'send', 'returned', 'thread']) {
  const [a, b] = S[nm];
  amb.addMono(I.noiseSweep(b - a + 0.6, 900, 600, { q: 0.8, pink: true }), Math.max(0, a - 0.3), 0.22);
}
// wall clock
for (const t of sc.ticks) fx.addMono(I.woodTick(1.15), t, 0.13, 0.45);
// footsteps in snow
for (const [i, t] of sc.steps.entries()) fx.addMono(I.noiseSweep(0.16, 1800, 600, { q: 0.7, pink: true }), t, 0.32, i % 2 ? 0.15 : -0.15);
// string pulled tight on the box
fx.addMono(I.paperFwip(1.3, 7), ev.tie - 0.05, 0.35);
// the bus: arrive, door, leave (twice)
for (const [arr, leave] of [[ev.busArrive, ev.busLeave], [ev.returnBus, ev.returnBox + BEAT * 2]]) {
  fx.addMono(I.noiseSweep(1.6, 220, 90, { q: 1.4 }), arr - 1.6, 0.35);
  fx.addMono(I.thud(70, 0.1), arr, 0.4);
  fx.addMono(I.noiseSweep(2.2, 90, 240, { q: 1.4 }), leave, 0.3);
}
fx.addMono(I.paperFwip(0.8, 3), ev.handOver, 0.3);
fx.addMono(I.paperFwip(0.7, 5), ev.returnBox, 0.35);
// the reveal: box on the shelf
fx.addMono(I.thud(90, 0.14), ev.shelfPut, 0.8);
fx.addMono(I.woodTick(0.6), ev.shelfPut, 0.4);
const low = I.epiano(m('A2'), 4, { index: 0.5, decay: 3 });
keys.addMono(low, ev.shelfPut, 0.4); verb.addMono(low, ev.shelfPut, 0.4);
// the yarn ball
fx.addMono(I.thud(110, 0.1), ev.drop, 0.6);
const bell = I.musicBox(m('A5'), { decay: 2.5 });
keys.addMono(bell, ev.drop, 0.22); verb.addMono(bell, ev.drop, 0.3);
fx.addMono(I.scribble(ev.rollEnd - ev.drop - 0.3, 31), ev.drop + 0.15, 0.1, 0.3);
// the red circle on the calendar
fx.addMono(I.scribble(0.9, 12), ev.calendarRing, 0.25);
const hope = I.musicBox(m('E6'), { decay: 3 });
keys.addMono(hope, ev.calendarRing + 0.9, 0.2); verb.addMono(hope, ev.calendarRing + 0.9, 0.3);

const stems = { keys, pad, amb, fx, verb: reverb(verb, { room: 0.9, damp: 0.4 }) };
const GAIN = { keys: 1.0, pad: 2.2, amb: 0.5, fx: 0.9, verb: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 30);
MIX.fadeOut(mix, DURATION - 2, DURATION);
const M = MIX.master(mix, 0.7, undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : -15 });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS` : ''})`);
