import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, FontLoader, tween} from './theme';
import {SceneBrand, SceneHook, SceneVideo} from './scenes1';
import {SceneCta, SceneProcess, SceneSystem, SceneWeb} from './scenes2';

const SCENES = [
  {from: 0, d: 150, el: <SceneHook />},
  {from: 150, d: 210, el: <SceneBrand />},
  {from: 360, d: 360, el: <SceneVideo />},
  {from: 720, d: 360, el: <SceneSystem />},
  {from: 1080, d: 360, el: <SceneWeb />},
  {from: 1440, d: 210, el: <SceneProcess />},
  {from: 1650, d: 150, el: <SceneCta />},
];
const CUTS = [150, 360, 720, 1080, 1440, 1650];
const COLORS = [C.coral, C.violet, C.coral, C.cyan, C.lime, C.violet];

const Wipe: React.FC<{cut: number; color: string}> = ({cut, color}) => {
  const f = useCurrentFrame();
  const inP = tween(f, cut - 9, cut, 0, 1);
  const outP = tween(f, cut, cut + 10, 0, 1);
  const x = (inP - 1) * 1500 + outP * 1500;
  if (f < cut - 10 || f > cut + 11) return null;
  return (
    <div style={{position: 'absolute', top: -100, bottom: -100, left: -200, width: 1480, background: color, transform: `translateX(${x}px) skewX(-10deg)`}} />
  );
};

export const Reklam: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = tween(f, 1770, 1800, 0, 1, (n) => n);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <FontLoader />
      <Audio src={staticFile('music.wav')} />
      {SCENES.map((s, i) => (
        <Sequence key={i} from={s.from} durationInFrames={s.d} name={`Scene ${i + 1}`}>
          {s.el}
        </Sequence>
      ))}
      {CUTS.map((c, i) => <Wipe key={c} cut={c} color={COLORS[i]} />)}
      <AbsoluteFill style={{background: '#000', opacity: fadeOut}} />
    </AbsoluteFill>
  );
};
