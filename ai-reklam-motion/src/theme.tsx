import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill,
  Easing,
  delayRender,
  continueRender,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';

export const C = {
  bg: '#080B1A',
  bg2: '#0E1330',
  violet: '#7C5CFF',
  cyan: '#22D3EE',
  coral: '#FF5C7A',
  lime: '#B7F34A',
  white: '#FFFFFF',
  dim: 'rgba(255,255,255,0.62)',
  card: 'rgba(255,255,255,0.06)',
  line: 'rgba(255,255,255,0.12)',
};

export const FONT = "'Mont', 'Montserrat', sans-serif";
export const ease = Easing.bezier(0.16, 1, 0.3, 1);

export const tween = (
  frame: number,
  a: number,
  b: number,
  from = 0,
  to = 1,
  easing: (n: number) => number = ease,
) =>
  interpolate(frame, [a, b], [from, to], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });

const LATIN =
  'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const LATIN_EXT =
  'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';

const WEIGHTS = [500, 700, 800, 900];

const fontCss = WEIGHTS.map((w) =>
  [
    ['latin', LATIN],
    ['latin-ext', LATIN_EXT],
  ]
    .map(
      ([s, r]) =>
        `@font-face{font-family:'Mont';font-weight:${w};font-style:normal;src:url(${staticFile(
          `fonts/montserrat-${s}-${w}-normal.woff2`,
        )}) format('woff2');unicode-range:${r};}`,
    )
    .join('\n'),
).join('\n');

export const FontLoader: React.FC = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(
      WEIGHTS.flatMap((w) => [
        document.fonts.load(`${w} 40px Mont`, 'Aa'),
        document.fonts.load(`${w} 40px Mont`, 'əğışçöü'),
      ]),
    )
      .catch(() => undefined)
      .then(() => continueRender(handle));
  }, [handle]);
  return <style>{fontCss}</style>;
};

/** Animated dark background with moving glows + grid. */
export const Bg: React.FC<{accent?: string; accent2?: string}> = ({
  accent = C.violet,
  accent2 = C.cyan,
}) => {
  const f = useCurrentFrame();
  const x1 = 30 + Math.sin(f / 60) * 18;
  const y1 = 25 + Math.cos(f / 75) * 10;
  const x2 = 75 + Math.cos(f / 70) * 15;
  const y2 = 78 + Math.sin(f / 55) * 10;
  const gy = (f * 0.6) % 90;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(900px 900px at ${x1}% ${y1}%, ${accent}55, transparent 60%), radial-gradient(900px 900px at ${x2}% ${y2}%, ${accent2}38, transparent 60%)`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.045) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.045) 2px, transparent 2px)',
          backgroundSize: '90px 90px',
          backgroundPosition: `0px ${gy}px`,
          maskImage:
            'radial-gradient(ellipse at 50% 50%, black 30%, transparent 85%)',
          WebkitMaskImage:
            'radial-gradient(ellipse at 50% 50%, black 30%, transparent 85%)',
        }}
      />
    </AbsoluteFill>
  );
};

/** Masked slide-up text reveal. */
export const Reveal: React.FC<{
  children: React.ReactNode;
  at: number;
  size: number;
  weight?: number;
  color?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'center' | 'right';
}> = ({children, at, size, weight = 800, color = C.white, style, align = 'center'}) => {
  const f = useCurrentFrame();
  const p = tween(f, at, at + 20);
  return (
    <div
      style={{
        overflow: 'hidden',
        padding: `${size * 0.12}px ${size * 0.05}px`,
        textAlign: align,
        ...style,
      }}
    >
      <div
        style={{
          fontFamily: FONT,
          fontSize: size,
          fontWeight: weight,
          lineHeight: 1.08,
          color,
          transform: `translateY(${(1 - p) * 120}%) rotate(${(1 - p) * 4}deg)`,
          transformOrigin: 'left bottom',
          opacity: p > 0.01 ? 1 : 0,
          letterSpacing: -size * 0.015,
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const Chip: React.FC<{
  label: string;
  at: number;
  color?: string;
  size?: number;
}> = ({label, at, color = C.cyan, size = 38}) => {
  const f = useCurrentFrame();
  const p = tween(f, at, at + 18);
  return (
    <div
      style={{
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: size,
        color: C.white,
        padding: `${size * 0.4}px ${size * 0.9}px`,
        borderRadius: 999,
        border: `3px solid ${color}`,
        background: `${color}22`,
        transform: `scale(${0.6 + 0.4 * p}) translateY(${(1 - p) * 30}px)`,
        opacity: p,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </div>
  );
};
