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
    const bar = 2 + i * 2;
    return { ...s, i, bar, t: T(bar), end: T(bar + 2), itemT: [T(bar + 1, 1), T(bar + 1, 2), T(bar + 1, 3)] };
  });

  const ev = {
    lineStart: T(0, 0), // gold blueprint line starts drawing the building
    logo: T(1), // logo stamps
    claim: T(1, 2), // "1 şirkət — 7 xidmət"
    outro: T(16), // final logo
    phone: T(17), // phone number
    end: T(18, 2),
  };
  const DURATION = T(19); // 38.5s

  const S = {
    intro: [0, T(2)],
    services: [T(2), T(16)],
    outro: [T(16), DURATION],
  };

  // ---------- harmony: one chord per bar, F C Dm Bb ----------
  const prog = ['F', 'C', 'Dm', 'Bb'];
  const rows = [];
  for (let b = 0; b < 16; b++) rows.push([b, 0, 4, prog[b % 4]]);
  rows.push([16, 0, 4, 'Fmaj9'], [17, 0, 4, 'Bb'], [18, 0, 4, 'Fmaj9']);
  const { chords, chordAt } = makeChords(clock, {
    F: { notes: ['A3', 'C4', 'F4'], bass: 'F2' },
    C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' },
    Dm: { notes: ['A3', 'D4', 'F4'], bass: 'D2' },
    Bb: { notes: ['Bb3', 'D4', 'F4'], bass: 'Bb1' },
    Fmaj9: { notes: ['A3', 'C4', 'E4', 'G4'], bass: 'F1' },
  }, rows);

  // every bullet line is a marimba note, climbing the chord of its bar
  const ARP = { C: ['G5', 'C6', 'E6'], Bb: ['F5', 'Bb5', 'D6'] };
  const itemNotes = SERVICES.flatMap((s) => s.itemT.map((t, k) => ({ t, midi: m(ARP[prog[(s.bar + 1) % 4]][k]), svc: s.i, k })));

  const markers = { logo: { t: ev.logo, sync: 'av' }, outro: { t: ev.outro, sync: 'av' }, phone: ev.phone };
  SERVICES.forEach((s) => { markers[s.key] = { t: s.t, sync: 'av' }; });

  const PHONE = '+994 70 711 22 54';

  // ---------- voiceover script = on-screen subtitles (the user records it in ElevenLabs) ----------
  // text: what is shown; say: how the narrator reads it (numbers spelled out)
  const VO = [
    { t: T(0, 0.2), end: T(0, 3.8), text: 'Hər böyük iş bir xətlə başlayır.' },
    { t: T(1, 0.3), end: T(1, 3.9), text: 'MEH-İnşaat: bir şirkət, yeddi xidmət.' },
    ...SERVICES.map((s, k) => ({ t: s.t + 0.25, end: s.end - 0.2, text: [
      'Tikinti: layihədən açar təhvilə qədər.',
      'Təmir: suvaqdan döşəməyə, hər detal.',
      'Havalandırma: sex, anbar və ofislər üçün.',
      'Kondisioner: quraşdırma və texniki baxış.',
      'Elektrik işləri: xətlərdən işıqlandırmaya.',
      'Taxta işləri: qapı, mebel və dekor.',
      'İşıq dirəkləri: küçə, həyət və parklar.',
    ][k] })),
    { t: T(16, 0.3), end: T(16, 3.9), text: 'MEH-İnşaat MMC. Bütün işlər bir ünvanda.' },
    { t: T(17, 0.3), end: T(18, 3), text: 'Əlaqə: +994 70 711 22 54', hide: true, say: 'Əlaqə nömrəmiz: sıfır yetmiş, yeddi yüz on bir, iyirmi iki, əlli dörd.' },
  ];
  const poster = { title: 'MEH-İnşaat', sub: '7 xidmət sahəsi' };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, chords, chordAt, prog, ev, markers, SERVICES, itemNotes, PHONE, VO, subtitles: VO, poster };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
