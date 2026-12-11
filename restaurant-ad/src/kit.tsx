import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  random,
} from 'remotion';
import {loadFont} from '@remotion/fonts';

export const C = {
  cream: '#FFF4E0',
  tomato: '#FF4B3A',
  orange: '#FF8A1F',
  sun: '#FFC933',
  green: '#22C58B',
  teal: '#17B8D4',
  ink: '#2B1B17',
  purple: '#7C5CFF',
  pink: '#FF6FA3',
  white: '#FFFFFF',
};
export const FONT = 'Poppins, sans-serif';

const LATIN =
  'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
const EXT =
  'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF';

for (const w of ['500', '700', '800']) {
  loadFont({family: 'Poppins', url: staticFile(`poppins-latin-ext-${w}-normal.woff2`), weight: w, unicodeRange: EXT});
  loadFont({family: 'Poppins', url: staticFile(`poppins-latin-${w}-normal.woff2`), weight: w, unicodeRange: LATIN});
}

export const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

export const useP = (delay = 0, config: {damping?: number; stiffness?: number; mass?: number} = {damping: 13, stiffness: 130, mass: 0.8}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config});
};

export const ease = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.22, 1, 0.36, 1)});

/* ---------- layout helpers ---------- */

export const Pop: React.FC<{
  delay?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  dy?: number;
  dx?: number;
  from?: number;
  rot?: number;
}> = ({delay = 0, children, style, dy = 60, dx = 0, from = 0.7, rot = 0}) => {
  const p = useP(delay);
  const o = Math.min(1, Math.max(0, p * 2.2));
  return (
    <div
      style={{
        opacity: o,
        transform: `translate(${dx * (1 - p)}px, ${dy * (1 - p)}px) scale(${from + (1 - from) * p}) rotate(${rot * (1 - p)}deg)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Words: React.FC<{
  parts: [string, string][];
  size: number;
  delay?: number;
  align?: 'left' | 'center';
  weight?: number;
  lh?: number;
  style?: React.CSSProperties;
}> = ({parts, size, delay = 0, align = 'center', weight = 800, lh = 1.1, style}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words: {t: string; c: string}[] = [];
  parts.forEach(([txt, c]) => txt.split(' ').filter(Boolean).forEach((t) => words.push({t, c})));
  return (
    <div
      style={{
        fontFamily: FONT,
        fontWeight: weight,
        fontSize: size,
        lineHeight: lh,
        textAlign: align,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: align === 'center' ? 'center' : 'flex-start',
        columnGap: size * 0.26,
        ...style,
      }}
    >
      {words.map((w, i) => {
        const p = spring({frame: f - delay - i * 4, fps, config: {damping: 14, stiffness: 140, mass: 0.7}});
        return (
          <span key={i} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: size * 0.18, marginBottom: -size * 0.18}}>
            <span style={{display: 'inline-block', color: w.c, transform: `translateY(${(1 - p) * 115}%) rotate(${(1 - p) * 6}deg)`, opacity: Math.min(1, p * 3)}}>
              {w.t}
            </span>
          </span>
        );
      })}
    </div>
  );
};

export const Backdrop: React.FC<{a: string; b: string; dots?: string; blob?: string}> = ({a, b, dots = 'rgba(255,255,255,0.4)', blob = 'rgba(255,255,255,0.28)'}) => {
  const f = useCurrentFrame();
  const blobs = [
    {x: 150, y: 320, r: 340, s: 0.018, o: 0},
    {x: 930, y: 1000, r: 420, s: 0.014, o: 2},
    {x: 220, y: 1650, r: 380, s: 0.02, o: 4},
  ];
  return (
    <AbsoluteFill style={{background: `linear-gradient(160deg, ${a}, ${b})`}}>
      {blobs.map((bl, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: bl.x - bl.r / 2 + Math.sin(f * bl.s + bl.o) * 60,
            top: bl.y - bl.r / 2 + Math.cos(f * bl.s + bl.o) * 80,
            width: bl.r,
            height: bl.r,
            borderRadius: '50%',
            background: blob,
            filter: 'blur(6px)',
          }}
        />
      ))}
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${dots} 3px, transparent 3.5px)`,
          backgroundSize: '54px 54px',
          backgroundPosition: `${f * 0.6}px ${f * 0.4}px`,
        }}
      />
    </AbsoluteFill>
  );
};

export const Scene: React.FC<{from: number; dur: number; reveal?: boolean; children: React.ReactNode}> = ({from, dur, reveal = true, children}) => (
  <Sequence from={from} durationInFrames={dur}>
    <Reveal on={reveal}>{children}</Reveal>
  </Sequence>
);

const Reveal: React.FC<{on: boolean; children: React.ReactNode}> = ({on, children}) => {
  const f = useCurrentFrame();
  const r = on ? interpolate(f, [0, 18], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}) : 1;
  return <AbsoluteFill style={{clipPath: `circle(${r * 150}% at 50% 100%)`}}>{children}</AbsoluteFill>;
};

export const ServiceHeader: React.FC<{n: string; title: string; sub: string; color: string; textColor?: string}> = ({n, title, sub, color, textColor = C.ink}) => (
  <div style={{position: 'absolute', top: 96, left: 70, right: 70}}>
    <Pop delay={4} from={0.2} rot={-40} dy={0}>
      <div
        style={{
          width: 124,
          height: 124,
          borderRadius: 38,
          background: color,
          color: C.white,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 62,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: `0 16px 0 ${C.ink}22`,
        }}
      >
        {n}
      </div>
    </Pop>
    <div style={{marginTop: 26}}>
      <Words parts={[[title, textColor]]} size={92} delay={10} align="left" lh={1.05} />
    </div>
    <Pop delay={26} dy={30}>
      <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 40, lineHeight: 1.3, color: textColor, opacity: 0.82, marginTop: 14, maxWidth: 900}}>{sub}</div>
    </Pop>
  </div>
);

export const Card: React.FC<{style?: React.CSSProperties; children: React.ReactNode}> = ({style, children}) => (
  <div style={{background: C.white, borderRadius: 44, boxShadow: '0 22px 50px rgba(43,27,23,0.16)', ...style}}>{children}</div>
);

export const Confetti: React.FC<{start?: number; count?: number}> = ({start = 0, count = 60}) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  const cols = [C.tomato, C.sun, C.green, C.teal, C.purple, C.pink, C.orange];
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: count}).map((_, i) => {
        const a = random(`a${i}`) * Math.PI * 2;
        const v = 14 + random(`v${i}`) * 26;
        const t = f / 30;
        const x = 540 + Math.cos(a) * v * t * 30;
        const y = 1050 + Math.sin(a) * v * t * 30 + 900 * t * t * 0.9 - 260;
        const rot = random(`r${i}`) * 360 + f * (random(`s${i}`) * 14 - 7);
        const o = interpolate(f, [30, 70], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        const sz = 16 + random(`z${i}`) * 22;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: sz,
              height: sz * (i % 3 === 0 ? 1 : 0.5),
              borderRadius: i % 4 === 0 ? '50%' : 4,
              background: cols[i % cols.length],
              transform: `rotate(${rot}deg)`,
              opacity: o,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------- illustrations ---------- */

export const Pizza: React.FC<{s?: number}> = ({s = 300}) => (
  <svg viewBox="0 0 200 200" width={s} height={s}>
    <circle cx="100" cy="100" r="94" fill="#E58A2E" />
    <circle cx="100" cy="100" r="82" fill="#FFC933" />
    {[
      [100, 58], [62, 92], [138, 90], [84, 132], [122, 128], [100, 100], [58, 130], [146, 124],
    ].map(([x, y], i) => (
      <g key={i}>
        <circle cx={x} cy={y} r="14" fill="#E8392B" />
        <circle cx={x - 4} cy={y - 3} r="2.4" fill="#B5251B" />
        <circle cx={x + 4} cy={y + 4} r="2.4" fill="#B5251B" />
      </g>
    ))}
    {[
      [80, 70, -30], [124, 66, 40], [70, 112, 70], [132, 106, -50], [104, 142, 10],
    ].map(([x, y, r], i) => (
      <ellipse key={i} cx={x} cy={y} rx="9" ry="4.5" fill="#1FA568" transform={`rotate(${r} ${x} ${y})`} />
    ))}
    <path d="M100 100 L100 6 M100 100 L190 70 M100 100 L170 168 M100 100 L30 168 M100 100 L10 70" stroke="#E58A2E" strokeWidth="2.5" opacity="0.7" />
  </svg>
);

export const Burger: React.FC<{s?: number}> = ({s = 300}) => (
  <svg viewBox="0 0 200 200" width={s} height={s}>
    <path d="M22 92 Q22 28 100 28 Q178 28 178 92 Z" fill="#F4A340" />
    {[[70, 52], [100, 42], [130, 54], [86, 70], [118, 72]].map(([x, y], i) => (
      <ellipse key={i} cx={x} cy={y} rx="6" ry="3" fill="#FFF1D2" transform={`rotate(${i * 25 - 30} ${x} ${y})`} />
    ))}
    <path d="M18 92 Q34 108 50 94 Q66 108 82 94 Q98 108 114 94 Q130 108 146 94 Q162 108 182 92 L182 100 L18 100 Z" fill="#43C06B" />
    <rect x="24" y="100" width="152" height="16" rx="8" fill="#FF4B3A" />
    <path d="M22 116 L178 116 L160 138 L140 122 L120 138 L100 122 L80 138 L60 122 L40 138 Z" fill="#FFC933" />
    <rect x="22" y="128" width="156" height="24" rx="12" fill="#6B3A25" />
    <path d="M22 156 L178 156 Q178 184 150 184 L50 184 Q22 184 22 156 Z" fill="#F4A340" />
  </svg>
);

export const Cup: React.FC<{s?: number; steam?: boolean}> = ({s = 300, steam = true}) => {
  const f = useCurrentFrame();
  return (
    <svg viewBox="0 0 200 200" width={s} height={s}>
      {steam &&
        [70, 100, 130].map((x, i) => {
          const t = ((f * 1.6 + i * 22) % 70) / 70;
          return (
            <path
              key={i}
              d={`M${x} ${60 - t * 22} q -10 -12 0 -24 q 10 -12 0 -24`}
              stroke="#FFFFFF"
              strokeWidth="6"
              strokeLinecap="round"
              fill="none"
              opacity={Math.sin(t * Math.PI) * 0.9}
              transform={`translate(0 ${-t * 10})`}
            />
          );
        })}
      <ellipse cx="100" cy="176" rx="80" ry="12" fill="#2B1B1722" />
      <path d="M40 74 L160 74 L150 154 Q148 172 130 172 L70 172 Q52 172 50 154 Z" fill="#FFFFFF" />
      <path d="M160 92 Q196 92 192 122 Q188 148 154 146" stroke="#FFFFFF" strokeWidth="12" fill="none" strokeLinecap="round" />
      <path d="M44 74 L156 74 L154 92 L46 92 Z" fill="#7A4A32" />
      <rect x="62" y="110" width="76" height="12" rx="6" fill="#FF4B3A" />
    </svg>
  );
};

export const Spark: React.FC<{s?: number; c?: string}> = ({s = 60, c = '#FFFFFF'}) => (
  <svg viewBox="0 0 100 100" width={s} height={s}>
    <path d="M50 0 Q54 46 100 50 Q54 54 50 100 Q46 54 0 50 Q46 46 50 0Z" fill={c} />
  </svg>
);

export type IconName = 'x' | 'check' | 'bell' | 'chat' | 'chart' | 'globe' | 'play' | 'gear' | 'heart' | 'search' | 'cursor' | 'menu' | 'pot' | 'send';

export const Icon: React.FC<{n: IconName; s?: number; c?: string; sw?: number}> = ({n, s = 60, c = C.white, sw = 7}) => {
  const p = {fill: 'none', stroke: c, strokeWidth: sw, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <svg viewBox="0 0 64 64" width={s} height={s}>
      {n === 'x' && <path {...p} d="M16 16 L48 48 M48 16 L16 48" />}
      {n === 'check' && <path {...p} d="M14 34 L27 47 L50 18" />}
      {n === 'bell' && <path {...p} d="M16 44 Q22 38 22 26 Q22 14 32 14 Q42 14 42 26 Q42 38 48 44 Z M27 52 Q32 57 37 52" />}
      {n === 'chat' && <path {...p} d="M10 14 H54 V42 H30 L18 54 V42 H10 Z" />}
      {n === 'chart' && <path {...p} d="M12 50 V30 M26 50 V18 M40 50 V36 M54 50 V10" />}
      {n === 'globe' && (
        <g {...p}>
          <circle cx="32" cy="32" r="22" />
          <path d="M10 32 H54 M32 10 Q18 32 32 54 Q46 32 32 10" />
        </g>
      )}
      {n === 'play' && <path d="M22 14 L52 32 L22 50 Z" fill={c} stroke={c} strokeWidth={4} strokeLinejoin="round" />}
      {n === 'gear' && (
        <g {...p}>
          <circle cx="32" cy="32" r="9" />
          <path d="M32 6 V14 M32 50 V58 M6 32 H14 M50 32 H58 M14 14 L20 20 M44 44 L50 50 M50 14 L44 20 M20 44 L14 50" />
        </g>
      )}
      {n === 'heart' && <path d="M32 54 C6 36 8 14 22 14 C28 14 32 19 32 22 C32 19 36 14 42 14 C56 14 58 36 32 54Z" fill={c} stroke={c} strokeWidth={3} strokeLinejoin="round" />}
      {n === 'search' && (
        <g {...p}>
          <circle cx="27" cy="27" r="16" />
          <path d="M39 39 L54 54" />
        </g>
      )}
      {n === 'cursor' && <path d="M14 8 L14 50 L25 40 L33 58 L41 54 L33 37 L48 37 Z" fill={c} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />}
      {n === 'menu' && <path {...p} d="M12 20 H52 M12 32 H52 M12 44 H52" />}
      {n === 'pot' && <path {...p} d="M12 28 H52 V40 Q52 52 40 52 H24 Q12 52 12 40 Z M8 28 H56 M26 18 Q32 10 38 18" />}
      {n === 'send' && <path {...p} d="M8 30 L56 10 L44 54 L32 38 Z M32 38 L56 10" />}
    </svg>
  );
};

export const Phone: React.FC<{w?: number; h?: number; bg?: string; children: React.ReactNode; style?: React.CSSProperties}> = ({w = 600, h = 1180, bg = C.white, children, style}) => (
  <div style={{width: w, height: h, borderRadius: 78, background: C.ink, padding: 16, boxShadow: '0 40px 80px rgba(43,27,23,0.3)', position: 'relative', ...style}}>
    <div style={{width: '100%', height: '100%', borderRadius: 64, background: bg, overflow: 'hidden', position: 'relative'}}>
      {children}
      <div style={{position: 'absolute', top: 14, left: '50%', width: 150, height: 36, marginLeft: -75, borderRadius: 20, background: C.ink}} />
    </div>
  </div>
);
