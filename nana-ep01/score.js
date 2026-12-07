// NANA, Episode 1: The Red Scarf. The score: single source of truth for music AND picture.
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
    ['village', 0, T(2)],
    ['knit', T(2), T(4)],
    ['photos', T(4), T(5, 2)],
    ['boxing', T(5, 2), T(7)],
    ['walk', T(7), T(9)],
    ['send', T(9), T(11)],
    ['table', T(11), T(13)],
    ['montage', T(13), T(15)],
    ['returned', T(15), T(17)],
    ['shelves', T(17), T(19)],
    ['night', T(19), T(22)],
    ['thread', T(22), T(25)],
    ['calendar', T(25), DURATION + 1],
  ].map(([name, t0, t1]) => ({ name, t0, t1 }));
  const S = Object.fromEntries(SHOTS.map((s) => [s.name, [s.t0, Math.min(s.t1, DURATION)]]));
  const shotAt = (t) => SHOTS.find((s) => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];

  // ---------- harmony: Am F Dm E, looped ----------
  const loop = ['Am', 'F', 'Dm', 'E'];
  const rows = [];
  for (let b = 0; b < 29; b++) rows.push([b, 0, 4, b >= 27 ? 'Am' : loop[b % 4]]);
  const { chords, chordAt } = makeChords(clock, {
    Am: { notes: ['A3', 'C4', 'E4'], bass: 'A2' },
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
  // piano carries the theme; silent while the box comes back and on the shelves
  const piano = [...phrase(0), ...phrase(4), ...phrase(8), ...phrase(20), ...phrase(24)].filter((n) => n.t < T(27));
  piano.push({ t: T(27), dur: 3, midi: m('A4') });
  // music box speeds the days up in the montage
  const montageNotes = [];
  clock.eachStep(13, 15, 8, (t, b, s) => {
    const seq = ['E6', 'C6', 'B5', 'A5', 'C6', 'D6', 'C6', 'A5'];
    montageNotes.push({ t, midi: m(seq[s]) });
  });

  const ev = {
    cut: T(2),
    lookUp: T(4, 2),
    tie: T(6, 2),
    busArrive: T(9, 2),
    handOver: T(10),
    busLeave: T(10, 2),
    returnBus: T(15, 2),
    returnBox: T(16),
    shelfPut: T(17, 2),
    tremble: T(20),
    drop: T(20, 2),
    rollEnd: T(21, 3),
    calendarRing: T(26),
    end: T(27),
  };
  const INSIDE = ['knit', 'photos', 'boxing', 'table', 'night', 'calendar'];
  const ticks = [];
  clock.eachStep(0, 28, 4, (t) => { if (t < DURATION - 1 && INSIDE.includes(shotAt(t).name)) ticks.push(t); });
  const steps = [];
  clock.eachStep(7, 9, 4, (t) => steps.push(t));
  const montageCuts = [];
  clock.eachStep(13, 15, 4, (t, b, s) => montageCuts.push({ t, k: (b - 13) * 4 + s }));

  const markers = {
    cut: ev.cut,
    tie: ev.tie,
    handOver: ev.handOver,
    returnBox: ev.returnBox,
    shelfPut: { t: ev.shelfPut, sync: 'av' },
    drop: ev.drop,
    calendar: ev.calendarRing,
  };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, S, SHOTS, shotAt, m, chords, chordAt, piano, montageNotes, montageCuts, ev, ticks, steps, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
