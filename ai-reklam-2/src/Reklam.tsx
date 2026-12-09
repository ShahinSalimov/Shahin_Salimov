import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, FontLoader, tween} from './theme';
import {S1, S2, S3} from './scenesA';
import {S4, S5} from './scenesB';
import {S6, S7} from './scenesC';

const SCENES = [
  {from: 0, d: 150, el: <S1 />},
  {from: 150, d: 240, el: <S2 />},
  {from: 390, d: 270, el: <S3 />},
  {from: 660, d: 360, el: <S4 />},
  {from: 1020, d: 360, el: <S5 />},
  {from: 1380, d: 270, el: <S6 />},
  {from: 1650, d: 150, el: <S7 />},
];
const CUTS = [150, 390, 660, 1020, 1380, 1650];
const BLIND_COLORS = [C.ink, C.blue, C.cream, C.ink, C.blue, C.ink];

const Blinds: React.FC<{cut: number; color: string}> = ({cut, color}) => {
  const f = useCurrentFrame();
  if (f < cut - 15 || f > cut + 15) return null;
  const n = 8, h = 1920 / n;
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const inP = tween(f, cut - 14 + i, cut - 7 + i);
        const outP = tween(f, cut + i, cut + 7 + i);
        const covering = f < cut + i;
        return (
          <div key={i} style={{position: 'absolute', left: 0, width: 1080, top: i * h, height: h + 1, background: color,
            transform: `scaleX(${covering ? inP : 1 - outP})`, transformOrigin: covering ? 'left center' : 'right center'}} />
        );
      })}
    </>
  );
};

export const Reklam: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = tween(f, 1775, 1800, 0, 1, (n) => n);
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <FontLoader />
      <Audio src={staticFile('music.wav')} />
      {SCENES.map((s, i) => (
        <Sequence key={i} from={s.from} durationInFrames={s.d} name={`Scene ${i + 1}`}>{s.el}</Sequence>
      ))}
      <AbsoluteFill style={{opacity: 0.1, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
        <Img src={staticFile('noise.png')} style={{width: 1080, height: 1920, objectFit: 'cover'}} />
      </AbsoluteFill>
      {CUTS.map((c, i) => <Blinds key={c} cut={c} color={BLIND_COLORS[i]} />)}
      <AbsoluteFill style={{background: '#000', opacity: fadeOut}} />
    </AbsoluteFill>
  );
};
