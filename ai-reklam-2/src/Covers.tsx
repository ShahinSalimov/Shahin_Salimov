import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, FontLoader, G} from './theme';

type P = {f: string; a: string};
const SW = 9;
const common = {fill: 'none', strokeWidth: SW, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};

const Haqqimda: React.FC<P> = ({f, a}) => (
  <>
    <circle cx={100} cy={100} r={70} {...common} stroke={a} strokeDasharray="330 440" transform="rotate(-70 100 100)" />
    <circle cx={100} cy={100} r={86} fill="none" stroke={f} strokeOpacity={0.3} strokeWidth={2.5} />
    <circle cx={100 + 86 * Math.cos(0.9)} cy={100 + 86 * Math.sin(0.9)} r={6} fill={f} />
    <text x={100} y={122} textAnchor="middle" fontFamily={G} fontWeight={900} fontSize={66} fill={f} letterSpacing={-3}>AI</text>
  </>
);
const Reklam: React.FC<P> = ({f, a}) => (
  <>
    <rect x={58} y={18} width={84} height={164} rx={18} {...common} stroke={f} />
    <polygon points="88,78 88,122 124,100" fill={a} />
    <line x1={76} y1={160} x2={124} y2={160} {...common} stroke={f} strokeWidth={6} />
  </>
);
const Motion: React.FC<P> = ({f, a}) => (
  <>
    <path d="M30 160 C 85 160, 90 40, 170 40" {...common} stroke={f} />
    <line x1={30} y1={160} x2={70} y2={160} {...common} stroke={a} strokeWidth={5} />
    <line x1={170} y1={40} x2={125} y2={40} {...common} stroke={a} strokeWidth={5} />
    <circle cx={70} cy={160} r={7} fill={a} />
    <circle cx={125} cy={40} r={7} fill={a} />
    <rect x={20} y={150} width={20} height={20} fill={a} transform="rotate(45 30 160)" />
    <rect x={160} y={30} width={20} height={20} fill={a} transform="rotate(45 170 40)" />
  </>
);
const Sistem: React.FC<P> = ({f, a}) => (
  <>
    <rect x={30} y={110} width={30} height={55} rx={6} fill={f} />
    <rect x={85} y={70} width={30} height={95} rx={6} fill={a} />
    <rect x={140} y={30} width={30} height={135} rx={6} fill={f} />
    <line x1={20} y1={175} x2={180} y2={175} {...common} stroke={f} strokeWidth={6} />
  </>
);
const Veb: React.FC<P> = ({f, a}) => (
  <>
    <rect x={20} y={38} width={160} height={124} rx={16} {...common} stroke={f} />
    <line x1={20} y1={68} x2={180} y2={68} {...common} stroke={f} strokeWidth={6} />
    <circle cx={40} cy={53} r={4.5} fill={a} /><circle cx={55} cy={53} r={4.5} fill={a} />
    <rect x={38} y={86} width={58} height={54} rx={8} fill={a} />
    <line x1={110} y1={94} x2={160} y2={94} {...common} stroke={f} strokeWidth={6} />
    <line x1={110} y1={116} x2={150} y2={116} {...common} stroke={f} strokeWidth={6} />
  </>
);
const Proses: React.FC<P> = ({f, a}) => (
  <>
    <polyline points="40,150 80,95 125,115 165,48" {...common} stroke={f} strokeWidth={6} strokeDasharray="2 14" />
    <circle cx={40} cy={150} r={15} fill={f} /><circle cx={80} cy={95} r={15} fill={f} /><circle cx={125} cy={115} r={15} fill={f} />
    <circle cx={165} cy={48} r={22} fill={a} />
    <polyline points="154,48 162,57 177,38" {...common} stroke={C.ink} strokeWidth={7} />
  </>
);
const Chat: React.FC<P> = ({f, a}) => (
  <>
    <path d="M28 38 h92 a14 14 0 0 1 14 14 v36 a14 14 0 0 1 -14 14 h-58 l-24 20 v-20 h-10 a14 14 0 0 1 -14 -14 v-36 a14 14 0 0 1 14 -14 z" {...common} stroke={f} />
    <rect x={72} y={108} width={104} height={56} rx={16} fill={a} />
    <polygon points="150,160 168,184 138,160" fill={a} />
    <line x1={92} y1={136} x2={150} y2={136} {...common} stroke={C.cream} strokeWidth={6} />
    <circle cx={52} cy={70} r={5} fill={f} /><circle cx={76} cy={70} r={5} fill={f} /><circle cx={100} cy={70} r={5} fill={f} />
  </>
);
const Elaqe: React.FC<P> = ({f, a}) => (
  <>
    <path d="M26 98 L176 34 L142 168 L102 124 Z" {...common} stroke={f} />
    <line x1={102} y1={124} x2={176} y2={34} {...common} stroke={f} />
    <path d="M102 124 L98 158 L122 140 Z" fill={a} />
  </>
);

const covers: {bg: string; f: string; a: string; I: React.FC<P>; name: string}[] = [
  {bg: C.blue, f: C.cream, a: C.lime, I: Haqqimda, name: 'Haqqımda'},
  {bg: C.ink, f: C.cream, a: C.lime, I: Reklam, name: 'AI Reklam'},
  {bg: C.lime, f: C.ink, a: C.blue, I: Motion, name: 'Motion'},
  {bg: C.cream, f: C.ink, a: C.blue, I: Sistem, name: 'Sistem'},
  {bg: C.blue, f: C.cream, a: C.lime, I: Veb, name: 'Veb Sayt'},
  {bg: C.ink, f: C.cream, a: C.lime, I: Proses, name: 'Proses'},
  {bg: C.lime, f: C.ink, a: C.blue, I: Chat, name: 'Sifariş'},
  {bg: C.cream, f: C.ink, a: C.blue, I: Elaqe, name: 'Əlaqə'},
];

export const Covers: React.FC = () => {
  const i = useCurrentFrame();
  const c = covers[i];
  return (
    <AbsoluteFill style={{background: c.bg, alignItems: 'center', justifyContent: 'center'}}>
      <FontLoader />
      <svg width={560} height={560} viewBox="0 0 200 200" overflow="visible"><c.I f={c.f} a={c.a} /></svg>
    </AbsoluteFill>
  );
};
export const coverNames = covers.map((c) => c.name);
