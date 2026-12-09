import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';

const P = [
  ['#7C5CFF', '#3A1FB8', '#1E0F6B'], ['#2DE3C8', '#0E9C8A', '#06574D'], ['#FF8A3D', '#D9480F', '#7A2400'], ['#4DA3FF', '#1C5FD6', '#0B2F78'],
  ['#FF5C8A', '#C2185B', '#6B0A31'], ['#FFD43B', '#E09100', '#7A4D00'], ['#A78BFA', '#6D3FE0', '#2E1480'], ['#34D399', '#0F9D6B', '#075A3C'],
];
const Tile: React.FC<{i: number; children: React.ReactNode}> = ({i, children}) => {
  const [a, b, c] = P[i];
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'relative', width: 760, height: 760, transform: 'translateY(-20px)'}}>
        <div style={{position: 'absolute', left: 40, right: 40, bottom: -50, height: 70, borderRadius: '50%', background: '#000', opacity: 0.45, filter: 'blur(28px)'}} />
        <div style={{position: 'absolute', inset: 0, top: 36, borderRadius: 190, background: c}} />
        <div style={{position: 'absolute', inset: 0, top: 18, borderRadius: 190, background: b}} />
        <div style={{position: 'absolute', inset: 0, borderRadius: 190, background: `linear-gradient(150deg, ${a}, ${b})`, boxShadow: 'inset 0 10px 24px rgba(255,255,255,.55), inset 0 -14px 30px rgba(0,0,0,.28)', overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: -60, top: -140, width: 700, height: 360, borderRadius: '50%', background: 'linear-gradient(rgba(255,255,255,.5), rgba(255,255,255,0))', transform: 'rotate(-14deg)'}} />
          {children}
        </div>
      </div>
    </AbsoluteFill>
  );
};
const ext = (color: string, n = 18) => Array.from({length: n}, (_, k) => `${k * 0.9}px ${k * 1.3}px 0 ${color}`).join(',') + ', 0 40px 40px rgba(0,0,0,.35)';
const Center: React.FC<{children: React.ReactNode}> = ({children}) => <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</div>;
const svgShadow = 'drop-shadow(0 14px 0 rgba(0,0,0,.28)) drop-shadow(0 26px 22px rgba(0,0,0,.35))';

const icons: React.FC[] = [
  () => <Tile i={0}><Center><div style={{fontFamily: 'Mont, sans-serif', fontWeight: 900, fontSize: 250, color: '#fff', letterSpacing: -12, textShadow: ext('#2A1690')}}>{'</>'}</div></Center></Tile>,
  () => <Tile i={1}><Center><svg width={520} height={460} viewBox="0 0 520 460" style={{filter: svgShadow}}>
    <rect x="10" y="20" width="500" height="420" rx="46" fill="#0B1F24" /><rect x="10" y="20" width="500" height="80" rx="46" fill="#14363E" /><rect x="10" y="70" width="500" height="30" fill="#14363E" />
    {['#FF5F57', '#FEBC2E', '#28C840'].map((c, k) => <circle key={k} cx={56 + k * 44} cy={60} r={15} fill={c} />)}
    <polyline points="70,190 150,250 70,310" fill="none" stroke="#2DE3C8" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" /><rect x="190" y="300" width="150" height="24" rx="12" fill="#2DE3C8" /></svg></Center></Tile>,
  () => <Tile i={2}><Center><svg width={520} height={520} viewBox="0 0 520 520" style={{filter: svgShadow}}>
    {[0, 1, 2, 3].map((k) => <g key={k}><rect x={120 + k * 80} y="30" width="30" height="80" rx="8" fill="#FFE2CC" /><rect x={120 + k * 80} y="410" width="30" height="80" rx="8" fill="#FFE2CC" /><rect x="30" y={120 + k * 80} width="80" height="30" rx="8" fill="#FFE2CC" /><rect x="410" y={120 + k * 80} width="80" height="30" rx="8" fill="#FFE2CC" /></g>)}
    <rect x="95" y="95" width="330" height="330" rx="60" fill="#2B1608" /><rect x="115" y="115" width="290" height="290" rx="46" fill="#4A2810" />
    <text x="260" y="310" textAnchor="middle" fontFamily="Mont, sans-serif" fontWeight="900" fontSize="150" fill="#FFB27A">AI</text></svg></Center></Tile>,
  () => <Tile i={3}><Center><svg width={560} height={440} viewBox="0 0 560 440" style={{filter: svgShadow}}>
    <rect x="80" y="30" width="400" height="270" rx="30" fill="#0B1B3D" /><rect x="100" y="50" width="360" height="230" rx="16" fill="#12306E" />
    {[[130, 90, 140, '#7EC4FF'], [160, 130, 200, '#B7F5A8'], [160, 170, 120, '#FFD28A'], [130, 210, 180, '#7EC4FF']].map(([x, y, w, c], k) => <rect key={k} x={x as number} y={y as number} width={w as number} height="18" rx="9" fill={c as string} />)}
    <path d="M30 330h500l-30 60a20 20 0 01-18 12H78a20 20 0 01-18-12z" fill="#D5DDEB" /><rect x="220" y="332" width="120" height="14" rx="7" fill="#9AA7BF" /></svg></Center></Tile>,
  () => <Tile i={4}><Center><svg width={440} height={520} viewBox="0 0 440 520" style={{filter: svgShadow, transform: 'rotate(30deg)'}}>
    <path d="M220 20c80 60 110 150 90 270H130C110 170 140 80 220 20z" fill="#F4F1EA" /><path d="M220 20c80 60 110 150 90 270h-90z" fill="#D5CFC0" />
    <circle cx="220" cy="150" r="46" fill="#1C5FD6" /><circle cx="220" cy="150" r="30" fill="#7EC4FF" />
    <path d="M130 220L60 330l90-25zM310 220l70 110-90-25z" fill="#FF3D6E" /><path d="M170 290h100l-20 70h-60z" fill="#FFB020" /><path d="M190 360h60l-30 120z" fill="#FF6A2B" /></svg></Center></Tile>,
  () => <Tile i={5}><Center><svg width={520} height={520} viewBox="0 0 520 520" style={{filter: svgShadow}}>
    {Array.from({length: 8}, (_, k) => <rect key={k} x="225" y="20" width="70" height="120" rx="14" fill="#FFF3C4" transform={`rotate(${k * 45} 260 260)`} />)}
    <circle cx="260" cy="260" r="170" fill="#FFF3C4" /><circle cx="260" cy="260" r="80" fill="#E09100" /><circle cx="260" cy="260" r="52" fill="#FFD43B" /></svg></Center></Tile>,
  () => <Tile i={6}><Center><svg width={540} height={500} viewBox="0 0 540 500" style={{filter: svgShadow}}>
    <rect x="40" y="170" width="460" height="290" rx="34" fill="#1B1236" />
    <g transform="rotate(-12 60 150)"><rect x="40" y="70" width="460" height="86" rx="20" fill="#F4F1EA" />{[0, 1, 2, 3, 4].map((k) => <polygon key={k} points={`${70 + k * 90},70 ${120 + k * 90},70 ${90 + k * 90},156 ${40 + k * 90},156`} fill="#2B1B66" />)}</g>
    <polygon points="220,260 220,380 320,320" fill="#A78BFA" /></svg></Center></Tile>,
  () => <Tile i={7}><Center><svg width={500} height={500} viewBox="0 0 500 500" style={{filter: svgShadow}}>
    <circle cx="250" cy="250" r="220" fill="#E8FFF5" /><g fill="none" stroke="#0F9D6B" strokeWidth="18"><circle cx="250" cy="250" r="220" /><ellipse cx="250" cy="250" rx="95" ry="220" /><line x1="30" y1="250" x2="470" y2="250" /><path d="M60 150h380M60 350h380" /></g>
    <circle cx="370" cy="130" r="48" fill="#FF6A2B" /><path d="M355 130l12 12 22-26" fill="none" stroke="#fff" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" /></svg></Center></Tile>,
];
export const Icons3D: React.FC = () => { const f = useCurrentFrame(); const C = icons[f]; return <AbsoluteFill><C /></AbsoluteFill>; };
