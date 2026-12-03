import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Ambience, C, Cam, Dot, Floor, G, Icon, SANS, SERIF, Slab, Toggle, dots, ease, lin, useSpring, waves} from './lib';

const T = (s: React.CSSProperties): React.CSSProperties => ({fontFamily: SANS, color: C.ink, ...s});

// ============ S1: hero layered card "Aktiv sifarişlər 28" (0-4s, 120f) ============
export const S1Hero: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSpring(4, {damping: 16, stiffness: 70});
  const spread = ease(f, 10, 70, 6, 70);
  const count = Math.round(ease(f, 18, 80, 0, 28));
  const curl = ease(f, 40, 110, 0, 1);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam x={110} y={-40} rx={22 + 8 * (1 - sp)} ry={-18 + f * 0.06} rz={-6 + f * 0.02} z={260 + f * 2.2 + (1 - sp) * -700}>
        <Floor z={-260} />
        {/* back teal layer */}
        <Slab x={-30} y={70} z={-spread * 2 - 40} w={660} h={620} r={46} rz={-5 - curl * 4} layers={[{bg: dots(C.teal, 'rgba(255,255,255,.25)'), t: 14}, {bg: C.tealD, t: 6}]} top={dots(C.teal, 'rgba(255,255,255,.28)')} shadow={0.18} shadowDist={160} />
        {/* middle orange wave layer */}
        <Slab x={-15} y={35} z={-spread} w={650} h={610} r={46} rz={-2 - curl * 2} rx={curl * -6} layers={[{bg: C.orange, t: 6}, {bg: dots(C.orange, 'rgba(255,255,255,.35)'), t: 10}]} top={waves(C.orange)} shadow={0} />
        {/* top white card */}
        <Slab x={0} y={0} z={0} w={640} h={600} r={46} rz={0} layers={[{bg: '#f2f1ee', t: 10}, {bg: C.orange, t: 4}]} shadow={0}>
          <div style={{position: 'absolute', left: 56, top: 56, width: 96, height: 96, borderRadius: 24, background: '#FDE6DC', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <Icon name="cloche" size={60} color={C.orange} sw={2.2} />
          </div>
          <div style={T({position: 'absolute', left: 58, top: 190, fontSize: 40, color: C.gray, fontWeight: 500})}>Aktiv sifarişlər</div>
          <div style={T({position: 'absolute', left: 54, top: 250, fontSize: 170, fontWeight: 600, letterSpacing: -6})}>{count}</div>
          <div style={T({position: 'absolute', left: 60, top: 480, fontSize: 32, color: C.teal, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 12, opacity: lin(f, 70, 85)})}>
            <Dot color={C.teal} size={18} /> +12 son 1 saatda
          </div>
        </Slab>
      </Cam>
      <Ambience blur={5} shadow={0.2} />
    </AbsoluteFill>
  );
};

// ============ S2: status bars flipping (4-8s, 120f) ============
const STATUSES: {label: string; c: string}[] = [
  {label: 'Yeni sifariş', c: C.blue},
  {label: 'Hazırlanır', c: C.yellow},
  {label: 'Gecikir', c: C.red},
  {label: 'Hazırdır', c: C.teal},
  {label: 'Yoldadır', c: C.purple},
  {label: 'Təhvil verildi', c: C.green},
  {label: 'Ödənilib', c: C.orange},
  {label: 'Yeni sifariş', c: C.blue},
];
export const S2Status: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam rx={52} rz={-24} y={-120 + f * 3.2} x={-60 + f * 0.6} z={120}>
        <Floor z={-60} />
        {/* orange ruler strip */}
        <Slab x={-660} y={150} z={-40} w={90} h={2600} r={10} layers={[{bg: C.orangeD, t: 8}]} top={`repeating-linear-gradient(180deg, transparent 0 22px, rgba(255,255,255,.85) 22px 26px), ${C.orange}`} shadow={0.12} />
        <div style={{position: 'absolute', left: -685, top: -880, width: 50, height: 50, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #c8fff6, ${C.teal})`, transform: 'translateZ(20px)', boxShadow: '0 10px 14px rgba(0,0,0,.25)'}} />
        {STATUSES.map((s, i) => {
          const y = -620 + i * 175;
          const start = 6 + i * 11;
          const flip = ease(f, start, start + 18, 0, 180);
          const flipped = flip > 90;
          const lift = s.label === 'Gecikir' ? ease(f, start + 14, start + 30, 0, 90) - ease(f, 95, 118, 0, 90) : 0;
          const col = flipped ? s.c : '#A9ADB3';
          return (
            <G key={i} x={0} y={y} z={lift}>
              <G rx={flip}>
                <Slab x={60} y={0} z={0} w={980} h={135} r={30} rx={flipped ? 180 : 0}
                  layers={[{bg: 'rgba(255,255,255,.9)', t: 4}, {bg: col, t: 4, glow: flipped ? col : undefined}, {bg: 'rgba(235,240,242,.75)', t: 18}, {bg: col, t: 3}]}
                  shadow={i === 0 ? 0.18 : 0.12} shadowDist={lift}>
                  <div style={{position: 'absolute', left: 50, top: 0, bottom: 0, display: 'flex', alignItems: 'center', gap: 34}}>
                    <Dot color={col} size={34} />
                    <div style={T({fontSize: 62, fontWeight: 500, letterSpacing: -1, color: flipped ? C.ink : '#4a4e55'})}>{flipped ? s.label : 'Status'}</div>
                  </div>
                  {lift > 2 ? <div style={{position: 'absolute', inset: 0, borderRadius: 30, boxShadow: `inset 0 0 0 4px ${C.red}`, opacity: Math.min(1, lift / 50)}} /> : null}
                </Slab>
              </G>
            </G>
          );
        })}
      </Cam>
      <Ambience blur={8} shadow={0.24} seed={1} />
    </AbsoluteFill>
  );
};

// ============ S3: board with roll-away strips (8-12s, 120f) ============
const ORDERS = [
  {who: 'Masa 4 · Aysel M.', what: '2× Plov, 1× Ayran', strip: 'orange' as const},
  {who: 'Masa 7 · Leyla H.', what: 'Dolma, Çay dəsti', strip: 'teal' as const},
  {who: 'Masa 12 · Rauf Ə.', what: '3× Lülə kabab', strip: 'orange' as const},
];
export const S3Board: React.FC = () => {
  const f = useCurrentFrame();
  const W = 860;
  return (
    <AbsoluteFill style={{background: '#D9B98F'}}>
      <Cam rx={14} rz={-1.5} z={120 + f * 1.6} y={40}>
        {/* wooden frame */}
        <div style={{position: 'absolute', left: -700, top: -1200, width: 1400, height: 2400, transform: 'translateZ(-40px)', background: 'repeating-linear-gradient(90deg, #E2C49B 0 90px, #D7B486 90px 96px, #E7CDA8 96px 200px, #D2AE7F 200px 206px)'}} />
        <div style={{position: 'absolute', left: -700, top: -1200, width: 1400, height: 260, transform: 'translateZ(-38px)', background: dots(C.teal, 'rgba(255,255,255,.18)', 5)}} />
        <div style={{position: 'absolute', left: -700, top: 820, width: 1400, height: 160, transform: 'translateZ(-30px)', background: 'linear-gradient(180deg,#f3e6d3,#c9a678)'}} />
        {/* white sheet */}
        <Slab x={0} y={80} z={0} w={W + 60} h={1240} r={18} layers={[{bg: '#e8e6e1', t: 6}]} shadow={0.25}>
          {/* toggle & search */}
          <div style={{position: 'absolute', left: 60, top: 150, display: 'flex', alignItems: 'center', gap: 26}}>
            <div style={T({fontSize: 24, color: C.gray})}>Canlı</div>
            <Toggle on={ease(f, 20, 34)} w={92} />
            <div style={{width: 300, height: 52, borderRadius: 26, background: '#eceeef', boxShadow: 'inset 0 2px 5px rgba(0,0,0,.12)', display: 'flex', alignItems: 'center', paddingLeft: 18, gap: 10}}>
              <Icon name="search" size={26} color="#9aa0a6" />
              <span style={T({fontSize: 24, color: '#a0a5ab'})}>Axtar…</span>
            </div>
          </div>
          <div style={T({position: 'absolute', left: 62, top: 250, fontSize: 36, fontWeight: 600})}>Bugünkü sifarişlər</div>
          <div style={T({position: 'absolute', right: 62, top: 258, fontSize: 24, color: C.gray})}>36 sifariş ▾</div>
        </Slab>
        {/* red header band */}
        <Slab x={0} y={-450} z={22} w={W + 140} h={150} r={14} layers={[{bg: C.orangeD, t: 14}]} top={`linear-gradient(180deg, #F2694A, ${C.red})`} shadow={0.25}>
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22}}>
            <span style={{fontFamily: SERIF, fontSize: 70, color: '#fff', fontWeight: 600, letterSpacing: -0.5}}>Restopult</span>
            <span style={{fontFamily: SANS, fontSize: 30, color: 'rgba(255,255,255,.8)', marginTop: 14}}>Sifarişlər</span>
          </div>
        </Slab>
        {/* order rows with rolling strips */}
        {ORDERS.map((o, i) => {
          const y = 0 + i * 250;
          const st = 30 + i * 16;
          const p = ease(f, st, st + 34); // roll progress
          const sx = -380 + p * 780; // strip left edge
          const visW = Math.max(0, 380 - sx);
          return (
            <G key={i} x={0} y={y}>
              <Slab x={0} y={0} z={10} w={W - 60} h={200} r={20} layers={[{bg: '#e9e7e3', t: 8}]} shadow={0.12}>
                <div style={T({position: 'absolute', left: 40, top: 30, fontSize: 26, color: '#5d6168', fontFamily: SERIF})}>{o.who}</div>
                <div style={{position: 'absolute', left: 40, top: 86, display: 'flex', alignItems: 'center', gap: 16}}>
                  <div style={{width: 30, height: 30, borderRadius: '50%', background: C.red, opacity: 0.85}} />
                  <span style={T({fontSize: 34, fontWeight: 500})}>{o.what}</span>
                </div>
                <div style={T({position: 'absolute', left: 88, top: 140, fontSize: 22, color: C.orange, fontWeight: 600})}>{`12:${30 + i * 7} · bu gün`}</div>
                <div style={T({position: 'absolute', right: 40, top: 80, fontSize: 26, color: C.gray, padding: '8px 18px', borderRadius: 12, background: '#f1f1f0'})}>Mətbəx</div>
              </Slab>
              {/* strip */}
              {visW > 0 ? (
                <div style={{position: 'absolute', left: sx, top: -70, width: visW, height: 140, transform: 'translateZ(40px)', borderRadius: 12, background: o.strip === 'teal' ? `linear-gradient(180deg,#5fd2c2, ${C.teal})` : `linear-gradient(180deg,#ff8a5c, ${C.orange})`, boxShadow: '0 12px 20px rgba(0,0,0,.18)'}} />
              ) : null}
              {p < 0.99 ? (
                <div style={{position: 'absolute', left: sx - (64 - p * 30) / 2, top: -78, width: 64 - p * 30, height: 156, borderRadius: 32, transform: 'translateZ(62px)',
                  background: o.strip === 'teal'
                    ? 'linear-gradient(90deg, #0b4f47 0%, #A8EDE3 30%, #1EA696 55%, #137A6E 80%, #08443d 100%)'
                    : 'linear-gradient(90deg, #9b3412 0%, #FFB08D 30%, #F0602E 55%, #C8461C 80%, #7d2809 100%)',
                  boxShadow: '14px 16px 18px rgba(60,30,10,.28)'}} />
              ) : null}
            </G>
          );
        })}
        {/* paper clips */}
        {[[-500, -200, 30, C.teal], [480, 180, -60, C.orange], [470, 330, -50, C.red]].map(([x, y, r, c], i) => (
          <div key={i} style={{position: 'absolute', left: x as number, top: y as number, width: 30, height: 110, border: `5px solid ${c}`, borderRadius: 16, transform: `translateZ(30px) rotate(${r}deg)`, opacity: 0.85}} />
        ))}
      </Cam>
      <Ambience blur={6} shadow={0.28} seed={2} />
    </AbsoluteFill>
  );
};

// ============ S4: close-up order cards -> "HAZIR" pill (12-17s, 150f) ============
const CARDS = [
  {who: 'Masa 4 · Aysel M.', what: '2× Plov, 1× Ayran', edge: C.orange, press: 22},
  {who: 'Masa 7 · Leyla H.', what: 'Dolma, Çay dəsti', edge: C.teal, press: 70},
  {who: 'Masa 12 · Rauf Ə.', what: '3× Lülə kabab', edge: C.red, press: 116},
];
export const S4Cards: React.FC = () => {
  const f = useCurrentFrame();
  const camY = ease(f, 0, 50, 260, 40) + ease(f, 48, 98, 0, -300) + ease(f, 96, 146, 0, -300);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam rx={40} rz={-17} y={camY} x={60} z={520} persp={1900}>
        <Floor z={-40} />
        {/* header line */}
        <G x={-420} y={-560} z={0}>
          <div style={{position: 'absolute', left: 0, top: -120, display: 'flex', alignItems: 'center', gap: 22}}>
            <Toggle on={1} w={110} />
            <div style={{width: 300, height: 56, borderRadius: 28, background: '#e4e5e5', boxShadow: 'inset 0 2px 5px rgba(0,0,0,.12)', display: 'flex', alignItems: 'center', paddingLeft: 20}}>
              <span style={T({fontSize: 26, color: '#a0a5ab'})}>Axtar…</span>
            </div>
          </div>
          <div style={T({position: 'absolute', left: 0, top: 0, fontSize: 72, fontWeight: 500, whiteSpace: 'nowrap', letterSpacing: -1.5})}>Bugünkü sifarişlər</div>
        </G>
        {CARDS.map((c, i) => {
          const y = -230 + i * 330;
          const pr = c.press;
          const down = ease(f, pr, pr + 5) - ease(f, pr + 6, pr + 16);
          const pill = ease(f, pr + 3, pr + 18);
          return (
            <Slab key={i} x={20 + i * 40} y={y} z={-down * 14} w={880} h={270} r={44} squash={1 - down * 0.45}
              layers={[{bg: '#f0efec', t: 10}, {bg: c.edge, t: 6}, {bg: dots(c.edge, 'rgba(255,255,255,.35)'), t: 12}]} shadow={0.2}>
              <div style={{position: 'absolute', left: 60, top: 40, fontFamily: SERIF, fontSize: 38, color: '#3c3f44'}}>{c.who}</div>
              <div style={{position: 'absolute', left: 60, top: 108, height: 62, display: 'flex', alignItems: 'center', gap: 24}}>
                <div style={{
                  width: 50 + pill * 220, height: 50 + pill * 6, borderRadius: 40, background: pill > 0 ? `linear-gradient(90deg, ${C.teal}, #2fc3b0)` : C.teal,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `inset 0 -4px 0 ${C.tealD}, 0 6px 10px rgba(30,166,150,.35)`,
                }}>
                  {pill < 0.3 ? <Icon name="check" size={34} color="#fff" sw={3} /> : (
                    <span style={T({color: '#fff', fontSize: 34, fontWeight: 700, letterSpacing: 3, opacity: lin(pill, 0.4, 0.9)})}>HAZIR</span>
                  )}
                </div>
                <span style={T({fontSize: 46, fontWeight: 500, opacity: 1 - pill, whiteSpace: 'nowrap'})}>{c.what}</span>
              </div>
              <div style={T({position: 'absolute', left: 60 + pill * 0, top: 192, fontSize: 30, color: C.orange, fontWeight: 600})}>{`03 Dekabr · 12:${45 + i * 4}`}</div>
            </Slab>
          );
        })}
      </Cam>
      <Ambience blur={9} shadow={0.22} seed={3} />
    </AbsoluteFill>
  );
};
