import React, {useEffect, useState} from 'react';
import {Easing, delayRender, continueRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export const C = {
  blue: '#1F3BFF',
  cream: '#F5F0E6',
  ink: '#0B0B10',
  lime: '#D7FF3A',
  gray: '#CFC9BA',
};
export const G = "'Mont', sans-serif";
export const S = "'Serif', serif";
export const ease = Easing.bezier(0.16, 1, 0.3, 1);

export const tween = (f: number, a: number, b: number, from = 0, to = 1, e: (n: number) => number = ease) =>
  interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

export const useSlam = (at: number, damping = 11) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - at, fps, config: {damping, stiffness: 190, mass: 0.55}});
};

const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';
const face = (fam: string, w: number, style: string, file: string, range: string) =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${style};src:url(${staticFile('fonts/' + file)}) format('woff2');unicode-range:${range};}`;
const css = [700, 800, 900]
  .map((w) => face('Mont', w, 'normal', `montserrat-latin-${w}-normal.woff2`, LATIN) + face('Mont', w, 'normal', `montserrat-latin-ext-${w}-normal.woff2`, EXT))
  .join('') +
  face('Serif', 400, 'italic', 'instrument-serif-latin-400-italic.woff2', LATIN) +
  face('Serif', 400, 'italic', 'instrument-serif-latin-ext-400-italic.woff2', EXT);

export const FontLoader: React.FC = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([
      ...[700, 800, 900].flatMap((w) => [document.fonts.load(`${w} 40px Mont`, 'Aa'), document.fonts.load(`${w} 40px Mont`, 'əğışçöü')]),
      document.fonts.load('italic 400 40px Serif', 'Aa'),
      document.fonts.load('italic 400 40px Serif', 'əğışçöü'),
    ]).catch(() => undefined).then(() => continueRender(h));
  }, [h]);
  return <style>{css}</style>;
};

/** Slanted wipe reveal (editorial kinetic type). */
export const Slant: React.FC<{at: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, dur = 16, children, style}) => {
  const f = useCurrentFrame();
  const p = tween(f, at, at + dur);
  return (
    <div style={{clipPath: `polygon(0 0, ${p * 118}% 0, ${p * 118 - 18}% 100%, 0 100%)`, transform: `translateX(${(1 - p) * -50}px)`, ...style}}>
      {children}
    </div>
  );
};

export const T: React.FC<{size: number; color?: string; serif?: boolean; weight?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({size, color = C.ink, serif, weight = 900, children, style}) => (
  <div style={{fontFamily: serif ? S : G, fontStyle: serif ? 'italic' : 'normal', fontWeight: serif ? 400 : weight, fontSize: size, lineHeight: 1.02, color, letterSpacing: serif ? -size * 0.01 : -size * 0.03, ...style}}>
    {children}
  </div>
);
