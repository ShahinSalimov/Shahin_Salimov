import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, continueRender, delayRender, staticFile, useCurrentFrame, interpolate} from 'remotion';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/fraunces/600.css';
import {S1Hero, S2Status, S3Board, S4Cards} from './scenes1';
import {S5Menu, S6Buttons, S6bPlus, S7Pay, S8Logo} from './scenes2';
import {C} from './lib';

const SCENES: [number, number, React.FC][] = [
  [0, 120, S1Hero],
  [120, 120, S2Status],
  [240, 120, S3Board],
  [360, 150, S4Cards],
  [510, 120, S5Menu],
  [630, 90, S6Buttons],
  [720, 60, S6bPlus],
  [780, 150, S7Pay],
  [930, 120, S8Logo],
];
const CUTS = [120, 240, 360, 510, 630, 720, 780, 930];
const CLICKS = [260, 382, 430, 476, 680, 696, 712, 728, 742, 756, 770];
const POPS = [640, 656, 672, 930];

// Teal band wipe (like the reference's colour-band transitions)
const Wipe: React.FC<{color: string}> = ({color}) => {
  const f = useCurrentFrame();
  const y = interpolate(f, [0, 12], [-2200, 2200], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: -200, width: 1480, top: y, height: 1500, background: `radial-gradient(circle, rgba(255,255,255,.18) 1.2px, transparent 1.8px) 0 0/6px 6px, ${color}`, transform: 'rotate(-8deg)'}} />
    </AbsoluteFill>
  );
};

const Main: React.FC = () => {
  const [h] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    document.fonts.ready.then(() => Promise.all([
      document.fonts.load('600 40px Fraunces', 'Restopult ə'),
      document.fonts.load('500 40px Inter', 'Hazırlanır ə Ə ş ç ğ ö ü ₼'),
    ])).then(() => continueRender(h));
  }, [h]);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {SCENES.map(([from, dur, S], i) => (
        <Sequence key={i} from={from} durationInFrames={dur}><S /></Sequence>
      ))}
      <Sequence from={624} durationInFrames={14}><Wipe color={C.teal} /></Sequence>
      <Sequence from={774} durationInFrames={14}><Wipe color={C.orange} /></Sequence>
      <Audio src={staticFile('music.wav')} volume={0.9} />
      {CUTS.map((c) => <Sequence key={'w' + c} from={c - 6} durationInFrames={20}><Audio src={staticFile('whoosh.wav')} volume={0.35} /></Sequence>)}
      {CLICKS.map((c) => <Sequence key={'c' + c} from={c} durationInFrames={10}><Audio src={staticFile('click.wav')} volume={0.5} /></Sequence>)}
      {POPS.map((c) => <Sequence key={'p' + c} from={c} durationInFrames={10}><Audio src={staticFile('pop.wav')} volume={0.45} /></Sequence>)}
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => (
  <Composition id="Restopult" component={Main} durationInFrames={1050} fps={30} width={1080} height={1920} />
);
