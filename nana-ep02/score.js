// NANA, Episode 2: Table for Four. The score: single source of truth for music AND picture.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, placeBar, makeChords } = MU;

  const FPS = 30;
  const FORMAT = U.pickFormat('16:9');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const WIDE = W / H > 1.2;
  const clock = makeClock({ bpm: 72, offset: 0 }); // 1 beat = 0.833 s, 1 bar = 3.33 s
  const { T, BEAT } = clock;
  const DURATION = T(27) + 2.4; // ~92 s

  // ---------- shots (stage-time windows) ----------
  const SHOTS = [
    ['dawn', 0, T(2)],
    ['calendar', T(2), T(4)],
    ['bake', T(4), T(6)],
    ['candle', T(6), T(7)],
    ['setTable', T(7), T(9)],
    ['light', T(9), T(10)],
    ['wait', T(10), T(15)],
    ['door', T(15), T(17)],
    ['blow', T(17), T(20)],
    ['slices', T(20), T(22)],
    ['boxes', T(22), T(24)],
    ['phone', T(24), DURATION + 1],
  ].map(([name, t0, t1]) => ({ name, t0, t1 }));
  const S = Object.fromEntries(SHOTS.map((s) => [s.name, [s.t0, Math.min(s.t1, DURATION)]]));
  const shotAt = (t) => SHOTS.find((s) => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];

  // ---------- harmony: Am F Dm E, looped; A major for the birthday tune ----------
  const loop = ['Am', 'F', 'Dm', 'E'];
  const rows = [];
  for (let b = 0; b < 29; b++) {
    let c = loop[b % 4];
    if (b === 17 || b === 18) c = b === 17 ? 'A' : 'E';
    if (b >= 27) c = 'Am';
    rows.push([b, 0, 4, c]);
  }
  const { chords, chordAt } = makeChords(clock, {
    Am: { notes: ['A3', 'C4', 'E4'], bass: 'A2' },
    A: { notes: ['A3', 'C#4', 'E4'], bass: 'A2' },
    F: { notes: ['A3', 'C4', 'F4'], bass: 'F2' },
    Dm: { notes: ['A3', 'D4', 'F4'], bass: 'D2' },
    E: { notes: ['G#3', 'B3', 'E4'], bass: 'E2' },
  }, rows);

  // NANA's theme (one 4-bar phrase): [note, start8th, dur8ths]
  const THEME = [
    [['E5', 0, 4], ['C5', 4, 2], ['B4', 6, 2]],
    [['A4', 0, 6], ['C5', 6, 2]],
    [['D5', 0, 3], ['C5', 3, 1], ['A4', 4, 4]],
    [['B4', 0, 2], ['G#4', 2, 2], ['E4', 4, 4]],
  ];
  const phrase = (bar0, tr = 0) => THEME.flatMap((b, i) => placeBar(clock, b, bar0 + i, tr));
  // piano: morning hope, the table, then silent while she waits; back after the candle goes out
  const piano = [...phrase(0), ...phrase(4), ...phrase(8), ...phrase(20), ...phrase(24)].filter((n) => n.t < T(27));
  piano.push({ t: T(27), dur: 3, midi: m('A4') });
  // the birthday tune on a slow music box, alone, before she blows (public-domain melody)
  const bday = [['E5', 0, 1.5], ['E5', 1.5, 0.5], ['F#5', 2, 2], ['E5', 4, 2], ['A5', 6, 2], ['G#5', 8, 4]]
    .map(([n, b, d]) => ({ t: T(17) + b * BEAT, dur: d * BEAT, midi: m(n) }));
  // the waiting montage: a ticking music box that slows down
  const waitNotes = [];
  clock.eachStep(10, 15, 4, (t, b, s) => {
    const seq = ['E6', 'C6', 'B5', 'A5'];
    if ((b - 10) * 4 + s < 18 || s % 2 === 0) waitNotes.push({ t, midi: m(seq[s]) });
  });
  const waitCuts = [];
  clock.eachStep(10, 15, 2, (t, b, s) => waitCuts.push({ t, k: (b - 10) * 2 + s }));

  const ev = {
    cut: T(2),
    crossYest: T(2, 2),
    cakeOut: T(5, 2),
    candleIn: T(6, 2),
    plates: [T(7, 1), T(7, 2), T(7, 3), T(8, 0)],
    sit: T(8, 2),
    light: T(9, 2),
    knock: T(15, 2),
    hopeEnd: T(16, 2),
    wish: T(18, 2),
    blow: T(19, 0),
    knife: T(20, 1),
    slices: [T(20, 3), T(21, 1), T(21, 3)],
    ties: [T(22, 2), T(23, 0), T(23, 2)],
    crossToday: T(26, 0),
    end: T(27),
  };
  const INSIDE = ['bake', 'candle', 'setTable', 'light', 'wait', 'door', 'blow', 'slices', 'boxes', 'phone', 'calendar'];
  const ticks = [];
  clock.eachStep(2, 28, 4, (t) => {
    const sh = shotAt(t).name;
    if (t < DURATION - 1 && INSIDE.includes(sh) && !(t > ev.blow - 0.1 && t < ev.blow + 1.2)) ticks.push(t);
  });

  const markers = {
    cut: ev.cut,
    candleIn: ev.candleIn,
    light: { t: ev.light, sync: 'av' },
    knock: ev.knock,
    blow: ev.blow,
    crossToday: ev.crossToday,
  };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, S, SHOTS, shotAt, m, chords, chordAt, piano, bday, waitNotes, waitCuts, ev, ticks, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
