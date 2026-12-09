import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {G, S} from './theme';
import {A, Bg, Cursor, Keyboard, NEU, PRESSED, Title, tw, typedCount, useSpr} from './asmr1';
import timing from './timing.json';

/* ───── S3: toggles & slider (210f) ───── */
export const SceneS3: React.FC = () => {
  const f = useCurrentFrame();
  const t = timing.s3;
  const on = t.toggles.map((a) => tw(f, a, a + 6, 0, 1));
  const sl = tw(f, t.sliderStart, t.sliderEnd, 0, 1, (n) => n);
  const speed = (0.5 + 1.5 * sl).toFixed(1);
  const pop = useSpr(4);
  const filter = `saturate(${1 + 0.5 * on[0]}) contrast(${1 + 0.15 * on[0]}) hue-rotate(${on[1] * -12}deg)`;
  const rows = ['Realistic', 'Sinematik', 'Reklam üslubu'];
  const bar = on[1] * 70;
  return (
    <AbsoluteFill>
      <Bg />
      <Title kicker="Üslub, rəng, sürət" lines={['sizin əlinizdə']} />
      <div style={{position: 'absolute', left: 540 - 165, top: 450 + (1 - pop) * 80, width: 330, height: 590, borderRadius: 44, border: `8px solid #0A0B0F`, overflow: 'hidden', boxShadow: NEU, opacity: pop, background: '#000'}}>
        <div style={{position: 'absolute', inset: 0, filter, background: `linear-gradient(180deg, #FFB36B, #6A2C91 60%, #1A1038)`}}>
          <div style={{position: 'absolute', left: 120, top: 250, width: 90, height: 90, borderRadius: '50%', background: '#fff', boxShadow: '0 0 60px #fff9', transform: `translateY(${Math.sin(f / 14) * 8 - sl * 40}px)`}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 360, bottom: 0, background: 'linear-gradient(#1c1236, #07040f)'}} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: bar, background: '#000'}} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: bar, background: '#000'}} />
        {on[2] > 0.5 && <div style={{position: 'absolute', left: 22, bottom: 90 + bar, fontFamily: G, fontWeight: 900, fontSize: 36, color: '#fff', opacity: on[2], letterSpacing: -1}}>Sizin brend<div style={{height: 5, width: 90, background: A.orange, marginTop: 6}} /></div>}
      </div>
      {rows.map((r, i) => (
        <div key={r} style={{position: 'absolute', left: 120, right: 120, top: 1100 + i * 100, height: 76, display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: tw(f, 10 + i * 6, 24 + i * 6)}}>
          <div style={{fontFamily: G, fontWeight: 800, fontSize: 42, color: A.ink}}>{r}</div>
          <div style={{width: 130, height: 66, borderRadius: 33, background: A.card, boxShadow: PRESSED, position: 'relative'}}>
            <div style={{position: 'absolute', top: 6, left: 6 + on[i] * 64, width: 54, height: 54, borderRadius: 27, background: on[i] > 0.5 ? `linear-gradient(${A.orange}, #e0521a)` : A.card2, boxShadow: '0 6px 12px #000a'}} />
          </div>
        </div>
      ))}
      <div style={{position: 'absolute', left: 120, right: 120, top: 1410, opacity: tw(f, 30, 44)}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: G, fontWeight: 800, fontSize: 38, color: A.ink}}><span>Sürət</span><span style={{color: A.orange}}>{speed}x</span></div>
        <div style={{position: 'relative', height: 14, borderRadius: 7, background: A.card, boxShadow: PRESSED, marginTop: 18}}>
          <div style={{width: `${sl * 100}%`, height: '100%', borderRadius: 7, background: A.orange}} />
          <div style={{position: 'absolute', left: `calc(${sl * 100}% - 24px)`, top: -17, width: 48, height: 48, borderRadius: 24, background: A.ink, boxShadow: '0 6px 14px #000a'}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───── S4: dot-grid motion (240f) ───── */
const AI_A = ['01110', '10001', '10001', '11111', '10001', '10001', '10001'];
const AI_I = ['11111', '00100', '00100', '00100', '00100', '00100', '11111'];
export const SceneS4: React.FC = () => {
  const f = useCurrentFrame();
  const t = timing.s4;
  const COLS = 11, ROWSN = 15, cell = 80, gy = 560;
  const dots = [];
  for (let r = 0; r < ROWSN; r++) for (let c = 0; c < COLS; c++) {
    const d = Math.hypot(c - 5, r - 7);
    let bump = 0;
    for (const p of t.pulses) { const rad = (f - p) * 0.24; if (rad > 0) bump = Math.max(bump, Math.exp(-Math.pow(d - rad, 2) / 1.4) * Math.max(0, 1 - rad / 11)); }
    const ar = r - 4, glyph = ar >= 0 && ar < 7 ? (c < 5 ? AI_A[ar][c] : c > 5 ? AI_I[ar][c - 6] : '0') : '0';
    const lit = glyph === '1' ? tw(f, t.aiStart + c * t.aiStep, t.aiStart + c * t.aiStep + 8) : 0;
    const rad = 13 + bump * 18 + lit * 14;
    const col = lit > 0.4 ? A.ink : bump > 0.15 ? (r % 2 ? A.orange : A.cyan) : '#3A3E4E';
    dots.push(<div key={r * 20 + c} style={{position: 'absolute', left: 540 + (c - 5) * cell - rad, top: gy + r * 76 - rad, width: rad * 2, height: rad * 2, borderRadius: '50%', background: col, boxShadow: lit > 0.4 ? `0 0 30px ${A.orange}` : bump > 0.3 ? `0 0 ${20 * bump}px ${A.orange}` : 'none'}} />);
  }
  return (
    <AbsoluteFill>
      <Bg />
      <Title kicker="Dizayn" lines={['Motion design']} />
      <div style={{position: 'absolute', left: 0, top: 0}}>{dots}</div>
    </AbsoluteFill>
  );
};

/* ───── S5: flip cards (270f) ───── */
const CARDS = [
  {tag: 'Reklam çarxı', l: ['Səhnə 1 · məhsul yaxın plan', 'Səhnə 2 · logo açılışı'], c: ['#FF8A3D', '#5B2A86']},
  {tag: 'Məhsul videosu', l: ['Səhnə 1 · dönən məhsul', 'Səhnə 2 · üstünlüklər'], c: ['#5EE6D6', '#1B2A6B']},
  {tag: 'Brend təqdimatı', l: ['Səhnə 1 · hekayə', 'Səhnə 2 · dəyərlər'], c: ['#8B7CFF', '#12183A']},
];
export const SceneS5: React.FC = () => {
  const f = useCurrentFrame();
  const t = timing.s5;
  return (
    <AbsoluteFill>
      <Bg />
      <Title kicker="Ssenaridən videoya" lines={['hər sifariş', 'fərqli']} />
      {CARDS.map((c, i) => {
        const inP = tw(f, 8 + i * 8, 26 + i * 8);
        const a = tw(f, t.flips[i], t.flips[i] + t.dur, 0, 180, (n) => n < 0.8 ? n / 0.8 * 1.04 : 1.04 - (n - 0.8) / 0.2 * 0.04) ;
        const lift = Math.sin(Math.min(1, Math.max(0, (f - t.flips[i]) / t.dur)) * Math.PI) * 40;
        return (
          <div key={i} style={{position: 'absolute', left: 90, top: 560 + i * 300 + (1 - inP) * 120, width: 900, height: 260, opacity: inP, perspective: 1600, transform: `translateZ(0) scale(${1 + lift / 600})`}}>
            <div style={{position: 'relative', width: '100%', height: '100%', transformStyle: 'preserve-3d', transform: `rotateY(${a}deg)`}}>
              <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', borderRadius: 36, background: A.card, boxShadow: NEU, padding: '34px 44px'}}>
                <div style={{display: 'inline-block', color: A.orange, background: `${A.orange}26`, fontFamily: G, fontWeight: 800, fontSize: 28, padding: '6px 22px', borderRadius: 999}}>Ssenari</div>
                {c.l.map((x) => <div key={x} style={{fontFamily: G, fontWeight: 700, fontSize: 40, color: A.ink, marginTop: 20, letterSpacing: -1}}>{x}</div>)}
              </div>
              <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', borderRadius: 36, overflow: 'hidden', background: `linear-gradient(135deg, ${c.c[0]}, ${c.c[1]})`, boxShadow: '0 20px 50px #000a'}}>
                <div style={{position: 'absolute', right: 70, top: 40, width: 150, height: 150, borderRadius: '50%', background: '#fff', opacity: 0.9, boxShadow: '0 0 70px #fff8'}} />
                <div style={{position: 'absolute', left: 44, bottom: 30, fontFamily: G, fontWeight: 900, fontSize: 56, color: '#fff', letterSpacing: -2}}>{c.tag}</div>
              </div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ───── S6: aspect ratios (240f) ───── */
const SIZES = [[400, 711, '9:16'], [640, 640, '1:1'], [820, 461, '16:9']] as const;
export const SceneS6: React.FC = () => {
  const f = useCurrentFrame();
  const t = timing.s6;
  const m1 = tw(f, t.morphs[0][0], t.morphs[0][1]), m2 = tw(f, t.morphs[1][0], t.morphs[1][1]);
  const w = SIZES[0][0] + (SIZES[1][0] - SIZES[0][0]) * m1 + (SIZES[2][0] - SIZES[1][0]) * m2;
  const h = SIZES[0][1] + (SIZES[1][1] - SIZES[0][1]) * m1 + (SIZES[2][1] - SIZES[1][1]) * m2;
  const active = f >= t.morphs[1][1] ? 2 : f >= t.morphs[0][1] ? 1 : 0;
  const pop = useSpr(t.popIn, 10);
  const durs = ['15 san', '30 san', '60 san'];
  const dsel = t.chips.filter((c) => f >= c).length - 1;
  return (
    <AbsoluteFill>
      <Bg />
      <Title kicker="Format və müddət" lines={['sifarişə görə']} />
      <div style={{position: 'absolute', left: 540 - w / 2, top: 900 - h / 2 + 20, width: w, height: h, borderRadius: 34, overflow: 'hidden', background: 'linear-gradient(160deg, #FF8A3D, #5B2A86 60%, #12183A)', boxShadow: `${NEU}, 0 0 0 6px ${A.orange}`, transform: `scale(${pop})`}}>
        <div style={{position: 'absolute', left: '50%', top: '40%', width: 120, height: 120, marginLeft: -60, marginTop: -60, borderRadius: '50%', background: '#fff', boxShadow: '0 0 80px #fff8'}} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 28, textAlign: 'center', fontFamily: G, fontWeight: 900, fontSize: 64, color: '#fff'}}>{SIZES[active][2]}</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1330, display: 'flex', justifyContent: 'center', gap: 20}}>
        {SIZES.map((s, i) => <div key={i} style={{padding: '12px 34px', borderRadius: 999, fontFamily: G, fontWeight: 800, fontSize: 36, color: i === active ? '#fff' : A.dim, background: i === active ? A.orange : A.card, boxShadow: i === active ? PRESSED : NEU}}>{s[2]}</div>)}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1420, display: 'flex', justifyContent: 'center', gap: 20}}>
        {durs.map((d, i) => {
          const p = i === dsel ? 1 - tw(f, t.chips[i] + 2, t.chips[i] + 10) * 0 : 0;
          const press = tw(f, t.chips[i], t.chips[i] + 4) * (1 - tw(f, t.chips[i] + 5, t.chips[i] + 10));
          return <div key={d} style={{padding: '12px 34px', borderRadius: 999, fontFamily: G, fontWeight: 800, fontSize: 34, transform: `scale(${1 - press * 0.07})`, color: i === dsel ? A.bg : A.dim, background: i === dsel ? A.cyan : A.card, boxShadow: i === dsel ? PRESSED : NEU, opacity: p >= 0 ? 1 : 1}}>{d}</div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ───── S7: stacking blocks (270f) ───── */
const BLOCKS = [['1', 'Ssenari', A.violet], ['2', 'Prompt', A.cyan], ['3', 'Video', A.orange], ['4', 'Paylaşım', '#F4F1EA']];
export const SceneS7: React.FC = () => {
  const f = useCurrentFrame();
  const t = timing.s7;
  const base = 1400;
  const dingS = useSpr(t.ding, 8);
  return (
    <AbsoluteFill>
      <Bg />
      <Title kicker="Proses" lines={['4 addımda hazır']} />
      <div style={{position: 'absolute', left: 140, right: 140, top: base + 8, height: 14, borderRadius: 7, background: A.card2, boxShadow: NEU}} />
      {BLOCKS.map((b, i) => {
        const s0 = t.drops[i];
        const p = tw(f, s0, s0 + t.fall, 0, 1, (n) => n * n);
        const bounce = f > s0 + t.fall ? Math.max(0, Math.exp(-(f - s0 - t.fall) / 4) * Math.sin((f - s0 - t.fall) * 0.9)) * -14 : 0;
        const y = base - (i + 1) * 138 + (1 - p) * -900 + bounce;
        const sq = f > s0 + t.fall && f < s0 + t.fall + 6 ? 1 - 0.05 * (1 - (f - s0 - t.fall) / 6) : 1;
        return (
          <div key={i} style={{position: 'absolute', left: 190, width: 700, top: y, height: 128, borderRadius: 26, background: b[2] as string, opacity: p > 0 ? 1 : 0, transform: `scaleY(${sq})`, transformOrigin: 'bottom', display: 'flex', alignItems: 'center', gap: 28, paddingLeft: 40, boxShadow: '0 14px 30px #000a, inset 0 -8px 0 #0003'}}>
            <div style={{fontFamily: G, fontWeight: 900, fontSize: 64, color: '#12131877'}}>{b[0]}</div>
            <div style={{fontFamily: G, fontWeight: 900, fontSize: 60, color: '#121318', letterSpacing: -2}}>{b[1]}</div>
          </div>
        );
      })}
      {f >= t.ding && (
        <div style={{position: 'absolute', left: 540 - 60, top: base - 4 * 138 - 160, width: 120, height: 120, borderRadius: 60, background: A.orange, transform: `scale(${dingS})`, boxShadow: `0 0 60px ${A.orange}`}}>
          <svg width={120} height={120} viewBox="0 0 120 120"><polyline points="32,62 52,82 90,40" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={90} strokeDashoffset={90 * (1 - tw(f, t.ding + 4, t.ding + 16))} /></svg>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ───── S8: CTA (240f) ───── */
export const SceneS8: React.FC = () => {
  const f = useCurrentFrame();
  const t = timing.s8;
  const n = typedCount(f, t.typeStart, t.step, t.text.length);
  const btn = useSpr(t.btnIn, 9);
  const press = tw(f, t.press, t.press + 4) * (1 - tw(f, t.release, t.release + 6));
  const pulse = tw(f, t.press, t.press + 26);
  const out = tw(f, 215, 240, 0, 1, (x) => x);
  return (
    <AbsoluteFill style={{opacity: 1 - out}}>
      <Bg />
      <div style={{position: 'absolute', top: 230, left: 80, right: 80}}>
        <div style={{fontFamily: S, fontStyle: 'italic', fontSize: 54, color: A.orange}}>Növbəti video</div>
        <div style={{fontFamily: G, fontWeight: 900, fontSize: 110, color: A.ink, letterSpacing: -3, lineHeight: 1.05, minHeight: 240}}>
          {t.text.slice(0, n).replace('Növbəti video ', '')}
          <span style={{display: 'inline-block', width: 8, height: 100, background: A.orange, marginLeft: 8, verticalAlign: 'middle', opacity: n < t.text.length || Math.floor(f / 8) % 2 === 0 ? 1 : 0}} />
        </div>
      </div>
      <Keyboard text={t.text} count={n} start={t.typeStart} step={t.step} top={700} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1210, display: 'flex', justifyContent: 'center', transform: `scale(${btn})`, opacity: btn > 0.01 ? 1 : 0}}>
        <div style={{position: 'relative', fontFamily: G, fontWeight: 900, fontSize: 62, color: '#fff', padding: '32px 90px', borderRadius: 999, background: `linear-gradient(${A.orange}, #e0521a)`,
          transform: `scale(${1 - press * 0.07})`, boxShadow: press > 0.1 ? 'inset 0 8px 18px #0007' : `0 16px 40px ${A.orange}77`}}>
          Mesaj yazın
          {pulse > 0 && pulse < 1 && <div style={{position: 'absolute', inset: -pulse * 60, borderRadius: 999, border: `4px solid ${A.orange}`, opacity: 1 - pulse}} />}
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1390, textAlign: 'center', fontFamily: G, fontWeight: 800, fontSize: 40, color: A.dim, opacity: tw(f, 110, 130)}}>Şahin Səlimov · AI videolar</div>
    </AbsoluteFill>
  );
};
