// MEH-İnşaat MMC — fəaliyyət sahələri (9:16, ~38s, 120 BPM).
// THE SCORE: the single source of truth for music AND picture.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;

  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const WIDE = W / H > 1.2;
  const STYLE = 'flat';
  const clock = makeClock({ bpm: 120, offset: 0.5 }); // 1 beat = 0.5s, 1 bar = 2s
  const { T, BEAT } = clock;

  // ---------- the 7 services: 2 bars each, starting at bar 2 ----------
  const SERVICES = [
    { key: 'tikinti', name: 'TİKİNTİ', items: ['Layihə', 'Təməl və karkas', 'Açar təhvil'] },
    { key: 'temir', name: 'TƏMİR', items: ['Suvaq və rəng', 'Döşəmə işləri', 'Tam təmir'] },
    { key: 'havalandirma', name: 'HAVALANDIRMA', items: ['Sex və anbarlar', 'Ofis və restoranlar', 'Kanal sistemləri'] },
    { key: 'kondisioner', name: 'KONDİSİONER', items: ['Quraşdırma', 'Texniki baxış', 'Təmir'] },
    { key: 'elektrik', name: 'ELEKTRİK İŞLƏRİ', items: ['Elektrik xətləri', 'Paylayıcı şitlər', 'İşıqlandırma'] },
    { key: 'taxta', name: 'TAXTA İŞLƏRİ', items: ['Qapılar', 'Mebel', 'Dekor'] },
    { key: 'isiq', name: 'İŞIQ DİRƏKLƏRİ', items: ['Küçə işıqlandırması', 'Dirək quraşdırılması', 'Həyət və park'] },
  ].map((s, i) => {
    const bar = 3 + i * 2;
    return { ...s, i, bar, t: T(bar), end: T(bar + 2), itemT: [T(bar + 1, 1), T(bar + 1, 2), T(bar + 1, 3)] };
  });

  const ev = {
    lineStart: T(0, 0), // gold blueprint line starts drawing the building
    logo: T(1), // logo stamps
    claim: T(1, 2), // "1 şirkət — 7 xidmət"
    outro: T(17), // final logo
    phone: T(19), // phone number
    end: T(21, 2),
  };
  const DURATION = T(22) + 0.5; // 45s

  const S = {
    intro: [0, T(3)],
    services: [T(3), T(17)],
    outro: [T(17), DURATION],
  };

  // ---------- harmony: one chord per bar, F C Dm Bb ----------
  const prog = ['F', 'C', 'Dm', 'Bb'];
  const rows = [];
  for (let b = 0; b < 17; b++) rows.push([b, 0, 4, prog[(b + 3) % 4]]);
  rows.push([17, 0, 4, 'Fmaj9'], [18, 0, 4, 'Bb'], [19, 0, 4, 'Fmaj9'], [20, 0, 4, 'Bb'], [21, 0, 4, 'Fmaj9']);
  const { chords, chordAt } = makeChords(clock, {
    F: { notes: ['A3', 'C4', 'F4'], bass: 'F2' },
    C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' },
    Dm: { notes: ['A3', 'D4', 'F4'], bass: 'D2' },
    Bb: { notes: ['Bb3', 'D4', 'F4'], bass: 'Bb1' },
    Fmaj9: { notes: ['A3', 'C4', 'E4', 'G4'], bass: 'F1' },
  }, rows);

  // every bullet line is a marimba note, climbing the chord of its bar
  const ARP = { C: ['G5', 'C6', 'E6'], Bb: ['F5', 'Bb5', 'D6'] };
  const itemNotes = SERVICES.flatMap((s) => s.itemT.map((t, k) => ({ t, midi: m((ARP[prog[(s.bar + 4) % 4]] || ARP.C)[k]), svc: s.i, k })));

  const markers = { logo: { t: ev.logo, sync: 'av' }, outro: { t: ev.outro, sync: 'av' }, phone: ev.phone };
  SERVICES.forEach((s) => { markers[s.key] = { t: s.t, sync: 'av' }; });

  const PHONE = '+994 70 711 22 54';

  // ---------- voiceover script = on-screen subtitles (the user records it in ElevenLabs) ----------
  // text: what is shown; say: how the narrator reads it (numbers spelled out)
  // the recorded voiceover (assets/vo/animasiya.mp3): each line cut at its pauses [src0, src1] and placed at `t`
  const VO_FILE = 'assets/vo/animasiya.mp3';
  const LINES = [
    ['Hər böyük iş bir xətlə başlayır.', 0.0, 2.2, 0.25],
    ['MEH-İnşaat: bir şirkət, yeddi xidmət.', 2.52, 5.58, ev.logo + 0.05],
    ['Tikinti: layihədən açar təhvilə qədər.', 5.845, 8.67],
    ['Təmir: suvaqdan döşəməyə, hər detal.', 8.99, 11.77],
    ['Havalandırma: sex, anbar və ofislər üçün.', 12.1, 15.24],
    ['Kondisioner: quraşdırma və texniki baxış.', 15.54, 18.34],
    ['Elektrik işləri: xətlərdən işıqlandırmaya.', 18.62, 21.33],
    ['Taxta işləri: qapı, mebel və dekor.', 21.62, 24.37],
    ['İşıq dirəkləri: küçə, həyət və parklar.', 24.625, 27.5],
    ['MEH-İnşaat MMC. Bütün işlər bir ünvanda.', 27.82, 31.51, ev.outro + 0.1],
    ['Əlaqə: +994 70 711 22 54', 31.77, 36.68, ev.phone + 0.05, true],
  ];
  const VO = LINES.map(([text, src0, src1, at, hide], k) => {
    const t = at !== undefined ? at : SERVICES[k - 2].t + 0.15;
    return { text, src0, src1, t, end: t + (src1 - src0) + 0.25, hide: !!hide };
  });
  const poster = { title: 'MEH-İnşaat', sub: '7 xidmət sahəsi' };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, chords, chordAt, prog, ev, markers, SERVICES, itemNotes, PHONE, VO, VO_FILE, subtitles: VO.filter((v) => !v.hide), poster };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
