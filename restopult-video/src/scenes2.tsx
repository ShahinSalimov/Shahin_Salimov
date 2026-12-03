import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, spring} from 'remotion';
import {Ambience, C, Cam, CopperManat, Dot, Floor, G, Icon, Roller, SANS, SERIF, Slab, dots, ease, lin, useSpring, waves} from './lib';

const T = (s: React.CSSProperties): React.CSSProperties => ({fontFamily: SANS, color: C.ink, ...s});

// ============ S5: menu items stack (17-21s, 120f) ============
const MENU = [
  {n: 'Lülə kabab', p: '14.00', e: C.yellow},
  {n: 'Toyuq plov', p: '11.50', e: C.orange},
  {n: 'Yarpaq dolması', p: '9.00', e: C.orange},
  {n: 'Qutab dəsti', p: '6.50', e: C.red},
  {n: 'Mərci şorbası', p: '5.00', e: C.red},
  {n: 'Şəkərbura', p: '4.00', e: C.orange},
  {n: 'Çay dəsti', p: '7.00', e: C.yellow},
  {n: 'Ayran', p: '2.50', e: C.orange},
];
export const S5Menu: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const macro = ease(f, 70, 118);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam rx={48 - macro * 6} rz={-15 + macro * 3} y={-60 + f * 1.6 + macro * 380} x={100 + macro * 160} z={260 + macro * 900} persp={2000}>
        <Floor z={-30} />
        <div style={{position: 'absolute', left: -560, top: -900, width: 1100, height: 2000, transform: 'translateZ(-28px)', borderRadius: 30, background: '#f6f5f2', boxShadow: `inset 8px 0 0 ${C.orange}`}} />
        {MENU.map((m, i) => {
          const d = 2 + i * 6;
          const s = spring({frame: f - d, fps, config: {damping: 13, stiffness: 90}});
          const z = (1 - s) * 520;
          const flutter = (1 - s) * (i % 2 ? 40 : -35);
          const y = -680 + i * 158;
          return (
            <G key={i} x={-30 + i * 22} y={y} z={z} rx={flutter} rz={(1 - s) * (i % 2 ? 8 : -6)}>
              <Slab x={0} y={0} w={920} h={130} r={22} rz={0} shadow={0.14} shadowDist={z}
                layers={[{bg: '#f1f0ed', t: 5}, {bg: m.e, t: 4, glow: m.e + '99'}, {bg: 'rgba(240,238,234,.9)', t: 14}, {bg: m.e, t: 3}]}>
                <div style={T({position: 'absolute', left: 50, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontSize: 58, fontWeight: 500, letterSpacing: -1})}>{m.n}</div>
                <div style={T({position: 'absolute', right: 50, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontSize: 44, fontWeight: 600, color: C.orange})}>{m.p} ₼</div>
              </Slab>
            </G>
          );
        })}
      </Cam>
      <Ambience blur={6 + macro * 8} shadow={0.26} seed={4} />
    </AbsoluteFill>
  );
};

// ============ S6: icon buttons rising from a tray (21-26s, 150f) ============
const BTNS = [
  {icon: 'phone', label: 'Rezerv', d: 10},
  {icon: 'printer', label: 'Çek', d: 26},
  {icon: 'bell', label: 'Mətbəx', d: 42},
];
const IconButton: React.FC<{icon: string; label: string; d: number; y: number}> = ({icon, label, d, y}) => {
  const f = useCurrentFrame();
  const s = useSpring(d, {damping: 11, stiffness: 140});
  const press = ease(f, d + 40, d + 45) - ease(f, d + 46, d + 56);
  const z = -60 + s * 80 - press * 16;
  const roll = useSpring(d - 6, {damping: 15});
  return (
    <G x={0} y={y}>
      {/* socket */}
      <div style={{position: 'absolute', left: -150, top: -130, width: 300, height: 260, borderRadius: 70, background: '#e9e8e4', boxShadow: 'inset 0 10px 22px rgba(0,0,0,.18)', transform: 'translateZ(1px)'}} />
      <Slab x={0} y={0} z={z} w={280} h={240} r={66} shadow={0.18} shadowDist={Math.max(0, z)} squash={1 - press * 0.4}
        layers={[{bg: '#f3f1ee', t: 10}, {bg: C.orange, t: 4}, {bg: dots(C.copper, 'rgba(255,230,210,.5)'), t: 14}, {bg: '#9a5531', t: 4}]}>
        <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4}}>
          <Icon name={icon} size={110} color={C.teal} sw={1.8} />
          <span style={T({fontSize: 26, fontWeight: 600, color: C.tealD, letterSpacing: 1})}>{label}</span>
        </div>
      </Slab>
      <G x={-150} y={-170} z={z + 40}>
        <div style={{transform: `scaleX(${roll})`, transformOrigin: '20% 50%'}}>
          <Roller w={220} d={30} />
        </div>
      </G>
    </G>
  );
};
export const S6Buttons: React.FC = () => {
  const f = useCurrentFrame();
  const camY = ease(f, 0, 90, 160, -120);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam rx={24} rz={-2} ry={-4} y={camY} z={350} persp={2000}>
        <Floor z={-60} bg="#efeeeb" />
        <div style={{position: 'absolute', left: -1500, top: -1500, width: 3000, height: 480, transform: 'translateZ(-58px)', background: dots(C.teal, 'rgba(255,255,255,.2)', 5)}} />
        <div style={{position: 'absolute', left: -1500, top: 980, width: 3000, height: 600, transform: 'translateZ(-58px)', background: dots(C.teal, 'rgba(255,255,255,.2)', 5)}} />
        {/* orange dashes on floor */}
        {Array.from({length: 10}).map((_, i) => (
          <div key={i} style={{position: 'absolute', left: i % 2 ? 330 : -420, top: -800 + i * 190, width: 90, height: 14, borderRadius: 7, background: C.orange, transform: 'translateZ(-56px)'}} />
        ))}
        {/* tray */}
        <Slab x={0} y={120} z={-10} w={440} h={1240} r={150} layers={[{bg: '#e7e6e2', t: 40}]} shadow={0.2}>
          <div style={{position: 'absolute', inset: 14, borderRadius: 136, boxShadow: 'inset 0 0 0 3px rgba(0,0,0,.05)'}} />
        </Slab>
        {BTNS.map((b, i) => <IconButton key={i} {...b} y={-240 + i * 360} />)}
      </Cam>
      <Ambience blur={6} shadow={0.22} seed={5} />
    </AbsoluteFill>
  );
};

// ============ S6b: "+ Yeni masa" buttons pressing (24-26s inside S6 timeline) ============
export const S6bPlus: React.FC = () => {
  const f = useCurrentFrame();
  const cells = [[-260, -260, 8], [260, -260, 22], [-260, 260, 36], [260, 260, 50]];
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam rx={38} rz={-12} z={420 + f * 2} y={-60} x={40}>
        <Floor z={-40} bg="#f2f1ee" />
        <G x={-560} y={-760} z={60} rz={-10} rx={-20}>
          <CopperManat size={360} depth={40} />
        </G>
        {cells.map(([x, y, d], i) => {
          const down = ease(f, d, d + 6) - ease(f, d + 22, d + 32) * 0.4;
          return (
            <G key={i} x={x} y={y}>
              <div style={{position: 'absolute', left: -190, top: -170, width: 380, height: 340, borderRadius: 60, background: down > 0.2 ? `radial-gradient(ellipse at 50% 60%, ${C.orange}, #a8300f)` : '#e6e5e1', boxShadow: 'inset 0 12px 24px rgba(0,0,0,.22)', transform: 'translateZ(-38px)'}} />
              <Slab x={0} y={0} z={10 - down * 40} w={340} h={300} r={56} shadow={0.15}
                layers={[{bg: '#efeeeb', t: 16}, {bg: '#d9d7d2', t: 12}]}>
                <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8}}>
                  <Icon name="table" size={110} color={C.ink} sw={1.6} />
                  <span style={T({fontSize: 30, fontWeight: 600, color: '#555'})}>{`+ Masa ${i + 13}`}</span>
                </div>
              </Slab>
            </G>
          );
        })}
      </Cam>
      <Ambience blur={7} shadow={0.24} seed={6} />
    </AbsoluteFill>
  );
};

// ============ S7: payments + receipt + copper manat (26-31s, 150f) ============
const PAY = [
  ['Masa 4', '45.50'], ['Masa 7', '28.00'], ['Masa 12', '62.40'], ['Masa 2', '18.90'], ['Masa 9', '73.00'], ['Masa 5', '31.20'], ['Masa 1', '54.00'], ['Masa 8', '22.80'],
];
export const S7Pay: React.FC = () => {
  const f = useCurrentFrame();
  const rcIn = ease(f, 6, 34);
  const rcOut = ease(f, 60, 88);
  const rx = 700 - rcIn * 760 - rcOut * 900;
  const ry = -900 + rcIn * 760 + rcOut * 900;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam rx={44} rz={-16} y={20 + f * 0.9} x={-20} z={280 + f * 1.2} persp={2000}>
        <Floor z={-60} bg="#f0eeea" />
        {/* leather tray */}
        <Slab x={0} y={0} z={-40} w={1080} h={1700} r={40} layers={[{bg: '#b4471b', t: 14}]} top={`linear-gradient(160deg, #F27A45, ${C.orange} 50%, #D95424)`} shadow={0.25}>
          <div style={{position: 'absolute', inset: 22, borderRadius: 28, border: '4px dashed rgba(255,235,220,.75)'}} />
        </Slab>
        {/* sheet */}
        <Slab x={30} y={40} z={-14} w={940} h={1500} r={20} layers={[{bg: '#e7e5e1', t: 6}]} shadow={0.18}>
          <div style={{position: 'absolute', left: 50, top: 40, display: 'flex', gap: 40, alignItems: 'flex-end'}}>
            <span style={T({fontSize: 40, fontWeight: 600, color: C.teal, borderBottom: `5px solid ${C.teal}`, paddingBottom: 10})}>Ödənişlər</span>
            <span style={T({fontSize: 36, color: C.gray, paddingBottom: 14})}>Hesabat</span>
          </div>
          {PAY.map(([t, a], i) => {
            const hl = ease(f, 40 + i * 9, 54 + i * 9);
            return (
              <div key={i} style={{position: 'absolute', left: 30, right: 30, top: 150 + i * 160, height: 130, borderRadius: 14, overflow: 'hidden'}}>
                <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${hl * 100}%`, background: 'linear-gradient(90deg, #CFF3D9, #E4F8EA)'}} />
                <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 2, background: '#e3e1dc'}} />
                <div style={{position: 'absolute', left: 24, top: 0, bottom: 0, display: 'flex', alignItems: 'center', gap: 20}}>
                  <span style={T({fontSize: 34, color: C.gray})}>↙</span>
                  <span style={T({fontSize: 40, fontWeight: 500})}>{t}</span>
                  <span style={T({fontSize: 30, color: C.gray})}>· 03 Dek 2026</span>
                </div>
                {hl > 0.5 ? <div style={T({position: 'absolute', left: 520, top: 40, fontSize: 26, fontWeight: 700, color: C.green, letterSpacing: 2, opacity: lin(hl, 0.5, 1)})}>ÖDƏNİLDİ</div> : null}
                <div style={T({position: 'absolute', right: 24, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontSize: 42, fontWeight: 600})}>{a} ₼</div>
              </div>
            );
          })}
        </Slab>
        {/* receipt */}
        <Slab x={rx} y={ry} z={60} w={620} h={760} r={14} rz={-8} layers={[{bg: '#eceae6', t: 4}]} shadow={0.22} shadowDist={70}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 26, background: C.teal}} />
          <div style={{position: 'absolute', left: 50, top: 70, fontFamily: SERIF, fontSize: 64, fontWeight: 600, color: C.ink}}>Çek</div>
          <div style={T({position: 'absolute', right: 50, top: 86, fontSize: 28, color: C.gray})}>#1028</div>
          <div style={T({position: 'absolute', left: 50, top: 170, fontSize: 26, color: C.gray, lineHeight: 1.5})}>Restopult · Masa 4<br />03.12.2026 · 13:02</div>
          <div style={{position: 'absolute', left: 50, right: 50, top: 290, height: 50, background: C.teal, borderRadius: 6, display: 'flex', alignItems: 'center', paddingLeft: 20}}>
            <span style={T({fontSize: 24, color: '#fff', fontWeight: 600, letterSpacing: 1})}>MƏHSUL</span>
          </div>
          {[['2× Toyuq plov', '23.00'], ['1× Ayran', '2.50'], ['1× Çay dəsti', '7.00'], ['Xidmət 10%', '13.00']].map(([n, p], i) => (
            <div key={i} style={T({position: 'absolute', left: 50, right: 50, top: 370 + i * 62, display: 'flex', justifyContent: 'space-between', fontSize: 30})}>
              <span>{n}</span><span>{p}</span>
            </div>
          ))}
          <div style={T({position: 'absolute', left: 50, right: 50, bottom: 50, display: 'flex', justifyContent: 'space-between', fontSize: 40, fontWeight: 700, borderTop: '3px dashed #ccc', paddingTop: 20})}>
            <span>Cəmi</span><span>45.50 ₼</span>
          </div>
        </Slab>
        {/* copper manats */}
        <G x={-470} y={-620} z={60} rx={-30} rz={-14 + f * 0.1}><CopperManat size={240} depth={30} /></G>
        <G x={-520} y={380} z={60} rx={-25} rz={18 - f * 0.08}><CopperManat size={200} depth={26} /></G>
        <G x={-560} y={1000} z={40} rx={-25} rz={-8}><CopperManat size={160} depth={22} /></G>
      </Cam>
      <Ambience blur={7} shadow={0.26} seed={7} />
    </AbsoluteFill>
  );
};

// ============ S8: logo end card (31-35s, 120f) ============
export const S8Logo: React.FC = () => {
  const f = useCurrentFrame();
  const s = useSpring(0, {damping: 15, stiffness: 80});
  const merge = ease(f, 0, 40);
  const tag = ease(f, 34, 56);
  const chips = ease(f, 50, 72);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam rx={28 * (1 - s) + 8} ry={-14 * (1 - s)} rz={-6 * (1 - s)} z={-400 * (1 - s) + f * 0.6} y={-170}>
        <Floor z={-200} />
        <Slab x={0} y={0} z={-120 + merge * 80} w={720} h={300} r={60} rz={-6 * (1 - merge)} layers={[{bg: dots(C.teal, 'rgba(255,255,255,.25)'), t: 16}, {bg: C.tealD, t: 6}]} top={dots(C.teal, 'rgba(255,255,255,.28)')} shadow={0.18} shadowDist={120} />
        <Slab x={0} y={0} z={-60 + merge * 40} w={720} h={300} r={60} rz={3 * (1 - merge)} layers={[{bg: C.orange, t: 6}, {bg: dots(C.orange, 'rgba(255,255,255,.35)'), t: 10}]} top={waves(C.orange)} shadow={0} />
        <Slab x={0} y={0} z={0} w={720} h={300} r={60} layers={[{bg: '#f2f1ee', t: 10}, {bg: C.orange, t: 4}]} shadow={0}>
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26}}>
            <div style={{width: 120, height: 120, borderRadius: 32, background: `linear-gradient(145deg, #ff8a5c, ${C.orange})`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `inset 0 -6px 0 ${C.orangeD}`}}>
              <Icon name="cloche" size={78} color="#fff" sw={2.2} />
            </div>
            <span style={{fontFamily: SERIF, fontSize: 112, fontWeight: 600, color: C.ink, letterSpacing: -2}}>Restopult</span>
          </div>
        </Slab>
      </Cam>
      <AbsoluteFill style={{alignItems: 'center', top: 1180}}>
        <div style={T({fontSize: 58, fontWeight: 600, textAlign: 'center', letterSpacing: -1, lineHeight: 1.2, opacity: tag, transform: `translateY(${(1 - tag) * 40}px)`})}>
          Restoranınızı<br />bir pultdan idarə edin
        </div>
        <div style={{display: 'flex', gap: 16, marginTop: 54, opacity: chips, transform: `translateY(${(1 - chips) * 30}px)`}}>
          {[['Sifariş', C.blue], ['Mətbəx', C.yellow], ['Kassa', C.teal], ['Hesabat', C.orange]].map(([n, c]) => (
            <div key={n} style={T({display: 'flex', alignItems: 'center', gap: 12, fontSize: 36, fontWeight: 500, padding: '18px 28px', borderRadius: 40, background: '#fff', boxShadow: '0 8px 18px rgba(0,0,0,.08), inset 0 -3px 0 rgba(0,0,0,.06)'})}>
              <Dot color={c} size={18} />{n}
            </div>
          ))}
        </div>
      </AbsoluteFill>
      <Ambience blur={0} shadow={0.2} seed={8} />
    </AbsoluteFill>
  );
};
