import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, G, S, Slant, T, tween, useSlam} from './theme';

/* S6 — 270f: chat thread */
const MSGS = [
  {who: 'c', t: 'Salam, Instagram üçün reklam çarxı lazımdır.', at: 20, y: 340},
  {who: 's', t: 'Salam! Biznesinizi və məqsədi yazın, ssenarini hazırlayım.', at: 75, y: 560},
  {who: 'c', t: 'Biznesimizi tanıtmaq istəyirik.', at: 135, y: 830},
  {who: 's', t: 'Anlaşıldı. Ssenari, vizual və motion — hazırlayıram.', at: 190, y: 1020},
];
const Typing: React.FC<{f: number; right: boolean; y: number}> = ({f, right, y}) => (
  <div style={{position: 'absolute', top: y, [right ? 'right' : 'left']: 70, background: right ? C.blue : '#fff', border: `5px solid ${C.ink}`, borderRadius: 40, padding: '26px 36px', display: 'flex', gap: 12}}>
    {[0, 1, 2].map((i) => <div key={i} style={{width: 18, height: 18, borderRadius: 9, background: right ? C.cream : C.ink, transform: `translateY(${Math.sin(f / 3 + i) * 7}px)`}} />)}
  </div>
);
export const S6: React.FC = () => {
  const f = useCurrentFrame();
  const stamp = useSlam(232, 7);
  return (
    <AbsoluteFill style={{background: C.cream}}>
      <div style={{position: 'absolute', top: 215, left: 80}}>
        <Slant at={0}><T size={96} serif color={C.blue}>Yaz. Anlaş.</T></Slant>
      </div>
      {MSGS.map((m, i) => {
        const right = m.who === 's';
        const typing = f >= m.at - 18 && f < m.at;
        const shown = f >= m.at;
        const p = tween(f, m.at, m.at + 14);
        return (
          <React.Fragment key={i}>
            {typing && <Typing f={f} right={right} y={m.y} />}
            {shown && (
              <div style={{position: 'absolute', top: m.y, [right ? 'right' : 'left']: 70, maxWidth: 720, background: right ? C.blue : '#fff', color: right ? C.cream : C.ink,
                border: `5px solid ${C.ink}`, borderRadius: 40, padding: '26px 36px', fontFamily: G, fontWeight: 800, fontSize: 42, lineHeight: 1.18, letterSpacing: -1,
                transform: `scale(${0.85 + 0.15 * p}) translateY(${(1 - p) * 30}px)`, transformOrigin: right ? 'right bottom' : 'left bottom', opacity: p}}>
                {m.t}
              </div>
            )}
          </React.Fragment>
        );
      })}
      <div style={{position: 'absolute', right: 80, top: 1290, fontFamily: G, fontWeight: 700, fontSize: 28, color: C.blue, opacity: tween(f, 215, 225)}}>Oxundu ✓✓</div>
      <div style={{position: 'absolute', left: 130, right: 130, top: 1330, textAlign: 'center', transform: `scale(${stamp}) rotate(-5deg)`, opacity: stamp > 0.01 ? 1 : 0}}>
        <div style={{background: C.lime, border: `7px solid ${C.ink}`, padding: '16px 0', fontFamily: G, fontWeight: 900, fontSize: 72, color: C.ink, whiteSpace: 'nowrap'}}>Çarx hazırdır</div>
      </div>
    </AbsoluteFill>
  );
};

/* S7 — 150f: CTA */
export const S7: React.FC = () => {
  const f = useCurrentFrame();
  const btn = useSlam(46, 9);
  const pulse = 1 + Math.sin(f / 6) * 0.03;
  return (
    <AbsoluteFill style={{background: C.blue, padding: '0 80px', justifyContent: 'center'}}>
      <Slant at={0}><T size={170} serif color={C.cream}>Növbəti</T></Slant>
      <Slant at={7}><T size={230} color={C.ink}>çarx</T></Slant>
      <Slant at={14}><T size={150} color={C.cream}>sizinki olsun.</T></Slant>
      <div style={{height: 70}} />
      <div style={{alignSelf: 'flex-start', background: C.cream, color: C.ink, fontFamily: G, fontWeight: 900, fontSize: 60, padding: '30px 70px', borderRadius: 999, border: `8px solid ${C.ink}`,
        transform: `scale(${btn * pulse})`, transformOrigin: 'left center', boxShadow: `10px 10px 0 ${C.ink}`}}>
        Mesaj yazın  →
      </div>
      <div style={{height: 60}} />
      <Slant at={70}><T size={46} weight={800} color={C.cream} style={{letterSpacing: -1}}>Şahin Səlimov</T></Slant>
      <Slant at={78}><T size={36} weight={700} color="rgba(245,240,230,.8)" style={{letterSpacing: 0}}>AI reklam · Motion · Biznes sistemləri · Veb saytlar</T></Slant>
    </AbsoluteFill>
  );
};
