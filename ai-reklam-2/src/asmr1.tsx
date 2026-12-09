import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FontLoader, G, S, ease} from './theme';
import timing from './timing.json';

export const A = {
  bg: '#121318', card: '#1E2029', card2: '#272A36', ink: '#F4F1EA', dim: 'rgba(244,241,234,.6)',
  orange: '#FF6A2B', cyan: '#5EE6D6', violet: '#8B7CFF', line: 'rgba(255,255,255,.08)',
};
export const NEU = '10px 10px 28px #0A0B0F, -8px -8px 22px #2B2E3B';
export const PRESSED = 'inset 6px 6px 14px #0A0B0F, inset -5px -5px 12px #2B2E3B';
export const tw = (f: number, a: number, b: number, from = 0, to = 1, e: (n: number) => number = ease) =>
  interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const useSpr = (at: number, damping = 12, stiffness = 170) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  return spring({frame: f - at, fps, config: {damping, stiffness, mass: 0.6}});
};

export const Bg: React.FC = () => {
  const f = useCurrentFrame();
  const x = 50 + Math.sin(f / 80) * 12, y = 30 + Math.cos(f / 95) * 8;
  return (
    <AbsoluteFill style={{background: A.bg}}>
      <AbsoluteFill style={{background: `radial-gradient(800px 800px at ${x}% ${y}%, ${A.violet}2e, transparent 60%), radial-gradient(900px 900px at ${100 - x}% 85%, ${A.orange}22, transparent 60%)`}} />
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(255,255,255,.05) 2px, transparent 2px)', backgroundSize: '48px 48px', maskImage: 'radial-gradient(ellipse at 50% 45%, black 25%, transparent 80%)', WebkitMaskImage: 'radial-gradient(ellipse at 50% 45%, black 25%, transparent 80%)'}} />
    </AbsoluteFill>
  );
};

/** Title block with mask reveal + light sweep (after-effects style "shine"). */
export const Title: React.FC<{kicker: string; lines: string[]; at?: number}> = ({kicker, lines, at = 0}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top: 205, left: 80, right: 80}}>
      <div style={{fontFamily: S, fontStyle: 'italic', fontSize: 50, color: A.orange, opacity: tw(f, at, at + 14), transform: `translateX(${(1 - tw(f, at, at + 14)) * -30}px)`}}>{kicker}</div>
      {lines.map((l, i) => {
        const p = tw(f, at + 6 + i * 7, at + 24 + i * 7);
        const sweep = tw(f, at + 20 + i * 7, at + 60 + i * 7, -50, 150, (n) => n);
        return (
          <div key={i} style={{overflow: 'hidden', paddingBottom: 6}}>
            <div style={{fontFamily: G, fontWeight: 900, fontSize: 100, lineHeight: 1.04, letterSpacing: -3, transform: `translateY(${(1 - p) * 110}%)`, opacity: p > 0.01 ? 1 : 0,
              backgroundImage: `linear-gradient(100deg, ${A.ink} ${sweep - 14}%, #fff ${sweep}%, ${A.ink} ${sweep + 14}%)`, WebkitBackgroundClip: 'text', color: 'transparent'}}>{l}</div>
          </div>
        );
      })}
    </div>
  );
};

export const Cursor: React.FC<{x: number; y: number; scale?: number}> = ({x, y, scale = 1}) => (
  <svg width={64} height={64} viewBox="0 0 24 24" style={{position: 'absolute', left: x, top: y, transform: `scale(${scale})`, transformOrigin: '0 0', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,.5))'}}>
    <path d="M3 2l16 9-7 2-3 7z" fill="#fff" stroke="#000" strokeWidth={1} />
  </svg>
);

/* ───── Keyboard ───── */
const ROWS = ['qüertyuiopöğ', 'asdfghjklıəş', 'zxcvbnmç'];
export const typedCount = (local: number, start: number, step: number, len: number) =>
  Math.max(0, Math.min(len, Math.floor((local - start) / step) + 1));
export const Keyboard: React.FC<{text: string; count: number; start: number; step: number; top: number}> = ({text, count, start, step, top}) => {
  const f = useCurrentFrame();
  const pressed: Record<string, number> = {};
  for (let i = 0; i < count; i++) {
    const ch = text[i].toLowerCase();
    const k = ch === ' ' ? ' ' : ch;
    const t0 = start + i * step;
    pressed[k] = Math.max(pressed[k] ?? 0, 1 - tw(f, t0, t0 + 9, 0, 1, (n) => n));
  }
  const Key: React.FC<{k: string; w?: number}> = ({k, w = 72}) => {
    const p = pressed[k] ?? 0;
    return (
      <div style={{width: w, height: 72, borderRadius: 16, background: p > 0 ? `linear-gradient(${A.orange}, #d9501a)` : A.card2, color: p > 0 ? '#fff' : A.dim, fontFamily: G, fontWeight: 800, fontSize: 30,
        display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateY(${p * 7}px)`, boxShadow: p > 0.1 ? `0 2px 6px #0007, 0 0 ${28 * p}px ${A.orange}aa` : '0 8px 0 #0C0D12, 0 12px 18px #0008'}}>
        {k.toUpperCase()}
      </div>
    );
  };
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
      {ROWS.map((r, i) => (
        <div key={i} style={{display: 'flex', gap: 10, marginLeft: i * 28}}>{r.split('').map((k) => <Key key={k} k={k} />)}</div>
      ))}
      <Key k=" " w={520} />
    </div>
  );
};

/* ───── S1: prompt typing (150f) ───── */
export const SceneS1: React.FC = () => {
  const f = useCurrentFrame();
  const t = timing.s1;
  const n = typedCount(f, t.typeStart, t.step, t.text.length);
  const caret = Math.floor(f / 8) % 2 === 0 || n < t.text.length;
  const press = tw(f, t.click, t.click + 4, 0, 1) * (1 - tw(f, t.click + 5, t.click + 12));
  const ripple = tw(f, t.click, t.click + 22);
  const card = useSpr(2);
  const spin = f > t.click + 6;
  return (
    <AbsoluteFill>
      <Bg />
      <Title kicker="Hər şey" lines={['bir cümlə ilə', 'başlayır']} />
      <div style={{position: 'absolute', left: 80, top: 560 + (1 - card) * 80, width: 920, height: 450, borderRadius: 44, background: A.card, boxShadow: NEU, opacity: card, padding: 40}}>
        <div style={{display: 'inline-block', background: `${A.orange}26`, color: A.orange, fontFamily: G, fontWeight: 800, fontSize: 28, padding: '8px 24px', borderRadius: 999}}>Prompt</div>
        <div style={{marginTop: 26, fontFamily: G, fontWeight: 700, fontSize: 54, lineHeight: 1.18, color: A.ink, letterSpacing: -1.5, minHeight: 190}}>
          {t.text.slice(0, n)}
          <span style={{display: 'inline-block', width: 6, height: 52, background: A.orange, marginLeft: 6, verticalAlign: 'middle', opacity: caret ? 1 : 0}} />
        </div>
        <div style={{position: 'absolute', right: 40, bottom: 34, display: 'flex', alignItems: 'center', gap: 26}}>
          {spin && <div style={{width: 46, height: 46, borderRadius: 23, border: `6px solid ${A.line}`, borderTopColor: A.orange, transform: `rotate(${f * 14}deg)`}} />}
          <div style={{position: 'relative', width: 250, height: 92, borderRadius: 46, background: `linear-gradient(${A.orange}, #e0521a)`, color: '#fff', fontFamily: G, fontWeight: 900, fontSize: 38, textAlign: 'center', lineHeight: '92px',
            transform: `scale(${1 - 0.06 * press})`, boxShadow: press > 0.1 ? `inset 0 6px 14px #0006` : `0 10px 24px ${A.orange}66`}}>
            Yarat
            {ripple > 0 && ripple < 1 && <div style={{position: 'absolute', left: 125 - 125 * ripple, top: 46 - 125 * ripple, width: 250 * ripple, height: 250 * ripple, borderRadius: '50%', border: '4px solid #fff', opacity: 1 - ripple}} />}
          </div>
        </div>
      </div>
      <Keyboard text={t.text} count={n} start={t.typeStart} step={t.step} top={1090} />
      {f >= t.enter - 2 && f < t.enter + 8 && <div style={{position: 'absolute', right: 80, top: 1500, fontFamily: G, fontWeight: 800, color: A.orange, fontSize: 28}}>↵ Enter</div>}
    </AbsoluteFill>
  );
};

/* ───── S2: variants grid (180f) ───── */
const THUMBS: [string, string, number, number][] = [
  ['#FF8A3D', '#5B2A86', 0.3, 0.62], ['#5EE6D6', '#1B2A6B', 0.7, 0.5], ['#FFC857', '#C2185B', 0.5, 0.7],
  ['#8B7CFF', '#12183A', 0.25, 0.45], ['#FF6A2B', '#1A1038', 0.5, 0.58], ['#7BE0AD', '#0E3B4F', 0.75, 0.66],
  ['#FF5C7A', '#2B1055', 0.4, 0.5], ['#F9D423', '#E65C00', 0.6, 0.6], ['#4FACFE', '#1C1B5E', 0.35, 0.55],
];
const Thumb: React.FC<{i: number; size: number}> = ({i, size}) => {
  const [c1, c2, sx, hy] = THUMBS[i];
  return (
    <div style={{width: size, height: size, borderRadius: size * 0.1, overflow: 'hidden', background: `linear-gradient(180deg, ${c1}, ${c2})`, position: 'relative'}}>
      <div style={{position: 'absolute', left: size * sx - size * 0.12, top: size * hy - size * 0.34, width: size * 0.24, height: size * 0.24, borderRadius: '50%', background: '#fff', opacity: 0.9, boxShadow: `0 0 ${size * 0.15}px #fff8`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: size * hy, bottom: 0, background: `linear-gradient(${c2}, #000a)`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: size * hy, height: 3, background: '#fff6'}} />
    </div>
  );
};
export const SceneS2: React.FC = () => {
  const f = useCurrentFrame();
  const t = timing.s2;
  const exp = tw(f, t.expand, t.land);
  const sel = 4;
  const cx = 540, cy = 1030, pitch = 315;
  const curP = tw(f, 85, t.click, 0, 1);
  const px = 330 + (cx - 330) * curP + 90, py = 1480 + (cy - 1480) * curP + 90;
  return (
    <AbsoluteFill>
      <Bg />
      <Title kicker="AI" lines={['variantlar', 'yaradır']} />
      {THUMBS.map((_, i) => {
        const p = tw(f, t.tileStart + i * t.tileStep, t.tileStart + i * t.tileStep + 14, 0, 1, (n) => 1 - Math.pow(1 - n, 3));
        const over = 1 + 0.12 * Math.sin(p * Math.PI);
        const col = i % 3, row = Math.floor(i / 3);
        const isSel = i === sel;
        const dim = isSel ? 1 : 1 - exp;
        const sc = isSel ? 1 + exp * 1.9 : 1;
        return (
          <div key={i} style={{position: 'absolute', left: cx - 145 + (col - 1) * pitch, top: cy - 145 + (row - 1) * pitch, width: 290, height: 290, transform: `scale(${p * over * sc})`, opacity: p * dim, zIndex: isSel ? 5 : 1,
            boxShadow: isSel && f >= t.click ? `0 0 0 6px ${A.orange}, 0 20px 60px #000a` : '0 14px 30px #0008', borderRadius: 29}}>
            <Thumb i={i} size={290} />
          </div>
        );
      })}
      {f >= 85 && f < t.expand + 6 && <Cursor x={px} y={py} scale={f >= t.click && f < t.click + 5 ? 0.85 : 1} />}
      {f >= t.land && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1580, textAlign: 'center', zIndex: 9, opacity: tw(f, t.land, t.land + 10)}}>
          <span style={{background: A.orange, color: '#fff', fontFamily: G, fontWeight: 800, fontSize: 38, padding: '14px 40px', borderRadius: 999}}>Seçilmiş variant ✓</span>
        </div>
      )}
    </AbsoluteFill>
  );
};
