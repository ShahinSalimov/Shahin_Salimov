import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
import {CAPTIONS} from './captions';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';

const GOLD = '#E8B54D';
const FONT = 'Montserrat, sans-serif';
const CAPS = 'Inter, sans-serif';
type Label = 'ƏVVƏL' | 'PROSES' | 'SONRA';
type Scene = {
  kind: 'photo' | 'title' | 'cta' | 'logo';
  img?: string;
  dur: number;
  enter: 'fade' | 'wipe' | 'none';
  label?: Label;
  text: string; // *söz* = rəngli
  o?: [number, number]; // zoom mərkəzi (%)
  s?: [number, number]; // scale başlanğıc -> son
};

const S: Scene[] = [
  {kind: 'photo', img: 'b1_dehliz', dur: 110, enter: 'none', label: 'ƏVVƏL', text: 'Bu ev *sıfırdan* başladı...', o: [50, 30], s: [1.0, 1.18]},
  {kind: 'photo', img: 'b2_kohne_qapi', dur: 105, enter: 'fade', label: 'ƏVVƏL', text: 'Nəmli *divarlar,* köhnə *qapı*', o: [78, 40], s: [1.05, 1.3]},
  {kind: 'photo', img: 'a1_qapi', dur: 105, enter: 'wipe', label: 'SONRA', text: 'Yeni *giriş qapısı*', o: [50, 50], s: [1.18, 1.0]},
  {kind: 'photo', img: 'b3_giris', dur: 105, enter: 'fade', label: 'ƏVVƏL', text: 'Açıq *kabellər,* kobud *döşəmə*', o: [58, 45], s: [1.05, 1.32]},
  {kind: 'photo', img: 'a2_dehliz', dur: 105, enter: 'wipe', label: 'SONRA', text: '*Mərmər* döşəmə, ağ *qapılar*', o: [55, 75], s: [1.2, 1.0]},
  {kind: 'photo', img: 'p1_elektrik', dur: 95, enter: 'fade', label: 'PROSES', text: '*Elektrik* xətləri yenidən çəkildi', o: [50, 18], s: [1.0, 1.22]},
  {kind: 'photo', img: 'p2_tavan', dur: 95, enter: 'fade', label: 'PROSES', text: 'Tavan *profil* üzərində qurulur', o: [60, 12], s: [1.0, 1.15]},
  {kind: 'photo', img: 'p3_dosheme', dur: 95, enter: 'fade', label: 'PROSES', text: 'Döşəmə *tam düz* tökülür', o: [50, 33], s: [1.0, 1.2]},
  {kind: 'photo', img: 'p4_santexnika', dur: 95, enter: 'fade', label: 'PROSES', text: '*Santexnika* xətləri hazırlanır', o: [52, 62], s: [1.0, 1.3]},
  {kind: 'photo', img: 'p5_kafel', dur: 95, enter: 'fade', label: 'PROSES', text: '*Kafel* işləri — xətt-xətt', o: [50, 40], s: [1.0, 1.18]},
  {kind: 'title', dur: 65, enter: 'fade', text: 'Və *nəticə...*'},
  {kind: 'photo', img: 'a3_tavan', dur: 95, enter: 'wipe', label: 'SONRA', text: 'Spot *işıqlı* asma tavan', o: [50, 15], s: [1.0, 1.15]},
  {kind: 'photo', img: 'a4_metbex', dur: 105, enter: 'fade', label: 'SONRA', text: 'Müasir *mətbəx*', o: [55, 50], s: [1.15, 1.0]},
  {kind: 'photo', img: 'a5_hamam', dur: 95, enter: 'fade', label: 'SONRA', text: '*Qızılı* detallı hamam', o: [72, 62], s: [1.0, 1.2]},
  {kind: 'photo', img: 'a6_dush', dur: 80, enter: 'fade', label: 'SONRA', text: 'Yağış *duşu*', o: [72, 20], s: [1.0, 1.18]},
  {kind: 'photo', img: 'a7_lavabo', dur: 85, enter: 'fade', label: 'SONRA', text: 'Hər *detal* düşünülüb', o: [35, 55], s: [1.12, 1.0]},
  {kind: 'cta', dur: 150, enter: 'fade', text: ''},
  {kind: 'logo', dur: 184, enter: 'fade', text: ''},
];

const OVER = {fade: 14, wipe: 24, none: 0};
const starts: number[] = [];
S.forEach((s, i) => starts.push(i === 0 ? 0 : starts[i - 1] + S[i - 1].dur - OVER[s.enter]));
export const TOTAL = starts[S.length - 1] + S[S.length - 1].dur;
export const TIMELINE = S.map((s, i) => ({start: starts[i], end: starts[i] + s.dur, text: s.text}));

const ease = Easing.bezier(0.45, 0, 0.55, 1);

const Words: React.FC<{text: string; size: number; delay: number; dur: number; stagger?: number}> = ({text, size, delay, dur, stagger = 8}) => {
  const f = useCurrentFrame();
  const tokens = text.split(' ').map((w) => ({hl: w.includes('*'), w: w.replace(/\*/g, '')}));
  const out = interpolate(f, [dur - 14, dur - 2], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `${size * 0.12}px ${size * 0.28}px`, opacity: out}}>
      {tokens.map((t, i) => {
        const st = delay + i * stagger;
        const p = interpolate(f, [st, st + 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
        const paint = interpolate(f, [st + 8, st + 26], [100, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
        const base: React.CSSProperties = {
          fontFamily: FONT, fontWeight: t.hl ? 800 : 600, fontSize: size, lineHeight: 1.15,
          opacity: p, transform: `translateY(${(1 - p) * 28}px) scale(${0.94 + p * 0.06})`, filter: `blur(${(1 - p) * 8}px)`,
          display: 'inline-block',
        };
        if (!t.hl) return <span key={i} style={{...base, color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,.55)'}}>{t.w}</span>;
        return (
          <span key={i} style={{position: 'relative', ...base}}>
            <span style={{color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,.55)'}}>{t.w}</span>
            <span style={{position: 'absolute', left: 0, top: 0, color: GOLD, clipPath: `inset(0 ${paint}% 0 0)`, textShadow: `0 0 28px rgba(232,181,77,.45)`}}>{t.w}</span>
          </span>
        );
      })}
    </div>
  );
};

const LabelPill: React.FC<{label: Label; dur: number}> = ({label, dur}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [4, 18, dur - 14, dur - 2], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const gold = label === 'SONRA';
  return (
    <div style={{position: 'absolute', top: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: p, transform: `translateY(${(1 - p) * -12}px)`}}>
      <div style={{
        fontFamily: CAPS, fontWeight: 800, fontSize: 34, letterSpacing: 8, padding: '14px 34px 14px 42px', borderRadius: 999,
        color: gold ? '#1a1306' : '#fff', background: gold ? GOLD : 'rgba(10,10,10,.45)',
        border: gold ? 'none' : '2px solid rgba(255,255,255,.35)', backdropFilter: 'blur(8px)',
      }}>{label}</div>
    </div>
  );
};

const Photo: React.FC<{s: Scene}> = ({s}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, s.dur], [0, 1], {extrapolateRight: 'clamp', easing: ease});
  const scale = s.s![0] + (s.s![1] - s.s![0]) * t;
  let clip: string | undefined;
  let opacity = 1;
  let line: number | null = null;
  if (s.enter === 'fade') opacity = interpolate(f, [0, OVER.fade], [0, 1], {extrapolateRight: 'clamp'});
  if (s.enter === 'wipe') {
    const w = interpolate(f, [0, OVER.wipe], [0, 100], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
    clip = `inset(0 ${100 - w}% 0 0)`;
    if (w > 0 && w < 100) line = w;
  }
  return (
    <AbsoluteFill style={{opacity}}>
      <AbsoluteFill style={{clipPath: clip, overflow: 'hidden', background: '#000'}}>
        <Img src={staticFile(`img/${s.img}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale})`, transformOrigin: `${s.o![0]}% ${s.o![1]}%`}} />
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.45) 100%)'}} />
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0) 55%, rgba(0,0,0,.78) 100%)'}} />
        {s.label && <LabelPill label={s.label} dur={s.dur} />}
        <Img src={staticFile('img/logo_badge.png')} style={{position: 'absolute', top: 130, left: 56, width: 116, height: 116, opacity: 0.9, filter: 'drop-shadow(0 6px 18px rgba(0,0,0,.5))'}} />
      </AbsoluteFill>
      {line !== null && (
        <div style={{position: 'absolute', top: 0, bottom: 0, left: `${line}%`, width: 6, marginLeft: -3, background: GOLD, boxShadow: `0 0 30px 6px rgba(232,181,77,.6)`}} />
      )}
    </AbsoluteFill>
  );
};

const Title: React.FC<{s: Scene}> = ({s}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, OVER.fade], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: o, background: 'radial-gradient(circle at 50% 50%, #1d1a14 0%, #070707 70%)', justifyContent: 'center', alignItems: 'center'}}>
      <div style={{padding: '0 80px'}}><Words text={s.text} size={110} delay={10} dur={s.dur} stagger={12} /></div>
    </AbsoluteFill>
  );
};

const CTA: React.FC<{s: Scene}> = ({s}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, OVER.fade], [0, 1], {extrapolateRight: 'clamp'});
  const bg = interpolate(f, [0, s.dur], [1.12, 1.0]);
  const line = interpolate(f, [30, 60], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const c = interpolate(f, [12, 34], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: o, background: '#070707'}}>
      <Img src={staticFile('img/a2_dehliz.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${bg})`, filter: 'blur(14px) brightness(.35)'}} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: '0 80px', gap: 50}}>
        <div style={{opacity: c, transform: `translateY(${(1 - c) * 20}px)`, textAlign: 'center', fontFamily: FONT}}>
          <Img src={staticFile('img/logo_badge.png')} style={{width: 300, height: 300, marginBottom: 40, filter: 'drop-shadow(0 10px 40px rgba(232,181,77,.25))'}} />
          <div style={{color: GOLD, fontWeight: 800, fontSize: 72, letterSpacing: 2, fontFamily: CAPS}}>MEH-İNŞAAT MMC</div>
          <div style={{width: `${line * 100}%`, height: 4, background: GOLD, borderRadius: 2, margin: '26px auto 0'}} />
          <div style={{color: '#fff', fontWeight: 500, fontSize: 40, marginTop: 18, opacity: 0.85, letterSpacing: 1}}>Təmir və tikinti xidmətləri</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Logo: React.FC<{s: Scene}> = ({s}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, OVER.fade], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: o, background: '#0c0d12', justifyContent: 'center', alignItems: 'center'}}>
      <div style={{width: 1080, height: 1080, WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%), linear-gradient(180deg, transparent 0%, #000 7%, #000 93%, transparent 100%)', WebkitMaskComposite: 'source-in', maskComposite: 'intersect'}}>
        <OffthreadVideo src={staticFile('img/logo_anim.mp4')} muted style={{width: 1080, height: 1080}} />
      </div>
    </AbsoluteFill>
  );
};

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const page = CAPTIONS.find((p) => f >= p.start && f < p.out);
  if (!page) return null;
  const fadeOut = interpolate(f, [page.out - 8, page.out], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 70, right: 70, bottom: 330, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px 22px', opacity: fadeOut}}>
      {page.words.map((wd, i) => {
        const hl = wd.w.includes('*');
        const w = wd.w.replace(/\*/g, '');
        const p = interpolate(f, [wd.f - 3, wd.f + 7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
        const paint = interpolate(f, [wd.f + 2, wd.f + 16], [100, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
        const base: React.CSSProperties = {
          fontFamily: FONT, fontWeight: hl ? 800 : 600, fontSize: 78, lineHeight: 1.15, display: 'inline-block',
          opacity: p, transform: `translateY(${(1 - p) * 24}px) scale(${0.94 + p * 0.06})`, filter: `blur(${(1 - p) * 6}px)`,
        };
        if (!hl) return <span key={i} style={{...base, color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,.6)'}}>{w}</span>;
        return (
          <span key={i} style={{position: 'relative', ...base}}>
            <span style={{color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,.6)'}}>{w}</span>
            <span style={{position: 'absolute', left: 0, top: 0, color: GOLD, clipPath: `inset(0 ${paint}% 0 0)`, textShadow: '0 0 28px rgba(232,181,77,.45)'}}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

export const TemirReklam: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {S.map((s, i) => (
      <Sequence key={i} from={starts[i]} durationInFrames={s.dur}>
        {s.kind === 'photo' ? <Photo s={s} /> : s.kind === 'title' ? <Title s={s} /> : s.kind === 'logo' ? <Logo s={s} /> : <CTA s={s} />}
      </Sequence>
    ))}
    <Captions />
  </AbsoluteFill>
);
