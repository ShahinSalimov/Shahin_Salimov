import React, {useMemo} from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {FontLoader, G, S} from './theme';
import T from './timing_c.json';

const cl = (x: number) => Math.min(1, Math.max(0, x));
const prog = (f: number, a: number, b: number) => cl((f - a) / (b - a));
const E = (x: number) => 1 - Math.pow(1 - x, 3);
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ORANGE = '#FF6A2B', CYAN = '#5EE6D6';

const Env: React.FC = () => {
  const {gl, scene} = useThree();
  useMemo(() => { const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; scene.environmentIntensity = 0.85; }, [gl, scene]);
  return null;
};
const Rig: React.FC<{cam: [number, number, number]; look: [number, number, number]}> = ({cam, look}) => {
  const {camera} = useThree(); camera.position.set(...cam); camera.lookAt(...look); return null;
};
const Floor: React.FC = () => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
    <planeGeometry args={[80, 80]} />
    <meshStandardMaterial color="#0a0b10" roughness={0.22} metalness={0.5} envMapIntensity={0.25} transparent opacity={0.82} />
  </mesh>
);
const Reflect: React.FC<{children: React.ReactNode}> = ({children}) => (<><group>{children}</group><group scale={[1, -1, 1]}>{children}</group></>);
const Stage: React.FC<{cam: [number, number, number]; look: [number, number, number]; children: React.ReactNode; warm?: number}> = ({cam, look, children, warm = 1}) => (
  <ThreeCanvas width={1080} height={1920} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1}} camera={{fov: 34, position: cam}} style={{position: 'absolute', inset: 0}}>
    <color attach="background" args={['#04050a']} />
    <fog attach="fog" args={['#04050a', 10, 30]} />
    <Env /><Rig cam={cam} look={look} />
    <ambientLight intensity={0.12} />
    <directionalLight position={[4, 7, 4]} intensity={2.4} color="#ffe9d2" />
    <pointLight position={[-4, 2.5, 3]} intensity={55} color={CYAN} distance={16} />
    <pointLight position={[4.5, 2, -2]} intensity={60 * warm} color={ORANGE} distance={16} />
    <Floor />
    {children}
  </ThreeCanvas>
);
const rbox = (w: number, h: number, d: number, r = 0.05) => new RoundedBoxGeometry(w, h, d, 4, r);
const Glass = (c = '#0c0d14') => <meshPhysicalMaterial color={c} metalness={0.7} roughness={0.1} clearcoat={1} clearcoatRoughness={0.05} envMapIntensity={1.2} />;

/* ───── overlay text ───── */
const Line: React.FC<{at: number; top: number; size: number; children: React.ReactNode; serif?: boolean; color?: string}> = ({at, top, size, children, serif, color = '#F4F1EA'}) => {
  const f = useCurrentFrame(); const p = E(prog(f, at, at + 22));
  return <div style={{position: 'absolute', left: 70, right: 70, top, textAlign: 'center', fontFamily: serif ? S : G, fontStyle: serif ? 'italic' : 'normal', fontWeight: 900, fontSize: size, letterSpacing: -2, color, opacity: p, transform: `translateY(${(1 - p) * 26}px)`, filter: `blur(${(1 - p) * 8}px)`, textShadow: '0 4px 30px rgba(0,0,0,.6)'}}>{children}</div>;
};
const Grade: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  const o = 1 - Math.min(prog(f, 0, 16), 1 - prog(f, len - 16, len));
  return <>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,.65))', pointerEvents: 'none'}} />
    <Img src={staticFile('noise.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.06, mixBlendMode: 'overlay', transform: `translate(${(f % 5) * 7}px, ${(f % 3) * 9}px)`}} />
    <AbsoluteFill style={{background: '#000', opacity: o}} />
  </>;
};

/* ───── C1: ring ───── */
const C1: React.FC = () => {
  const f = useCurrentFrame(), t = T.c1;
  const s = E(prog(f, t.ring, t.ring + 40)), z = 12 - 3.4 * prog(f, 0, 270);
  const ring = (
    <group position={[0, 1.7, 0]} scale={s}>
      <mesh rotation={[0, f / 90, 0]}><torusGeometry args={[1.5, 0.13, 64, 220]} /><meshPhysicalMaterial color="#dfe3ec" metalness={1} roughness={0.1} clearcoat={1} /></mesh>
      <mesh rotation={[1.2, f / 70, 0.4]}><torusGeometry args={[1.05, 0.045, 48, 200]} /><meshPhysicalMaterial color="#c8a36a" metalness={1} roughness={0.2} /></mesh>
      <mesh position={[Math.cos(f / 25) * 1.05, Math.sin(f / 25) * 0.4, Math.sin(f / 25) * 1.05]}><sphereGeometry args={[0.1, 32, 32]} /><meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={4} /></mesh>
    </group>
  );
  return <AbsoluteFill><Stage cam={[0.6, 1.8, z]} look={[0, 1.6, 0]}><Reflect>{ring}</Reflect></Stage>
    <Line at={t.lines[0]} top={1330} size={72}>Hər biznesin həyatında</Line>
    <Line at={t.lines[1]} top={1440} size={92} serif color={ORANGE}>bir dönüş nöqtəsi olur</Line><Grade len={270} /></AbsoluteFill>;
};
/* ───── C2: cube assembles ───── */
const CubeG = rbox(0.64, 0.64, 0.64, 0.07);
const C2: React.FC = () => {
  const f = useCurrentFrame(), t = T.c2;
  const open = E(prog(f, t.open, t.open + 30)), spin = f / 160;
  const cubes: React.ReactNode[] = [];
  let i = 0;
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++, i++) {
    const a = E(prog(f, t.cubeStart + i * t.cubeStep, t.cubeStart + i * t.cubeStep + t.cubeDur));
    const g = 0.69 + open * 0.16, d = (1 - a);
    cubes.push(<mesh key={i} geometry={CubeG} position={[x * g + (rnd(i) - 0.5) * 14 * d, y * g + 1.7 + (rnd(i + 40) + 0.2) * 9 * d, z * g + (rnd(i + 80) - 0.5) * 14 * d]} rotation={[d * 5 * rnd(i + 3), d * 5 * rnd(i + 9), 0]} scale={a > 0 ? 1 : 0}>{Glass()}</mesh>);
  }
  const body = (<group rotation={[0, spin, 0]}>{cubes}
    <mesh position={[0, 1.7, 0]}><sphereGeometry args={[0.55, 48, 48]} /><meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={open * 6} /></mesh></group>);
  return <AbsoluteFill><Stage cam={[3.4 - prog(f, 0, 270) * 1.4, 2.8, 14.5 - prog(f, 0, 270) * 2]} look={[0, 2.5, 0]}><Reflect>{body}</Reflect>
    <pointLight position={[0, 1.7, 0]} intensity={open * 80} color={ORANGE} distance={9} /></Stage>
    <Line at={t.year} top={190} size={260}>2027</Line>
    <Line at={t.sub} top={1420} size={72}>Oyunun qaydaları dəyişir</Line><Grade len={270} /></AbsoluteFill>;
};
/* ───── C3: three slabs ───── */
const SlabG = rbox(1.35, 3.6, 0.34, 0.06);
const C3: React.FC = () => {
  const f = useCurrentFrame(), t = T.c3;
  const names = ['Sayt', 'Sistem', 'AI video'], cols = [CYAN, '#8B7CFF', ORANGE];
  const slabs = [0, 1, 2].map((i) => {
    const r = E(prog(f, t.rise[i], t.rise[i] + 46));
    return <group key={i} position={[(i - 1) * 1.9, -2.2 + r * 4.0, 0.2 - Math.abs(i - 1) * 0.5]} rotation={[0, (1 - i) * 0.18 + Math.sin(f / 90 + i) * 0.04, 0]}>
      <mesh geometry={SlabG}>{Glass('#0d0e15')}</mesh>
      <mesh position={[0, -1.2, 0.18]}><boxGeometry args={[0.9, 0.06, 0.02]} /><meshStandardMaterial color={cols[i]} emissive={cols[i]} emissiveIntensity={r * 5} /></mesh>
    </group>;
  });
  const p = prog(f, 0, 300);
  return <AbsoluteFill><Stage cam={[Math.sin(p * 1.2 - 0.6) * 3, 2.6, 17 - p * 2.6]} look={[0, 1.3, 0]}><Reflect>{slabs}</Reflect></Stage>
    {names.map((n, i) => <div key={n} style={{position: 'absolute', left: 90 + i * 300, width: 300, top: 1330, textAlign: 'center', fontFamily: G, fontWeight: 900, fontSize: 56, color: cols[i], opacity: E(prog(f, t.labels[i], t.labels[i] + 20)), transform: `translateY(${(1 - E(prog(f, t.labels[i], t.labels[i] + 20))) * 20}px)`, textShadow: `0 0 30px ${cols[i]}88`}}>{n}</div>)}
    <Line at={190} top={1480} size={64} serif>bir zəncirdə birləşir</Line><Grade len={300} /></AbsoluteFill>;
};
/* ───── C4: pillar field ───── */
const PillarG = rbox(0.62, 1, 0.62, 0.05);
const C4: React.FC = () => {
  const f = useCurrentFrame(), t = T.c4;
  const rad = prog(f, t.start, t.end) * 9.5;
  const pillars: React.ReactNode[] = [];
  for (let gx = -4; gx <= 4; gx++) for (let gz = -4; gz <= 4; gz++) {
    const d = Math.hypot(gx, gz), i = (gx + 4) * 9 + gz + 4, a = E(cl((rad - d) / 1.6)), h = 0.15 + a * (0.5 + 2.4 * rnd(i)) * (1 - d / 9) + a * 0.5;
    const col = rnd(i + 5) > 0.6 ? ORANGE : CYAN, lit = a > 0.05;
    pillars.push(<group key={i} position={[gx * 0.9, 0, gz * 0.9 - 1]}>
      <mesh geometry={PillarG} position={[0, h / 2, 0]} scale={[1, h, 1]}>{Glass('#0e1018')}</mesh>
      <mesh position={[0, h + 0.01, 0]}><boxGeometry args={[0.5, 0.03, 0.5]} /><meshStandardMaterial color={col} emissive={col} emissiveIntensity={lit ? 3 * a : 0.1} /></mesh></group>);
  }
  const p = prog(f, 0, 300);
  return <AbsoluteFill><Stage cam={[-4 + p * 6, 4.6 - p * 0.8, 14 - p * 2.2]} look={[0, 0.4, -1]} warm={0.6}><Reflect>{pillars}</Reflect></Stage>
    <Line at={t.text} top={1380} size={80}>Biznesiniz</Line><Line at={t.text + 14} top={1490} size={92} serif color={CYAN}>24 saat işləyir</Line><Grade len={300} /></AbsoluteFill>;
};
/* ───── C5: sphere lands ───── */
const PedG = new THREE.CylinderGeometry(1.15, 1.25, 0.5, 96);
const C5: React.FC = () => {
  const f = useCurrentFrame(), t = T.c5;
  let y = 1.15;
  if (f < t.land) { const k = prog(f, 20, t.land); y = 1.15 + 6.5 * (1 - k * k); }
  else { for (const [i, b] of t.bounces.entries()) { const k = f - b; if (k >= 0 && k < 12) y = 1.15 + (0.45 / (i + 1)) * Math.sin((k / 12) * Math.PI); } }
  const ripples = t.ripples.map((r, i) => { const k = prog(f, r, r + 60); return k > 0 && k < 1 ? <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}><ringGeometry args={[0.5 + k * 7, 0.55 + k * 7 + 0.05, 128]} /><meshBasicMaterial color={ORANGE} transparent opacity={(1 - k) * 0.8} /></mesh> : null; });
  const obj = (<group>
    <mesh geometry={PedG} position={[0, 0.25, 0]}>{Glass('#0b0c12')}</mesh>
    <mesh position={[0, 0.52, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.8, 0.86, 96]} /><meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={3 + (f >= t.land ? 3 : 0)} /></mesh>
    <mesh position={[0, y + 0.2, 0]}><sphereGeometry args={[0.62, 96, 96]} /><meshPhysicalMaterial color="#e4e8f0" metalness={1} roughness={0.05} clearcoat={1} /></mesh></group>);
  const p = prog(f, 0, 300);
  return <AbsoluteFill><Stage cam={[Math.sin(p * 1.4) * 3.5, 3.2, 12.5 - p * 1.5]} look={[0, -0.2, 0]}><Reflect>{obj}</Reflect>{ripples}</Stage>
    <Line at={t.text} top={1380} size={80}>Müştəri</Line><Line at={t.text + 14} top={1490} size={92} serif color={ORANGE}>özü gəlir</Line><Grade len={300} /></AbsoluteFill>;
};
/* ───── C6: finale ───── */
const SlabBig = rbox(3.6, 0.5, 2.2, 0.08);
const C6: React.FC = () => {
  const f = useCurrentFrame(), t = T.c6;
  const glow = E(prog(f, t.glow, t.glow + 40)), sweep = prog(f, 40, 200);
  const btn = E(prog(f, t.btn, t.btn + 18)), press = prog(f, t.press, t.press + 4) * (1 - prog(f, t.release, t.release + 6));
  const obj = (<group>
    <mesh geometry={SlabBig} position={[0, 0.25, 0]}>{Glass('#0b0c12')}</mesh>
    <mesh position={[0, 0.51, 0.7]}><boxGeometry args={[2.8, 0.02, 0.05]} /><meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={glow * 5} /></mesh>
    <mesh position={[0, 1.55, 0]} rotation={[0, f / 100, 0]}><torusGeometry args={[0.9, 0.09, 64, 200]} /><meshPhysicalMaterial color="#dfe3ec" metalness={1} roughness={0.1} clearcoat={1} /></mesh>
    <mesh position={[0, 1.55, 0]}><sphereGeometry args={[0.32, 48, 48]} /><meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={glow * 5} /></mesh></group>);
  return <AbsoluteFill><Stage cam={[0, 3.2, 13.5 - prog(f, 0, 360) * 1.6]} look={[0, -0.5, 0]}><Reflect>{obj}</Reflect>
    <pointLight position={[-6 + sweep * 12, 3, 3]} intensity={70} color="#fff1dc" distance={14} /></Stage>
    <Line at={t.lines[0]} top={1280} size={72}>Sənin dönüş nöqtən</Line>
    <Line at={t.lines[1]} top={1380} size={96} serif color={ORANGE}>bu gün başlayır</Line>
    <Line at={t.lines[2]} top={1520} size={42} color="rgba(244,241,234,.7)">Şahin Səlimov · Sayt · Sistem · AI video</Line>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1620, display: 'flex', justifyContent: 'center', opacity: btn, transform: `scale(${(0.9 + 0.1 * btn) * (1 - press * 0.07)})`}}>
      <div style={{fontFamily: G, fontWeight: 900, fontSize: 60, color: '#fff', padding: '28px 90px', borderRadius: 999, background: `linear-gradient(${ORANGE}, #e0521a)`, boxShadow: press > 0.1 ? 'inset 0 8px 18px #0007' : `0 16px 50px ${ORANGE}88`}}>Mənə yazın</div></div>
    <Grade len={360} /></AbsoluteFill>;
};

const SC = [C1, C2, C3, C4, C5, C6], LEN = [270, 270, 300, 300, 300, 360];
export const Cgi: React.FC = () => (
  <AbsoluteFill style={{background: '#04050a'}}><FontLoader />
    {SC.map((C, i) => <Sequence key={i} from={T.scenes[i]} durationInFrames={LEN[i]} name={`C${i + 1}`}><C /></Sequence>)}
  </AbsoluteFill>
);
