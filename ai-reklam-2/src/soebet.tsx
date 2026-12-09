import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {FontLoader, G, S} from './theme';
import {A, Bg, NEU, PRESSED, Title, tw, typedCount, useSpr} from './asmr1';
import T from './timing_s.json';

const pow3 = (n: number) => 1 - Math.pow(1 - n, 3);
type B = (string | number)[];

/* ───── chat ───── */
const Bubble: React.FC<{who: string; at: number; text: string}> = ({who, at, text}) => {
  const f = useCurrentFrame();
  const me = who === 'me';
  const s = useSpr(at, 13);
  const dots = f >= at - 26 && f < at;
  const bg = me ? `linear-gradient(${A.orange}, #e0521a)` : A.card;
  return (
    <div style={{position: 'relative', alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: 880}}>
      <div style={{fontFamily: G, fontWeight: 700, fontSize: 46, lineHeight: 1.3, color: me ? '#fff' : A.ink, padding: '24px 36px', borderRadius: me ? '40px 40px 8px 40px' : '40px 40px 40px 8px', background: bg, boxShadow: me ? `0 14px 36px ${A.orange}55` : NEU,
        opacity: f >= at ? 1 : 0, transform: `scale(${f >= at ? 0.85 + 0.15 * Math.min(1.1, s) : 0.85})`, transformOrigin: me ? 'bottom right' : 'bottom left'}}>
        {text}
      </div>
      {dots && <div style={{position: 'absolute', left: me ? undefined : 0, right: me ? 0 : undefined, top: 0, display: 'flex', gap: 12, padding: '26px 34px', borderRadius: 40, background: me ? A.orange : A.card, boxShadow: NEU}}>
        {[0, 1, 2].map((k) => <div key={k} style={{width: 16, height: 16, borderRadius: 8, background: me ? '#fff' : A.dim, transform: `translateY(${Math.sin((f + k * 4) / 3) * -6}px)`}} />)}
      </div>}
    </div>
  );
};
const Chat: React.FC<{sc: number}> = ({sc}) => {
  const bl = (T.bubbles[sc] ?? []) as B[];
  return <div style={{position: 'absolute', left: 80, right: 80, top: 1190, display: 'flex', flexDirection: 'column', gap: 26}}>
    {bl.map((b, i) => <Bubble key={i} who={b[0] as string} at={b[1] as number} text={b[2] as string} />)}
  </div>;
};
const Frame: React.FC<{sc: number; kicker: string; lines: string[]; children?: React.ReactNode}> = ({sc, kicker, lines, children}) => (
  <AbsoluteFill><Bg /><Title kicker={kicker} lines={lines} />{children}<Chat sc={sc} /></AbsoluteFill>
);
const Tag: React.FC<{x: number; y: number; w: number; h: number; children: React.ReactNode; bg?: string; style?: React.CSSProperties}> = ({x, y, w, h, children, bg = A.card, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 30, background: bg, boxShadow: NEU, display: 'flex', alignItems: 'center', ...style}}>{children}</div>
);
const txt = (size: number, color = A.ink, w = 800): React.CSSProperties => ({fontFamily: G, fontWeight: w, fontSize: size, color});

/* ───── S1 ───── */
export const S1: React.FC = () => {
  const f = useCurrentFrame(), t = T.s1;
  const it = [['www', 'Sayt', '#4DA3FF', '#1C5FD6'], ['▦', 'Sistem', '#FF8A3D', '#D9480F'], ['▶', 'AI video', '#A78BFA', '#6D3FE0']];
  const ps = [useSpr(t.icons[0], 10), useSpr(t.icons[1], 10), useSpr(t.icons[2], 10)];
  return <Frame sc={0} kicker="Biznesiniz üçün" lines={['3 sadə şey']}>
    {it.map(([g, l, a, b], i) => <div key={i} style={{position: 'absolute', left: 90 + i * 320, top: 660, width: 260, transform: `scale(${ps[i]})`, opacity: ps[i] > 0.01 ? 1 : 0}}>
      <div style={{height: 260, borderRadius: 64, background: `linear-gradient(150deg, ${a}, ${b})`, boxShadow: `0 18px 0 ${b}99, 0 40px 50px #0009, inset 0 8px 18px #fff6`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...txt(88, '#fff', 900)}}>{g}</div>
      <div style={{textAlign: 'center', marginTop: 40, ...txt(46, A.ink, 800)}}>{l}</div>
    </div>)}
  </Frame>;
};
/* ───── S2 ───── */
export const S2: React.FC = () => {
  const f = useCurrentFrame(), t = T.s2;
  const flip = tw(f, t.flip, t.flip + 24, 0, 180, pow3), pop = useSpr(8, 12);
  const cards = [['02:40', 'menyuya baxdı'], ['03:12', 'sifariş verdi'], ['05:05', 'zəng etdi']];
  return <Frame sc={1} kicker="1 · Sayt" lines={['24 saat işləyən', 'satıcınız']}>
    <div style={{position: 'absolute', left: 300, top: 520, width: 480, height: 190, perspective: 1200, transform: `scale(${pop})`}}>
      <div style={{position: 'relative', width: '100%', height: '100%', transformStyle: 'preserve-3d', transform: `rotateX(${flip}deg)`}}>
        <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', borderRadius: 30, background: 'linear-gradient(#ff6b6b,#c0392b)', boxShadow: NEU, display: 'flex', alignItems: 'center', justifyContent: 'center', ...txt(84, '#fff', 900)}}>Bağlı</div>
        <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateX(180deg)', borderRadius: 30, background: 'linear-gradient(#4ade80,#16a34a)', boxShadow: NEU, display: 'flex', alignItems: 'center', justifyContent: 'center', ...txt(74, '#fff', 900)}}>Açıq 24/7</div>
      </div>
    </div>
    {cards.map(([h, l], i) => { const p = tw(f, t.cards[i], t.cards[i] + 16, 0, 1, pow3); return <Tag key={i} x={150 + (1 - p) * 300} y={770 + i * 125} w={780} h={105} style={{opacity: p, padding: '0 40px', gap: 30}}>
      <span style={txt(44, A.cyan, 900)}>{h}</span><span style={txt(42, A.ink, 700)}>müştəri {l}</span></Tag>; })}
  </Frame>;
};
/* ───── S3 ───── */
export const S3: React.FC = () => {
  const f = useCurrentFrame(), t = T.s3;
  const n = typedCount(f, t.typeStart, t.step, t.text.length), pop = useSpr(8, 12);
  const mv = tw(f, t.move, t.move + 26, 0, 1, pow3);
  const rows = [['Başqa biznes', 0], ['SİZİN SAYT', 1], ['Başqa biznes', 2]] as [string, number][];
  const pos = (i: number) => (i === 1 ? 1 - mv : i === 0 ? mv : 2);
  return <Frame sc={2} kicker="1 · Sayt" lines={['Google-da', 'tapılırsan']}>
    <Tag x={110} y={520} w={860} h={110} style={{padding: '0 36px', transform: `scale(${pop})`}}><span style={txt(44, A.ink, 700)}>{t.text.slice(0, n)}</span><span style={{width: 6, height: 52, background: A.orange, marginLeft: 6, opacity: Math.floor(f / 8) % 2 === 0 ? 1 : 0}} /></Tag>
    {rows.map(([l, i]) => { const p = tw(f, t.results[i], t.results[i] + 14, 0, 1, pow3), me = i === 1, hl = me && mv > 0.9;
      return <Tag key={i} x={110} y={680 + pos(i) * 130 + (1 - p) * 40} w={860} h={112} bg={me ? A.card2 : A.card} style={{opacity: p, padding: '0 40px', justifyContent: 'space-between', boxShadow: hl ? `0 0 0 5px ${A.orange}, 0 20px 50px ${A.orange}55` : NEU, transform: `scale(${me ? 1 + mv * 0.03 : 1})`, zIndex: me ? 3 : 1}}>
        <span style={txt(me ? 46 : 40, me ? A.orange : A.dim, me ? 900 : 700)}>{l}</span><span style={txt(46, A.orange, 900)}>{me && mv > 0.5 ? '★ 1-ci' : ''}</span></Tag>; })}
  </Frame>;
};
/* ───── S4 ───── */
export const S4: React.FC = () => {
  const f = useCurrentFrame(), t = T.s4;
  const merge = tw(f, t.merge, t.merge + 20, 0, 1, pow3);
  const ch = [['Dəftər', 110, 540, -7], ['Excel', 590, 600, 5], ['WhatsApp', 140, 760, 4], ['Kağızlar', 570, 810, -5]] as [string, number, number, number][];
  const dash = [['Satış', 90, 540], ['Anbar', 570, 540], ['Müştəri', 90, 800], ['Hesabat', 570, 800]] as [string, number, number][];
  return <Frame sc={3} kicker="2 · İdarəetmə sistemi" lines={['Hər şey', 'bir ekranda']}>
    {ch.map(([l, x, y, r], i) => { const p = tw(f, t.chaos[i], t.chaos[i] + 12, 0, 1, pow3), sh = f < t.merge ? Math.sin(f / 4 + i) * 4 : 0;
      return <Tag key={i} x={x} y={y + sh} w={360} h={140} style={{justifyContent: 'center', opacity: p * (1 - merge), transform: `rotate(${r + sh}deg) scale(${(0.8 + 0.2 * p) * (1 - merge * 0.4)})`}}><span style={txt(44, A.ink, 800)}>{l}</span></Tag>; })}
    {dash.map(([l, x, y], i) => { const p = tw(f, t.dash[i], t.dash[i] + 16, 0, 1, pow3);
      return <Tag key={l} x={x} y={y + (1 - p) * 40} w={420} h={230} bg={A.card2} style={{opacity: p, flexDirection: 'column', alignItems: 'flex-start', padding: '28px 34px', justifyContent: 'space-between'}}>
        <span style={txt(44, A.ink, 900)}>{l}</span>
        <div style={{width: '100%', display: 'flex', alignItems: 'flex-end', gap: 12, height: 90}}>{[0.4, 0.7, 0.5, 0.9, 0.65].map((h, k) => <div key={k} style={{flex: 1, height: `${h * 100 * tw(f, t.dash[i] + 6 + k * 3, t.dash[i] + 26 + k * 3)}%`, borderRadius: 8, background: k === 3 ? A.orange : A.cyan}} />)}</div></Tag>; })}
  </Frame>;
};
/* ───── S5 ───── */
export const S5: React.FC = () => {
  const f = useCurrentFrame(), t = T.s5;
  const ch = [['Sifariş gəldi', A.violet], ['Anbar yeniləndi', A.cyan], ['Hesabat hazırdır', A.orange]] as [string, string][];
  return <Frame sc={4} kicker="2 · İdarəetmə sistemi" lines={['Səhv azalır,', 'vaxt qalır']}>
    {ch.map(([l, c], i) => { const p = tw(f, t.chips[i], t.chips[i] + 14, 0, 1, pow3), ck = useSpr(t.checks[i], 8), ar = tw(f, t.chips[i] + 24, t.chips[i] + 44);
      return <React.Fragment key={i}>
        <Tag x={150} y={540 + i * 200} w={780} h={125} bg={c} style={{opacity: p, padding: '0 44px', justifyContent: 'space-between', transform: `scale(${0.9 + 0.1 * p})`}}>
          <span style={txt(48, '#121318', 900)}>{l}</span>
          <div style={{width: 64, height: 64, borderRadius: 32, background: '#121318', transform: `scale(${ck})`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...txt(40, '#fff', 900)}}>✓</div></Tag>
        {i < 2 && <div style={{position: 'absolute', left: 536, top: 668 + i * 200, width: 8, height: 70 * ar, borderRadius: 4, background: A.dim}} />}
      </React.Fragment>; })}
  </Frame>;
};
/* ───── S6 ───── */
export const S6: React.FC = () => {
  const f = useCurrentFrame(), t = T.s6;
  const n = typedCount(f, t.typeStart, t.step, t.text.length), fr = useSpr(t.frame, 10), dg = useSpr(t.ding, 9);
  const b1 = tw(f, t.bars[0], t.bars[0] + 120, 0, 1, (x) => x), b2 = tw(f, t.bars[1], t.bars[1] + 20, 0, 1, pow3);
  return <Frame sc={5} kicker="3 · AI video" lines={['Reklam çarxı', 'saatlarla hazır']}>
    <Tag x={90} y={520} w={600} h={120} style={{padding: '0 34px'}}><span style={txt(40, A.ink, 700)}>{t.text.slice(0, n)}</span><span style={{width: 6, height: 48, background: A.orange, marginLeft: 6, opacity: Math.floor(f / 8) % 2 === 0 ? 1 : 0}} /></Tag>
    <div style={{position: 'absolute', left: 730, top: 480, width: 260, height: 200, borderRadius: 30, overflow: 'hidden', background: 'linear-gradient(#FFB36B,#6A2C91 60%,#1A1038)', boxShadow: NEU, transform: `scale(${fr})`, opacity: fr > 0.01 ? 1 : 0}}><div style={{position: 'absolute', left: 100, top: 70, width: 60, height: 60, borderRadius: 30, background: '#fff'}} /></div>
    {[['Ənənəvi çəkiliş', 'günlər', b1, 860, A.dim], ['AI ilə', 'saatlar', b2, 300, A.orange]].map(([l, u, p, w, c], i) => <div key={i} style={{position: 'absolute', left: 110, top: 740 + i * 200, width: 860}}>
      <div style={txt(40, A.ink, 800)}>{l}</div>
      <div style={{height: 90, marginTop: 14, width: (w as number) * (p as number) + 40, borderRadius: 45, background: c as string, boxShadow: NEU, display: 'flex', alignItems: 'center', paddingLeft: 36, overflow: 'hidden', ...txt(40, i ? '#fff' : A.bg, 900)}}>{(p as number) > 0.5 ? (u as string) : ''}</div>
    </div>)}
    <div style={{position: 'absolute', left: 440, top: 910, width: 70, height: 70, borderRadius: 35, background: '#22c55e', transform: `scale(${dg})`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...txt(44, '#fff', 900)}}>✓</div>
  </Frame>;
};
/* ───── S7 ───── */
export const S7: React.FC = () => {
  const f = useCurrentFrame(), t = T.s7;
  const nodes = [['Video', 'diqqət', 540, 590, A.violet], ['Sayt', 'inam', 800, 940, A.cyan], ['Sistem', 'nizam', 280, 940, A.orange]] as [string, string, number, number, string][];
  const ps = [useSpr(t.nodes[0], 10), useSpr(t.nodes[1], 10), useSpr(t.nodes[2], 10)], c = useSpr(t.center, 9);
  const L = [[0, 1], [1, 2], [2, 0]];
  return <Frame sc={6} kicker="Üçü birlikdə" lines={['bir-birini', 'gücləndirir']}>
    <svg width={1080} height={1200} style={{position: 'absolute', left: 0, top: 0}}>
      {L.map(([a, b], i) => { const p = tw(f, t.nodes[b] - 20, t.nodes[b] + 10); const [, , x1, y1] = nodes[a], [, , x2, y2] = nodes[b];
        return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={A.dim} strokeWidth={8} strokeLinecap="round" strokeDasharray="4 18" />; })}
    </svg>
    {nodes.map(([l, s, x, y, col], i) => <div key={l} style={{position: 'absolute', left: x - 115, top: y - 115, width: 230, height: 230, borderRadius: '50%', background: col, boxShadow: `0 14px 0 #0004, 0 30px 50px #0009, inset 0 8px 16px #fff6`, transform: `scale(${ps[i]})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
      <span style={txt(50, '#121318', 900)}>{l}</span><span style={txt(34, '#121318cc', 700)}>{s}</span></div>)}
    <div style={{position: 'absolute', left: 540 - 95, top: 830 - 95, width: 190, height: 190, borderRadius: '50%', border: `6px solid ${A.orange}`, background: A.bg, transform: `scale(${c})`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...txt(40, A.orange, 900)}}>Müştəri</div>
  </Frame>;
};
/* ───── S8 ───── */
export const S8: React.FC = () => {
  const f = useCurrentFrame(), t = T.s8;
  const a = tw(f, 6, 24), press = tw(f, t.press, t.press + 4) * (1 - tw(f, t.release, t.release + 6)), pulse = tw(f, t.press, t.press + 26);
  return <AbsoluteFill><Bg />
    <div style={{position: 'absolute', top: 560, left: 80, right: 80, opacity: a, transform: `translateY(${(1 - a) * 30}px)`}}>
      <div style={{fontFamily: S, fontStyle: 'italic', fontSize: 56, color: A.orange}}>Hansından</div>
      <div style={{...txt(130, A.ink, 900), letterSpacing: -4, lineHeight: 1.05}}>başlayaq?</div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1000, display: 'flex', justifyContent: 'center', opacity: a}}>
      <div style={{position: 'relative', ...txt(62, '#fff', 900), padding: '32px 90px', borderRadius: 999, background: `linear-gradient(${A.orange}, #e0521a)`, transform: `scale(${1 - press * 0.07})`, boxShadow: press > 0.1 ? 'inset 0 8px 18px #0007' : `0 16px 40px ${A.orange}77`}}>
        Mənə yazın{pulse > 0 && pulse < 1 && <div style={{position: 'absolute', inset: -pulse * 60, borderRadius: 999, border: `4px solid ${A.orange}`, opacity: 1 - pulse}} />}
      </div></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1240, textAlign: 'center', ...txt(42, A.dim, 800), opacity: tw(f, 30, 50)}}>Şahin Səlimov · Sayt · Sistem · AI video</div>
  </AbsoluteFill>;
};

const SC = [S1, S2, S3, S4, S5, S6, S7, S8];
const FADE = 18;
const Fade: React.FC<{children: React.ReactNode; first: boolean}> = ({children, first}) => { const f = useCurrentFrame(); return <AbsoluteFill style={{opacity: first ? 1 : tw(f, 0, FADE)}}>{children}</AbsoluteFill>; };
export const Soebet: React.FC = () => (
  <AbsoluteFill style={{background: A.bg}}>
    <FontLoader />
    {SC.map((C, i) => { const from = T.scenes[i], end = i < SC.length - 1 ? T.scenes[i + 1] : T.end;
      return <Sequence key={i} from={from} durationInFrames={end - from + (i < SC.length - 1 ? FADE : 0)} name={`S${i + 1}`}><Fade first={i === 0}><C /></Fade></Sequence>; })}
  </AbsoluteFill>
);
