import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, G, S, Slant, T, tween, useSlam} from './theme';

/* S4 — 360f: versus */
const VROWS = [
  {l: 'Hazırlıq', a: 'Ekip, məkan, avadanlıq', b: 'Ssenari və prompt'},
  {l: 'Dəyişiklik', a: 'Yenidən çəkiliş', b: 'Yenidən render'},
  {l: 'Variantlar', a: 'Məhdud', b: 'Çoxlu'},
  {l: 'Prosesin ritmi', a: 'Uzun', b: 'Çevik'},
];
export const S4: React.FC = () => {
  const f = useCurrentFrame();
  const sl = useSlam(10);
  const sr = useSlam(18);
  const vs = useSlam(30, 8);
  const plate = useSlam(285, 9);
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <div style={{position: 'absolute', top: 215, left: 80}}>
        <Slant at={0}><T size={92} color={C.cream}>Hansı daha</T><T size={108} serif color={C.lime}>çevikdir?</T></Slant>
      </div>
      <div style={{position: 'absolute', left: 0, top: 560, width: 540, height: 900, background: C.cream, transform: `translateX(${(1 - sl) * -540}px)`}} />
      <div style={{position: 'absolute', left: 540, top: 560, width: 540, height: 900, background: C.blue, transform: `translateX(${(1 - sr) * 540}px)`}} />
      <div style={{position: 'absolute', left: 0, top: 580, width: 540, textAlign: 'center', opacity: sl}}>
        <T size={48} color={C.ink}>KLASSİK</T><T size={48} color={C.ink}>ÇƏKİLİŞ</T>
      </div>
      <div style={{position: 'absolute', left: 540, top: 580, width: 540, textAlign: 'center', opacity: sr}}>
        <T size={48} color={C.cream}>AI</T><T size={48} color={C.cream}>REKLAM</T>
      </div>
      {VROWS.map((r, i) => {
        const p = tween(f, 60 + i * 40, 90 + i * 40);
        const win = useSlam(110 + i * 40, 10);
        const y = 760 + i * 170;
        return (
          <div key={r.l} style={{position: 'absolute', left: 0, top: y, width: 1080, height: 150, opacity: p}}>
            <div style={{position: 'absolute', left: 0, top: -8, width: 1080, textAlign: 'center'}}>
              <span style={{background: C.ink, color: C.cream, fontFamily: S, fontStyle: 'italic', fontSize: 38, padding: '2px 22px', borderRadius: 999}}>{r.l}</span>
            </div>
            <div style={{position: 'absolute', left: 30, top: 56, width: 480, textAlign: 'center', fontFamily: G, fontWeight: 800, fontSize: 40, color: C.ink, lineHeight: 1.1}}>{r.a}</div>
            <div style={{position: 'absolute', left: 570, top: 56, width: 440, textAlign: 'center', fontFamily: G, fontWeight: 800, fontSize: 40, color: C.cream, lineHeight: 1.1}}>{r.b}</div>
            <div style={{position: 'absolute', right: 20, top: 52, width: 54, height: 54, borderRadius: 27, background: C.lime, transform: `scale(${win})`, color: C.ink, fontFamily: G, fontWeight: 900, fontSize: 34, textAlign: 'center', lineHeight: '54px'}}>✓</div>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 540 - 60, top: 560 - 60, width: 120, height: 120, borderRadius: 60, background: C.lime, border: `8px solid ${C.ink}`, textAlign: 'center',
        fontFamily: G, fontWeight: 900, fontSize: 48, lineHeight: '104px', color: C.ink, transform: `scale(${vs}) rotate(${(1 - vs) * -90}deg)`}}>VS</div>
      <div style={{position: 'absolute', left: 140, right: 140, top: 1500, textAlign: 'center', transform: `scale(${plate}) rotate(-2deg)`, opacity: plate > 0.01 ? 1 : 0}}>
        <div style={{background: C.lime, border: `6px solid ${C.ink}`, padding: '12px 0', fontFamily: G, fontWeight: 900, fontSize: 50, color: C.ink, whiteSpace: 'nowrap'}}>AI reklam: daha çevik</div>
      </div>
    </AbsoluteFill>
  );
};

/* S5 — 360f: before / after site */
const OldSite: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, background: '#E7E2CF', fontFamily: 'Times New Roman, serif', color: '#222', padding: 26}}>
    <div style={{fontSize: 46, color: '#b00000', fontWeight: 700, textAlign: 'center', textDecoration: 'underline'}}>XOŞ GƏLMİSİNİZ!!!</div>
    <div style={{fontSize: 26, color: '#0000cc', textDecoration: 'underline', margin: '16px 0'}}>Ana səhifə | Haqqımızda | Məhsullar | Əlaqə | Qalereya | Xəbərlər</div>
    <div style={{display: 'flex', gap: 16}}>
      {[0, 1, 2].map((i) => <div key={i} style={{flex: 1, height: 160, border: '3px solid #555', background: '#cfc8ae', fontSize: 22, padding: 8}}>Şəkil {i + 1}<br />yüklənir...</div>)}
    </div>
    <div style={{fontSize: 22, marginTop: 18, lineHeight: 1.3}}>Biz 2009-cu ildən fəaliyyət göstəririk. Bizim şirkət müxtəlif sahələrdə xidmət göstərir. Ətraflı məlumat üçün bizimlə əlaqə saxlayın. Saytda bəzi bölmələr yenilənir...</div>
    <div style={{fontSize: 22, marginTop: 12, color: '#0000cc', textDecoration: 'underline'}}>Daha çox oxu &gt;&gt;&gt;</div>
  </div>
);
const NewSite: React.FC<{f: number}> = ({f}) => {
  const cards = [C.blue, C.ink, C.lime];
  return (
    <div style={{position: 'absolute', inset: 0, background: C.cream, padding: '28px 40px'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{fontFamily: G, fontWeight: 900, fontSize: 32, color: C.ink}}>brend.</div>
        <div style={{display: 'flex', gap: 18}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 70, height: 12, borderRadius: 6, background: 'rgba(11,11,16,.25)'}} />)}</div>
      </div>
      <T size={84} color={C.ink} style={{marginTop: 34}}>Biznesiniz</T>
      <T size={90} serif color={C.blue}>onlayn böyüsün.</T>
      <div style={{marginTop: 26, display: 'inline-block', background: C.ink, color: C.cream, fontFamily: G, fontWeight: 800, fontSize: 30, padding: '18px 44px', borderRadius: 999}}>Sifariş et</div>
      <div style={{position: 'absolute', left: 40, right: 40, bottom: 34, display: 'flex', gap: 20}}>
        {cards.map((c, i) => {
          const p = tween(f, 195 + i * 12, 220 + i * 12);
          return <div key={i} style={{flex: 1, height: 150, borderRadius: 22, background: c, transform: `translateY(${(1 - p) * 90}px)`, opacity: p}} />;
        })}
      </div>
    </div>
  );
};
export const S5: React.FC = () => {
  const f = useCurrentFrame();
  const x = tween(f, 50, 200, 100, 0, (n) => n * n * (3 - 2 * n));
  const win = useSlam(10, 14);
  return (
    <AbsoluteFill style={{background: C.cream}}>
      <div style={{position: 'absolute', top: 205, left: 80}}>
        <Slant at={0}><T size={96} color={C.ink}>Sayt da</T><T size={112} serif color={C.blue}>reklamdır.</T></Slant>
      </div>
      <div style={{position: 'absolute', left: 80, top: 600 + (1 - win) * 120, width: 920, height: 720, border: `8px solid ${C.ink}`, borderRadius: 32, overflow: 'hidden', background: '#fff', opacity: win}}>
        <div style={{height: 64, background: C.ink, display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 22}}>
          {[C.lime, C.cream, C.blue].map((c) => <div key={c} style={{width: 16, height: 16, borderRadius: 8, background: c}} />)}
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 64, bottom: 0}}>
          <OldSite />
          <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${x}%)`}}><NewSite f={f} /></div>
          <div style={{position: 'absolute', top: 0, bottom: 0, left: `${x}%`, width: 8, background: C.lime, marginLeft: -4}} />
          <div style={{position: 'absolute', top: 280, left: `${x}%`, width: 70, height: 70, marginLeft: -35, borderRadius: 35, background: C.lime, border: `6px solid ${C.ink}`, textAlign: 'center', fontFamily: G, fontWeight: 900, fontSize: 30, lineHeight: '58px'}}>⇄</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 100, top: 1345, opacity: tween(f, 40, 60), background: C.ink, color: C.cream, borderRadius: 999, padding: '8px 26px', fontFamily: G, fontWeight: 800, fontSize: 32}}>ƏVVƏL</div>
      <div style={{position: 'absolute', right: 100, top: 1345, opacity: tween(f, 200, 220), background: C.blue, color: C.cream, borderRadius: 999, padding: '8px 26px', fontFamily: G, fontWeight: 800, fontSize: 32}}>SONRA</div>
    </AbsoluteFill>
  );
};
