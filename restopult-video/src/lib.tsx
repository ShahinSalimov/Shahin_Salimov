import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export const C = {
  bg: '#ECEBE7',
  white: '#FBFBF9',
  orange: '#F0602E',
  orangeD: '#C8461C',
  red: '#E0453A',
  teal: '#1EA696',
  tealD: '#137A6E',
  tealL: '#9FDCD3',
  yellow: '#F4B73A',
  blue: '#3F72E0',
  green: '#3BB273',
  purple: '#8A63D2',
  ink: '#22252A',
  gray: '#8B8F96',
  copper: '#C87A4F',
};

export const SANS = 'Inter, sans-serif';
export const SERIF = 'Fraunces, serif';

const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const ease = (f: number, a: number, b: number, from = 0, to = 1, e = EASE) =>
  interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const lin = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export const useSpring = (delay: number, cfg: {damping?: number; stiffness?: number; mass?: number} = {}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config: {damping: 14, stiffness: 120, mass: 1, ...cfg}});
};

// ---------- Camera (3D stage) ----------
export const Cam: React.FC<{
  rx?: number; ry?: number; rz?: number; x?: number; y?: number; z?: number; persp?: number; children: React.ReactNode;
}> = ({rx = 0, ry = 0, rz = 0, x = 0, y = 0, z = 0, persp = 2400, children}) => (
  <AbsoluteFill style={{perspective: persp, perspectiveOrigin: '50% 50%'}}>
    <div
      style={{
        position: 'absolute', left: '50%', top: '50%', width: 0, height: 0,
        transformStyle: 'preserve-3d',
        transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`,
      }}
    >
      {children}
    </div>
  </AbsoluteFill>
);

export const G: React.FC<{x?: number; y?: number; z?: number; rx?: number; ry?: number; rz?: number; s?: number; children: React.ReactNode}> = ({x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, transformStyle: 'preserve-3d', transform: `translate3d(${x}px,${y}px,${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`}}>
    {children}
  </div>
);

// ---------- Edge textures ----------
export const dots = (base: string, dot = 'rgba(255,255,255,.38)', size = 7) =>
  `radial-gradient(circle, ${dot} 1.2px, transparent 1.8px) 0 0/${size}px ${size}px, ${base}`;
export const waves = (base: string, line = 'rgba(255,255,255,.55)') =>
  `repeating-radial-gradient(circle at 20% 120%, transparent 0 14px, ${line} 15px 17px, transparent 18px 30px), ${base}`;

export type Layer = {bg: string; t: number; glow?: string};

// ---------- Slab: extruded rounded rectangle (real 3D slices) ----------
export const Slab: React.FC<{
  x?: number; y?: number; z?: number; w: number; h: number; r?: number;
  layers: Layer[]; top?: string; rx?: number; ry?: number; rz?: number;
  shadow?: number; shadowDist?: number; children?: React.ReactNode; topStyle?: React.CSSProperties; squash?: number;
}> = ({x = 0, y = 0, z = 0, w, h, r = 30, layers, top = C.white, rx = 0, ry = 0, rz = 0, shadow = 0.22, shadowDist = 0, children, topStyle, squash = 1}) => {
  const slices: {z: number; bg: string; glow?: string}[] = [];
  let acc = 0;
  for (const L of layers) {
    const step = 2.2;
    const t = L.t * squash;
    for (let i = 0; i < t; i += step) {
      slices.push({z: acc + i, bg: L.bg, glow: L.glow});
    }
    acc += t;
  }
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transformStyle: 'preserve-3d', transform: `translateZ(${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`}}>
      {shadow > 0 ? (
        <div style={{position: 'absolute', inset: 0, borderRadius: r, background: 'rgba(40,30,20,1)', opacity: shadow, filter: `blur(${18 + shadowDist * 0.25}px)`, transform: `translate3d(${22 + shadowDist * 0.35}px, ${30 + shadowDist * 0.45}px, ${-acc - shadowDist}px)`}} />
      ) : null}
      {slices.reverse().map((s, i) => (
        <div key={i} style={{position: 'absolute', inset: 0, borderRadius: r, background: s.bg, transform: `translateZ(${-s.z}px)`, boxShadow: s.glow ? `0 0 18px ${s.glow}` : undefined}} />
      ))}
      <div style={{position: 'absolute', inset: 0, borderRadius: r, background: top, transform: 'translateZ(0.6px)', overflow: 'hidden', boxShadow: 'inset 0 3px 0 rgba(255,255,255,.95), inset 0 -3px 10px rgba(0,0,0,.05)', ...topStyle}}>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(255,255,255,.55) 0%, rgba(255,255,255,0) 45%, rgba(0,0,0,.035) 100%)'}} />
        {children}
      </div>
    </div>
  );
};

// ---------- Floor plane ----------
export const Floor: React.FC<{w?: number; h?: number; z?: number; bg?: string; x?: number; y?: number}> = ({w = 6000, h = 6000, z = -2, bg = C.bg, x = 0, y = 0}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, background: bg, transform: `translateZ(${z}px)`}} />
);

// ---------- Ambience: window-blind light, warm grade, tilt-shift, grain ----------
export const Ambience: React.FC<{blur?: number; shadow?: number; seed?: number}> = ({blur = 7, shadow = 0.22, seed = 0}) => {
  const f = useCurrentFrame();
  const drift = (f + seed * 40) * 0.6;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* window blinds + leaves shadow */}
      <AbsoluteFill style={{mixBlendMode: 'multiply', opacity: shadow * 0.6}}>
        <div style={{position: 'absolute', left: -800, top: -900, width: 2800, height: 3800, transform: `rotate(-28deg) translateX(${drift}px)`, filter: 'blur(40px)',
          background: 'repeating-linear-gradient(90deg, rgba(70,55,40,.0) 0 260px, rgba(70,55,40,.9) 260px 360px)'}} />
        <div style={{position: 'absolute', right: -200, top: -150, width: 900, height: 700, transform: `translateX(${-drift * 0.4}px) rotate(15deg)`, filter: 'blur(34px)',
          background: 'radial-gradient(ellipse 120px 60px at 30% 40%, rgba(60,50,40,.9), transparent), radial-gradient(ellipse 160px 70px at 60% 60%, rgba(60,50,40,.8), transparent), radial-gradient(ellipse 90px 50px at 70% 25%, rgba(60,50,40,.9), transparent)'}} />
      </AbsoluteFill>
      {/* warm sun grade */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 60% at 80% 10%, rgba(255,214,170,.22), transparent 60%)', mixBlendMode: 'screen'}} />
      {/* tilt shift DOF */}
      {blur > 0 ? (
        <>
          <AbsoluteFill style={{backdropFilter: `blur(${blur}px)`, WebkitMaskImage: 'linear-gradient(180deg, #000 0%, transparent 24%, transparent 72%, #000 100%)', maskImage: 'linear-gradient(180deg, #000 0%, transparent 24%, transparent 72%, #000 100%)'}} />
        </>
      ) : null}
      {/* vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 75% at 50% 50%, transparent 60%, rgba(30,25,20,.22) 100%)'}} />
    </AbsoluteFill>
  );
};

// ---------- Icons (stroke, lucide-like) ----------
export const Icon: React.FC<{name: string; size?: number; color?: string; sw?: number}> = ({name, size = 80, color = C.teal, sw = 2}) => {
  const p: Record<string, React.ReactNode> = {
    phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />,
    printer: <><path d="M6 9V2h12v7" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></>,
    bell: <><path d="M3 18h18" /><path d="M5 18a7 7 0 0 1 14 0" /><path d="M12 8V6" /><path d="M10 6h4" /><path d="M2 21h20" /></>,
    plus: <><path d="M12 7v10M7 12h10" /></>,
    folderPlus: <><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" /><path d="M12 10v6M9 13h6" /></>,
    check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
    bag: <><path d="M6 7h12l1 13H5L6 7z" /><path d="M9 7a3 3 0 0 1 6 0" /></>,
    cloche: <><path d="M3 18h18" /><path d="M4 18a8 8 0 0 1 16 0" /><circle cx="12" cy="8.5" r="1.2" /><path d="M2 21h20" /></>,
    chef: <><path d="M6 13.9A4 4 0 1 1 8.5 6a4 4 0 0 1 7 0A4 4 0 1 1 18 13.9V20H6z" /><path d="M6 17h12" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></>,
    chart: <><path d="M3 3v18h18" /><path d="M7 15l4-5 3 3 5-7" /></>,
    table: <><rect x="3" y="4" width="18" height="6" rx="1" /><path d="M6 10v10M18 10v10" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
      {p[name]}
    </svg>
  );
};

// ---------- Copper manat symbol (extruded) ----------
const ManatPath: React.FC<{stroke: string; sw?: number}> = ({stroke, sw = 15}) => (
  <g fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="butt">
    <path d="M18 96 V60 A32 32 0 0 1 82 60 V96" />
    <path d="M50 8 V96" />
  </g>
);
export const CopperManat: React.FC<{size?: number; depth?: number}> = ({size = 220, depth = 26}) => {
  const n = Math.round(depth / 2);
  return (
    <div style={{position: 'relative', width: size, height: size, transformStyle: 'preserve-3d'}}>
      {Array.from({length: n}).map((_, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 100 104" style={{position: 'absolute', inset: 0, transform: `translateZ(${-i * 2}px)`}}>
          <ManatPath stroke={i === n - 1 ? '#5a2e18' : `hsl(22, 48%, ${34 + (i % 3) * 4}%)`} />
        </svg>
      ))}
      <svg width={size} height={size} viewBox="0 0 100 104" style={{position: 'absolute', inset: 0, transform: 'translateZ(0.8px)'}}>
        <defs>
          <linearGradient id="cop" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFE0C6" />
            <stop offset="0.35" stopColor="#E59B6D" />
            <stop offset="0.6" stopColor="#B9653C" />
            <stop offset="0.85" stopColor="#F1BC95" />
            <stop offset="1" stopColor="#9A4E2B" />
          </linearGradient>
        </defs>
        <ManatPath stroke="url(#cop)" />
      </svg>
    </div>
  );
};

// ---------- Copper roller (cylinder) ----------
export const Roller: React.FC<{w: number; d?: number; color?: 'copper' | 'orange' | 'teal'}> = ({w, d = 34, color = 'copper'}) => {
  const g = {
    copper: 'linear-gradient(180deg, #6e3519 0%, #F7C9A6 28%, #D98A5C 48%, #A9552E 72%, #5b2a12 100%)',
    orange: 'linear-gradient(180deg, #9b3412 0%, #FFB08D 26%, #F0602E 52%, #C8461C 78%, #7d2809 100%)',
    teal: 'linear-gradient(180deg, #0b4f47 0%, #A8EDE3 26%, #1EA696 52%, #137A6E 78%, #08443d 100%)',
  }[color];
  return (
    <div style={{width: w, height: d, borderRadius: d / 2, background: g, boxShadow: '0 14px 18px rgba(60,30,10,.28)', position: 'relative'}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: d / 2, background: 'repeating-linear-gradient(90deg, rgba(255,255,255,.07) 0 2px, transparent 2px 5px)'}} />
    </div>
  );
};

// ---------- Toggle ----------
export const Toggle: React.FC<{on: number; w?: number}> = ({on, w = 120}) => {
  const h = w * 0.5;
  return (
    <div style={{width: w, height: h, borderRadius: h, background: `linear-gradient(90deg, ${C.teal} ${on * 100}%, #d9dbdc ${on * 100}%)`, boxShadow: 'inset 0 3px 6px rgba(0,0,0,.2)', position: 'relative'}}>
      <div style={{position: 'absolute', top: 5, left: 5 + on * (w - h), width: h - 10, height: h - 10, borderRadius: '50%', background: 'linear-gradient(180deg,#fff,#e8e8e8)', boxShadow: '0 4px 8px rgba(0,0,0,.25)'}} />
    </div>
  );
};

export const Dot: React.FC<{color: string; size?: number}> = ({color, size = 26}) => (
  <div style={{width: size, height: size, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,.7), ${color} 45%)`, boxShadow: `0 0 12px ${color}88`, flexShrink: 0}} />
);
