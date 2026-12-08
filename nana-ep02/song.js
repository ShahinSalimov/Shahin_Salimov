// NANA Episode 2: Table for Four. E-piano theme, low strings, a slow birthday music box, clock, wind, the match, the knock, the breath.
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
// low strings: thin while she waits, gone at the breath
for (const c of sc.chords) {
  if (c.t0 >= DURATION) continue;
  if (c.t0 >= ev.blow - 0.1 && c.t0 < ev.blow + BEAT * 2) continue;
  const g = c.t0 >= S.wait[0] && c.t0 < S.wait[1] ? 0.035 : c.t0 >= S.blow[0] && c.t0 < S.blow[1] ? 0.05 : 0.06;
  for (const n of c.notes) {
    const s = I.strings(n - 12, Math.min(c.t1, DURATION, c.t0 >= S.blow[0] && c.t0 < ev.blow ? ev.blow - 0.05 : 99) - c.t0 + 0.4, { attack: 0.9, release: 1.5, bright: 0.25, seed: n });
    pad.addStereo(s.L, s.R, c.t0, g);
  }
}
// the waiting montage music box
for (const n of sc.waitNotes) { const x = I.musicBox(n.midi, { decay: 0.8 }); keys.addMono(x, n.t, 0.14, 0.2); verb.addMono(x, n.t, 0.15); }
// the birthday tune, slow, alone
for (const n of sc.bday) { const x = I.musicBox(n.midi, { decay: 1.6 + n.dur }); keys.addMono(x, n.t, 0.26, 0); verb.addMono(x, n.t, 0.3); }

// wind outside, always; stronger at dawn and when the door blows open
amb.addMono(I.noiseSweep(DURATION, 500, 380, { q: 0.6, pink: true }), 0, 0.14);
amb.addMono(I.noiseSweep(S.dawn[1] + 0.6, 900, 600, { q: 0.8, pink: true }), 0, 0.22);
amb.addMono(I.noiseSweep(4.5, 1100, 500, { q: 0.7, pink: true }), ev.knock + 0.2, 0.42);
// wall clock
for (const t of sc.ticks) fx.addMono(I.woodTick(1.15), t, 0.12, 0.45);
// calendar: yesterday crossed out; at the end, today
fx.addMono(I.scribble(0.6, 12), ev.crossYest, 0.22);
fx.addMono(I.scribble(0.7, 14), ev.crossToday, 0.24);
// baking: the whisk on the bowl, the cake set down
for (let k = 0; k < 10; k++) fx.addMono(I.woodTick(2.4 + (k % 2) * 0.3), S.bake[0] + 0.4 + k * BEAT / 2, 0.06, -0.2);
fx.addMono(I.thud(120, 0.12), ev.cakeOut, 0.5);
// the red candle pressed in
fx.addMono(I.pop(900), ev.candleIn, 0.35); fx.addMono(I.woodTick(1.6), ev.candleIn, 0.25);
// four plates
ev.plates.forEach((t, i) => { fx.addMono(I.bell(1900 + i * 140, 0.22, 2.4, 2.76), t, 0.12, (i - 1.5) * 0.3); fx.addMono(I.woodTick(1.9), t, 0.12); });
fx.addMono(I.thud(80, 0.12), ev.sit, 0.25);
// the match: a short rasp, then the flame catches
fx.addMono(I.noiseSweep(0.22, 3200, 1500, { q: 1.5 }), ev.light - 0.06, 0.55);
fx.addMono(I.pop(1500), ev.light, 0.3);
fx.addMono(I.noiseSweep(0.9, 700, 300, { q: 0.8, pink: true }), ev.light, 0.18);
const warm = I.epiano(m('E4'), 3, { index: 0.4, decay: 2.5 });
keys.addMono(warm, ev.light, 0.18); verb.addMono(warm, ev.light, 0.25);
// the knock (it is the wind), the door swings, snow blows in
fx.addMono(I.thud(75, 0.16), ev.knock, 0.75); fx.addMono(I.thud(70, 0.14), ev.knock + 0.28, 0.55);
fx.addMono(I.woodTick(0.7), ev.knock + 0.9, 0.3);
// her breath: the candle goes out
fx.addMono(I.noiseSweep(0.7, 1400, 350, { q: 0.6, pink: true }), ev.blow - 0.08, 0.6);
fx.addMono(I.pop(700), ev.blow, 0.18);
// the knife, the slices
fx.addMono(I.paperFwip(1.6, 3), ev.knife, 0.3);
ev.slices.forEach((t, i) => { fx.addMono(I.bell(1700 + i * 120, 0.18, 2.4, 2.76), t, 0.1); fx.addMono(I.thud(140, 0.06), t, 0.2); });
// the three boxes tied
ev.ties.forEach((t, i) => fx.addMono(I.paperFwip(1.2 + i * 0.1, 7 + i), t - 0.05, 0.3));

const stems = { keys, pad, amb, fx, verb: reverb(verb, { room: 0.9, damp: 0.4 }) };
const GAIN = { keys: 1.0, pad: 2.2, amb: 0.5, fx: 0.9, verb: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 30);
MIX.fadeOut(mix, DURATION - 2, DURATION);
const M = MIX.master(mix, 0.7, undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : -15 });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS` : ''})`);
