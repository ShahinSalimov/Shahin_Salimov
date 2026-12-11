import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {Scene} from './kit';
import {S1, S2, S3, S4, S5, S6, S7, S8, S9} from './scenes';

const DURS = [120, 150, 90, 300, 300, 300, 240, 180, 120];
export const TOTAL = DURS.reduce((a, b) => a + b, 0); // 1800 kadr = 60 san @30fps
const OVERLAP = 18;
const COMPONENTS = [S1, S2, S3, S4, S5, S6, S7, S8, S9];

export const Ad: React.FC<{music?: boolean}> = ({music = true}) => {
  let start = 0;
  return (
    <AbsoluteFill style={{background: '#FFF4E0'}}>
      {COMPONENTS.map((Comp, i) => {
        const from = start;
        start += DURS[i];
        const dur = DURS[i] + (i < DURS.length - 1 ? OVERLAP : 0);
        return (
          <Scene key={i} from={from} dur={dur} reveal={i > 0}>
            <Comp />
          </Scene>
        );
      })}
      {music && <Audio src={staticFile('audio.mp3')} />}
    </AbsoluteFill>
  );
};
