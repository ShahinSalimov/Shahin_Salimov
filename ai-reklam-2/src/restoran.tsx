import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {FontLoader, G, S} from './theme';
import {A, Bg, Cursor, Keyboard, NEU, PRESSED, Title, tw, typedCount, useSpr} from './asmr1';
import T from './timing_r.json';

const pow3 = (n: number) => 1 - Math.pow(1 - n, 3);

/* ───── drawing helpers ───── */
const Plate: React.FC<{size: number; tint?: string}> = ({size, tint = '#F4F1EA'}) => (
  <div style={{position: 'relative', width: size, height: size, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #fff, ${tint} 60%, #cfc8b8)`, boxShadow: '0 30px 60px #000a'}}>
    <div style={{position: 'absolute', inset: size * 0.12, borderRadius: '50%', border: '3px solid #0001', background: 'radial-gradient(circle at 40% 35%, #fff, #ece6d8)'}} />
  </div>
);
const LAYERS: {h: number; bg: string; r: string; label?: string}[] = [
  {h: 78, bg: 'linear-gradient(#E39A45,#C07A2A)', r: '18px 18px 40px 40px'},
  {h: 70, bg: 'linear-gradient(#6B3A22,#4A2615)', r: '30px'},
  {h: 40, bg: '#FFC83D', r: '8px'},
  {h: 56, bg: 'linear-gradient(#EF5A3C,#C9341E)', r: '28px'},
  {h: 56, bg: 'linear-gradient(#7CD357,#4FA832)', r: '28px'},
  {h: 130, bg: 'radial-gradient(circle at 50% 100%, #F2AE5B, #D98B3A)', r: '200px 200px 20px 20px'},
];
const Layer: React.FC<{i: number; y: number; sq?: number}> = ({i, y, sq = 1}) => (
  <div style={{position: 'absolute', left: 320, width: 440, top: y - LAYERS[i].h, height: LAYERS[i].h, borderRadius: LAYERS[i].r, background: LAYERS[i].bg, transformOrigin: 'bottom', transform: `scaleY(${sq})`, boxShadow: '0 8px 16px #0006'}}>
    {i === 5 && [60, 130, 200, 270, 340].map((x, k) => <div key={k} style={{position: 'absolute', left: x, top: 24 + (k % 2) * 28, width: 16, height: 9, borderRadius: 5, background: '#FFF3D6', transform: `rotate(${k * 33}deg)`}} />)}
  </div>
);
const Heart: React.FC<{s: number}> = ({s}) => (
  <svg width={90} height={90} viewBox="0 0 24 24" style={{transform: `scale(${s})`}}><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 5.8-8 11-8 11z" fill={A.orange} /></svg>
);

/* ───── R1: hook, cloche lid lifts ───── */
export const R1: React.FC = () => {
  const f = useCurrentFrame(), t = T.r1;
  const pop = useSpr(t.pop, 11);
  const lid = tw(f, t.lid, t.lid + 22, 0, 1, pow3);
  const txt = tw(f, t.text, t.text + 16);
  return (
    <AbsoluteFill>
      <Bg />
      <Title kicker="Restoran sahibləri üçün" lines={['yemək dadlıdır,', 'bəs video?']} />
      <div style={{position: 'absolute', left: 340, top: 800, transform: `scale(${pop})`, opacity: pop}}>
        <Plate size={400} />
        <div style={{position: 'absolute', left: 105, top: 100, width: 190, height: 190, borderRadius: '50%', background: 'radial-gradient(circle at 40% 30%, #F2AE5B, #C9341E)', opacity: lid}} />
        <div style={{position: 'absolute', left: -20, top: 40 - lid * 330, width: 440, height: 300, transform: `rotate(${lid * -14}deg)`, opacity: 1 - lid * 0.9}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: '220px 220px 20px 20px', background: 'linear-gradient(135deg, #e9edf2, #8f98a6)', boxShadow: '0 20px 40px #000a'}} />
          <div style={{position: 'absolute', left: 190, top: -34, width: 60, height: 40, borderRadius: 30, background: '#cfd5de'}} />
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1330, textAlign: 'center', fontFamily: G, fontWeight: 800, fontSize: 52, color: A.ink, opacity: txt, transform: `translateY(${(1 - txt) * 30}px)`}}>
        Müştəri əvvəlcə <span style={{color: A.orange}}>gözü</span> ilə seçir
      </div>
    </AbsoluteFill>
  );
};

/* ───── R2: menu rows + tap ───── */
const MENU: [string, string][] = [['Dolma', '14 ₼'], ['Plov', '18 ₼'], ['Lülə kabab', '16 ₼'], ['Burger', '12 ₼'], ['Pizza', '15 ₼']];
export const R2: React.FC = () => {
  const f = useCurrentFrame(), t = T.r2;
  const sel = 2, tapP = tw(f, t.tap, t.tap + 4) * (1 - tw(f, t.tap + 5, t.tap + 10));
  const cur = tw(f, 70, t.tap, 0, 1);
  const rowY = (i: number) => 520 + i * 120;
  const land = useSpr(t.land, 10);
  return (
    <AbsoluteFill>
      <Bg />
      <Title kicker="Menyu" lines={['hər yemək', 'öz hekayəsi ilə']} />
      {MENU.map(([n, p], i) => {
        const a = tw(f, t.rows[i], t.rows[i] + 14, 0, 1, pow3);
        const on = i === sel && f >= t.tap;
        return (
          <div key={n} style={{position: 'absolute', left: 90, right: 90, top: rowY(i) + (1 - a) * 60, height: 100, opacity: a, borderRadius: 30, background: on ? `linear-gradient(${A.orange}, #e0521a)` : A.card, boxShadow: on ? PRESSED : NEU, transform: `scale(${i === sel ? 1 - tapP * 0.04 : 1})`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 44px'}}>
            <span style={{fontFamily: G, fontWeight: 800, fontSize: 44, color: on ? '#fff' : A.ink}}>{n}</span>
            <span style={{fontFamily: G, fontWeight: 900, fontSize: 40, color: on ? '#fff' : A.orange}}>{p}</span>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 540 - 150, top: 1160, transform: `scale(${land})`, opacity: land}}>
        <Plate size={300} />
        <div style={{position: 'absolute', left: 60, top: 118, width: 180, height: 56, borderRadius: 28, background: 'linear-gradient(#8a4a2a,#5a2e19)'}} />
        <div style={{position: 'absolute', left: 80, top: 100, width: 140, height: 30, borderRadius: 15, background: '#7CD357'}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1500, textAlign: 'center', fontFamily: G, fontWeight: 800, fontSize: 40, color: A.dim, opacity: tw(f, t.land + 6, t.land + 18)}}>Lülə kabab · seçildi</div>
      {f < t.land + 4 && <Cursor x={800 - 320 * (1 - cur) + 0} y={rowY(sel) + 40 + (1 - cur) * 500} scale={1 - tapP * 0.15} />}
    </AbsoluteFill>
  );
};

/* ───── R3: burger builds layer by layer ───── */
export const R3: React.FC = () => {
  const f = useCurrentFrame(), t = T.r3;
  const base = 1500;
  const dingS = useSpr(t.ding, 8);
  let acc = 0;
  const tops: number[] = [];
  LAYERS.forEach((l, i) => { acc += i === 0 ? 0 : 0; });
  let y = base;
  const els = LAYERS.map((l, i) => {
    const land = y; y -= l.h - 6;
    const s0 = t.drops[i];
    const p = tw(f, s0, s0 + t.fall, 0, 1, (n) => n * n);
    const k = f - s0 - t.fall;
    const bounce = k > 0 ? Math.exp(-k / 4) * Math.sin(k * 0.9) * -12 : 0;
    const sq = k > 0 && k < 6 ? 1 - 0.06 * (1 - k / 6) : 1;
    return <div key={i} style={{opacity: p > 0 ? 1 : 0}}><Layer i={i} y={land + (1 - p) * -1000 + bounce} sq={sq} /></div>;
  });
  return (
    <AbsoluteFill>
      <Bg />
      <Title kicker="Yaxın plan" lines={['hər qat', 'diqqət çəkir']} />
      <div style={{position: 'absolute', left: 240, top: base - 6, width: 600, height: 36, borderRadius: 18, background: 'linear-gradient(#fff,#cfc8b8)', boxShadow: '0 20px 40px #000a'}} />
      {els}
      {f >= t.ding && <div style={{position: 'absolute', left: 840 - 60, top: 760, width: 120, height: 120, borderRadius: 60, background: A.orange, transform: `scale(${dingS})`, boxShadow: `0 0 60px ${A.orange}`}}>
        <svg width={120} height={120} viewBox="0 0 120 120"><polyline points="32,62 52,82 90,40" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={90} strokeDashoffset={90 * (1 - tw(f, t.ding + 4, t.ding + 16))} /></svg>
      </div>}
    </AbsoluteFill>
  );
};

/* ───── R4: growth bars + hearts ───── */
export const R4: React.FC = () => {
  const f = useCurrentFrame(), t = T.r4;
  const H = [180, 260, 340, 450, 600];
  const arrow = tw(f, t.arrow, t.arrow + 20, 0, 1, pow3);
  const hs = [useSpr(t.hearts[0], 8), useSpr(t.hearts[1], 8), useSpr(t.hearts[2], 8)];
  return (
    <AbsoluteFill>
      <Bg />
      <Title kicker="Nəticə" lines={['baxış artır,', 'masa dolur']} />
      <div style={{position: 'absolute', left: 120, right: 120, top: 1500, height: 8, borderRadius: 4, background: A.card2}} />
      {H.map((h, i) => {
        const p = tw(f, t.bars[i], t.bars[i] + 16, 0, 1, pow3);
        return <div key={i} style={{position: 'absolute', left: 140 + i * 170, width: 120, bottom: 1920 - 1500, height: h * p, borderRadius: '24px 24px 6px 6px', background: i === 4 ? `linear-gradient(${A.orange}, #e0521a)` : `linear-gradient(${A.cyan}, #2aa79a)`, boxShadow: '0 14px 30px #0008'}} />;
      })}
      <svg width={900} height={500} viewBox="0 0 900 500" style={{position: 'absolute', left: 90, top: 760, opacity: arrow}}>
        <polyline points="60,430 250,350 450,280 650,170 820,60" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeDasharray={1100} strokeDashoffset={1100 * (1 - arrow)} />
        <polygon points="850,40 790,50 830,100" fill="#fff" opacity={arrow > 0.95 ? 1 : 0} />
      </svg>
      {[[170, 650], [790, 700], [480, 600]].map(([x, yy], i) => <div key={i} style={{position: 'absolute', left: x, top: yy, opacity: hs[i] > 0.01 ? 1 : 0}}><Heart s={hs[i]} /></div>)}
    </AbsoluteFill>
  );
};

/* ───── R5: three phone formats ───── */
export const R5: React.FC = () => {
  const f = useCurrentFrame(), t = T.r5;
  const names = ['Reels', 'TikTok', 'Story'];
  const ps = [useSpr(t.phones[0], 11), useSpr(t.phones[1], 11), useSpr(t.phones[2], 11)];
  return (
    <AbsoluteFill>
      <Bg />
      <Title kicker="Hər platforma" lines={['9:16 formatda', 'hazır']} />
      {names.map((n, i) => {
        const press = tw(f, t.taps[i], t.taps[i] + 4) * (1 - tw(f, t.taps[i] + 5, t.taps[i] + 10));
        const playing = f >= t.taps[i];
        return (
          <div key={n} style={{position: 'absolute', left: 70 + i * 320, top: 640 + (1 - ps[i]) * 120, width: 300, opacity: ps[i], transform: `scale(${(0.85 + 0.15 * ps[i]) * (1 - press * 0.05)})`}}>
            <div style={{width: 300, height: 600, borderRadius: 40, border: '8px solid #0A0B0F', overflow: 'hidden', boxShadow: NEU, position: 'relative', background: `linear-gradient(170deg, ${['#FF8A3D', '#5EE6D6', '#8B7CFF'][i]}, #12183A)`}}>
              <div style={{position: 'absolute', left: 80, top: 190, width: 140, height: 140, borderRadius: '50%', background: '#F4F1EA', opacity: 0.95}} />
              {!playing ? <svg width={300} height={600} style={{position: 'absolute', inset: 0}}><polygon points="130,260 130,320 185,290" fill={A.bg} /></svg>
                : <div style={{position: 'absolute', left: 24, right: 24, bottom: 36, height: 8, borderRadius: 4, background: '#fff4'}}><div style={{width: `${tw(f, t.taps[i], t.taps[i] + 40, 0, 100, (x) => x)}%`, height: '100%', background: A.orange, borderRadius: 4}} /></div>}
            </div>
            <div style={{textAlign: 'center', marginTop: 24, fontFamily: G, fontWeight: 900, fontSize: 44, color: A.ink}}>{n}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ───── R6: brand stamps + light slider ───── */
export const R6: React.FC = () => {
  const f = useCurrentFrame(), t = T.r6;
  const sl = tw(f, t.sliderStart, t.sliderEnd, 0, 1, (n) => n);
  const pop = useSpr(4, 11);
  const st = [useSpr(t.stamps[0], 9), useSpr(t.stamps[1], 9), useSpr(t.stamps[2], 9)];
  const warm = 1 - sl;
  return (
    <AbsoluteFill>
      <Bg />
      <Title kicker="Brendinizə uyğun" lines={['loqo, qiymət,', 'endirim']} />
      <div style={{position: 'absolute', left: 140, top: 640, width: 800, height: 700, borderRadius: 50, overflow: 'hidden', background: `linear-gradient(${180}deg, rgb(${255 - sl * 190}, ${170 - sl * 110}, ${90 - sl * 20}), rgb(${70 - sl * 40},${40 - sl * 25},${60 - sl * 20}))`, boxShadow: NEU, opacity: pop, transform: `scale(${0.9 + 0.1 * pop})`}}>
        <div style={{position: 'absolute', left: 200, top: 190, width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #fff, #e8e0cc)', boxShadow: '0 30px 60px #0008'}} />
        <div style={{position: 'absolute', left: 290, top: 280, width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle at 40% 30%, #F2AE5B, #C9341E)'}} />
        <div style={{position: 'absolute', left: 36, top: 30, transform: `scale(${st[0]})`, opacity: st[0] > 0.01 ? 1 : 0, transformOrigin: 'left top', fontFamily: S, fontStyle: 'italic', fontSize: 64, color: '#fff'}}>Sizin loqo</div>
        <div style={{position: 'absolute', right: 40, bottom: 40, transform: `scale(${st[1]})`, opacity: st[1] > 0.01 ? 1 : 0, background: '#fff', color: '#12131a', fontFamily: G, fontWeight: 900, fontSize: 60, padding: '10px 32px', borderRadius: 24}}>16 ₼</div>
        <div style={{position: 'absolute', right: 40, top: 40, transform: `scale(${st[2]}) rotate(${12 * st[2]}deg)`, opacity: st[2] > 0.01 ? 1 : 0, background: A.orange, color: '#fff', fontFamily: G, fontWeight: 900, fontSize: 64, padding: '16px 34px', borderRadius: 999}}>-20%</div>
      </div>
      <div style={{position: 'absolute', left: 140, right: 140, top: 1450, opacity: tw(f, 120, 140)}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: G, fontWeight: 800, fontSize: 38, color: A.ink}}><span>Işıq</span><span style={{color: A.orange}}>{warm > 0.5 ? 'Günorta' : 'Axşam'}</span></div>
        <div style={{position: 'relative', height: 14, borderRadius: 7, background: A.card, boxShadow: PRESSED, marginTop: 18}}>
          <div style={{width: `${sl * 100}%`, height: '100%', borderRadius: 7, background: A.orange}} />
          <div style={{position: 'absolute', left: `calc(${sl * 100}% - 24px)`, top: -17, width: 48, height: 48, borderRadius: 24, background: A.ink, boxShadow: '0 6px 14px #000a'}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───── R7: stacking steps ───── */
const BLOCKS = [['1', 'Menyu', A.violet], ['2', 'Ssenari', A.cyan], ['3', 'Video', A.orange], ['4', 'Paylaşım', '#F4F1EA']];
export const R7: React.FC = () => {
  const f = useCurrentFrame(), t = T.r7, base = 1400;
  const dingS = useSpr(t.ding, 8);
  return (
    <AbsoluteFill>
      <Bg />
      <Title kicker="Proses" lines={['4 addımda hazır']} />
      <div style={{position: 'absolute', left: 140, right: 140, top: base + 8, height: 14, borderRadius: 7, background: A.card2, boxShadow: NEU}} />
      {BLOCKS.map((b, i) => {
        const s0 = t.drops[i], p = tw(f, s0, s0 + t.fall, 0, 1, (n) => n * n), k = f - s0 - t.fall;
        const bounce = k > 0 ? Math.exp(-k / 4) * Math.sin(k * 0.9) * -14 : 0, sq = k > 0 && k < 6 ? 1 - 0.05 * (1 - k / 6) : 1;
        return <div key={i} style={{position: 'absolute', left: 190, width: 700, top: base - (i + 1) * 138 + (1 - p) * -900 + bounce, height: 128, borderRadius: 26, background: b[2] as string, opacity: p > 0 ? 1 : 0, transform: `scaleY(${sq})`, transformOrigin: 'bottom', display: 'flex', alignItems: 'center', gap: 28, paddingLeft: 40, boxShadow: '0 14px 30px #000a, inset 0 -8px 0 #0003'}}>
          <div style={{fontFamily: G, fontWeight: 900, fontSize: 64, color: '#12131877'}}>{b[0]}</div>
          <div style={{fontFamily: G, fontWeight: 900, fontSize: 60, color: '#121318', letterSpacing: -2}}>{b[1]}</div>
        </div>;
      })}
      {f >= t.ding && <div style={{position: 'absolute', left: 480, top: base - 4 * 138 - 160, width: 120, height: 120, borderRadius: 60, background: A.orange, transform: `scale(${dingS})`, boxShadow: `0 0 60px ${A.orange}`}}>
        <svg width={120} height={120} viewBox="0 0 120 120"><polyline points="32,62 52,82 90,40" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={90} strokeDashoffset={90 * (1 - tw(f, t.ding + 4, t.ding + 16))} /></svg>
      </div>}
    </AbsoluteFill>
  );
};

/* ───── R8: CTA ───── */
export const R8: React.FC = () => {
  const f = useCurrentFrame(), t = T.r8;
  const n = typedCount(f, t.typeStart, t.step, t.text.length);
  const btn = useSpr(t.btnIn, 9);
  const press = tw(f, t.press, t.press + 4) * (1 - tw(f, t.release, t.release + 6));
  const pulse = tw(f, t.press, t.press + 26);
  const out = tw(f, 215, 240, 0, 1, (x) => x);
  return (
    <AbsoluteFill style={{opacity: 1 - out}}>
      <Bg />
      <div style={{position: 'absolute', top: 230, left: 80, right: 80}}>
        <div style={{fontFamily: S, fontStyle: 'italic', fontSize: 54, color: A.orange}}>Növbəti addım</div>
        <div style={{fontFamily: G, fontWeight: 900, fontSize: 104, color: A.ink, letterSpacing: -3, lineHeight: 1.05, minHeight: 330}}>
          {t.text.slice(0, n)}
          <span style={{display: 'inline-block', width: 8, height: 96, background: A.orange, marginLeft: 8, verticalAlign: 'middle', opacity: n < t.text.length || Math.floor(f / 8) % 2 === 0 ? 1 : 0}} />
        </div>
      </div>
      <Keyboard text={t.text} count={n} start={t.typeStart} step={t.step} top={760} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1260, display: 'flex', justifyContent: 'center', transform: `scale(${btn})`, opacity: btn > 0.01 ? 1 : 0}}>
        <div style={{position: 'relative', fontFamily: G, fontWeight: 900, fontSize: 62, color: '#fff', padding: '32px 90px', borderRadius: 999, background: `linear-gradient(${A.orange}, #e0521a)`, transform: `scale(${1 - press * 0.07})`, boxShadow: press > 0.1 ? 'inset 0 8px 18px #0007' : `0 16px 40px ${A.orange}77`}}>
          Sifariş verin
          {pulse > 0 && pulse < 1 && <div style={{position: 'absolute', inset: -pulse * 60, borderRadius: 999, border: `4px solid ${A.orange}`, opacity: 1 - pulse}} />}
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1450, textAlign: 'center', fontFamily: G, fontWeight: 800, fontSize: 40, color: A.dim, opacity: tw(f, 120, 140)}}>Şahin Səlimov · AI reklam videoları</div>
    </AbsoluteFill>
  );
};

/* ───── composition ───── */
const SC = [R1, R2, R3, R4, R5, R6, R7, R8];
const IRIS = 16;
const Iris: React.FC<{children: React.ReactNode; first: boolean}> = ({children, first}) => {
  const f = useCurrentFrame();
  const p = first ? 1 : tw(f, 0, IRIS, 0, 1, pow3);
  return <AbsoluteFill style={{clipPath: first || p >= 1 ? undefined : `circle(${p * 150}% at 50% 58%)`}}>{children}</AbsoluteFill>;
};
export const RestoranReklam: React.FC = () => (
  <AbsoluteFill style={{background: A.bg}}>
    <FontLoader />
    {SC.map((C, i) => {
      const from = T.scenes[i], end = i < SC.length - 1 ? T.scenes[i + 1] : T.end;
      return <Sequence key={i} from={from} durationInFrames={end - from + (i < SC.length - 1 ? IRIS : 0)} name={`R${i + 1}`}><Iris first={i === 0}><C /></Iris></Sequence>;
    })}
  </AbsoluteFill>
);
