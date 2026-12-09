import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {FontLoader} from './theme';
import {A, tw} from './asmr1';
import {SceneS1, SceneS2} from './asmr1';
import {SceneS3, SceneS4, SceneS5, SceneS6, SceneS7, SceneS8} from './asmr2';
import timing from './timing.json';

const SC = [SceneS1, SceneS2, SceneS3, SceneS4, SceneS5, SceneS6, SceneS7, SceneS8];
const IRIS = 16;

const Iris: React.FC<{children: React.ReactNode; first: boolean}> = ({children, first}) => {
  const f = useCurrentFrame();
  const p = first ? 1 : tw(f, 0, IRIS, 0, 1, (n) => 1 - Math.pow(1 - n, 3));
  return <AbsoluteFill style={{clipPath: first || p >= 1 ? undefined : `circle(${p * 150}% at 50% 58%)`}}>{children}</AbsoluteFill>;
};

export const AiVideoReklam: React.FC = () => {
  const s = timing.scenes;
  return (
    <AbsoluteFill style={{background: A.bg}}>
      <FontLoader />
      {SC.map((C, i) => {
        const from = s[i], end = i < SC.length - 1 ? s[i + 1] : timing.end;
        const dur = end - from + (i < SC.length - 1 ? IRIS : 0);
        return <Sequence key={i} from={from} durationInFrames={dur} name={`Scene ${i + 1}`}><Iris first={i === 0}><C /></Iris></Sequence>;
      })}
    </AbsoluteFill>
  );
};
