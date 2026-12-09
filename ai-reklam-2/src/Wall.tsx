import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FontLoader, G} from './theme';

const Mark: React.FC<{c: string; size: number}> = ({c, size}) => (
  <div style={{fontFamily: G, fontWeight: 900, fontSize: size, letterSpacing: -size / 14, color: c, lineHeight: 1}}>{'</>'}</div>
);
export const Wall: React.FC = () => {
  const f = useCurrentFrame();
  const dark = f === 0;
  const bg = dark ? '#101116' : '#F4F1EA', ink = dark ? '#F4F1EA' : '#101116';
  return (
    <AbsoluteFill style={{background: bg}}>
      <FontLoader />
      <AbsoluteFill style={{background: dark
        ? 'radial-gradient(900px 900px at 85% 8%, rgba(139,124,255,.28), transparent 60%), radial-gradient(1000px 1000px at 10% 100%, rgba(255,106,43,.26), transparent 60%)'
        : 'radial-gradient(900px 900px at 85% 8%, rgba(139,124,255,.22), transparent 60%), radial-gradient(1000px 1000px at 10% 100%, rgba(255,106,43,.22), transparent 60%)'}} />
      <AbsoluteFill style={{backgroundImage: `radial-gradient(${dark ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.08)'} 2px, transparent 2px)`, backgroundSize: '56px 56px'}} />
      <div style={{position: 'absolute', right: 70, top: 260, opacity: dark ? 0.16 : 0.12}}><Mark c={ink} size={210} /></div>
      <div style={{position: 'absolute', left: 80, bottom: 150, width: 120, height: 10, borderRadius: 5, background: '#FF6A2B'}} />
      <div style={{position: 'absolute', left: 80, bottom: 80, fontFamily: G, fontWeight: 800, fontSize: 40, color: ink, opacity: 0.55, letterSpacing: 1}}>AI · SAYT · SİSTEM</div>
    </AbsoluteFill>
  );
};
