import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, G, S, Slant, T, tween, useSlam} from './theme';

/* S1 — 150f: countdown hook */
export const S1: React.FC = () => {
  const f = useCurrentFrame();
  const idx = Math.min(2, Math.floor(f / 30));
  const digit = ['3', '2', '1'][idx];
  const local = f - idx * 30;
  const slam = useSlam(idx * 30);
  const out = tween(f, 84, 92, 0, 1);
  const R = 430;
  const circ = 2 * Math.PI * R;
  return (
    <AbsoluteFill style={{background: C.blue}}>
      {f < 92 && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `translateY(${-out * 1400}px)`}}>
          <svg width={900} height={900} style={{position: 'absolute', top: 430}}>
            <circle cx={450} cy={450} r={R} fill="none" stroke="rgba(245,240,230,.2)" strokeWidth={10} />
            <circle cx={450} cy={450} r={R} fill="none" stroke={C.cream} strokeWidth={14} strokeLinecap="round"
              strokeDasharray={circ} strokeDashoffset={circ * (1 - tween(local, 0, 28, 0, 1, (n) => n))} transform="rotate(-90 450 450)" />
          </svg>
          <div style={{fontFamily: G, fontWeight: 900, fontSize: 820, color: C.cream, transform: `scale(${1.5 - 0.5 * slam})`, opacity: Math.min(1, local / 2 + 0.2), marginTop: 40}}>
            {digit}
          </div>
          <T size={72} serif color={C.cream} style={{position: 'absolute', top: 1380}}>saniyə</T>
        </AbsoluteFill>
      )}
      {f >= 88 && (
        <AbsoluteFill style={{padding: '0 80px', justifyContent: 'center'}}>
          <Slant at={90}><T size={200} serif color={C.cream}>İzləyici</T></Slant>
          <Slant at={98}><T size={240} color={C.ink}>qərar</T></Slant>
          <Slant at={106}><T size={240} color={C.cream}>verir.</T></Slant>
          <div style={{height: 50}} />
          <Slant at={122} dur={20}>
            <T size={52} weight={800} color={C.cream} style={{letterSpacing: -1}}>Reklamınız bu sınağa hazırdırmı?</T>
          </Slant>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* S2 — 240f: feed scroll then stop */
const PASTEL = ['#E6DCC6', '#D5D1F2', '#F2D2C6', '#CDE2D6', '#E9E3D0'];
export const S2: React.FC = () => {
  const f = useCurrentFrame();
  const N = 7, pitch = 640, cy = 960;
  const p = Math.min(1, f / 150);
  const pos = pitch * N * (1 - Math.pow(1 - p, 3));
  const stopped = f >= 150;
  const settle = tween(f, 150, 175);
  const ring = tween(f, 150, 190, 0, 1);
  const cards = [];
  for (let i = 0; i <= N + 1; i++) {
    const y = cy + (i - N) * pitch + (pitch * N - pos);
    const isAd = i === N;
    cards.push(
      <div key={i} style={{position: 'absolute', left: 150, width: 780, top: y - 270, height: 540, borderRadius: 40,
        background: isAd ? C.blue : PASTEL[i % PASTEL.length], overflow: 'hidden',
        opacity: isAd ? 1 : 1 - 0.65 * settle, transform: isAd ? `scale(${1 + 0.1 * settle})` : undefined,
        border: isAd ? `8px solid ${C.ink}` : '6px solid rgba(11,11,16,.12)'}}>
        {isAd ? (
          <>
            {[0, 1, 2].map((k) => (
              <div key={k} style={{position: 'absolute', left: 390 - 120 - k * 70, top: 270 - 120 - k * 70, width: 240 + k * 140, height: 240 + k * 140, borderRadius: '50%',
                border: `${6 - k * 1.5}px solid ${C.cream}`, opacity: 0.9 - k * 0.25, transform: `scale(${1 + Math.sin(f / 9 + k) * 0.06})`}} />
            ))}
            <T size={64} color={C.cream} style={{position: 'absolute', left: 40, bottom: 34}}>Sizin brend</T>
          </>
        ) : (
          <>
            <div style={{position: 'absolute', left: 34, top: 30, width: 70, height: 70, borderRadius: 35, background: 'rgba(11,11,16,.18)'}} />
            <div style={{position: 'absolute', left: 124, top: 44, width: 260, height: 22, borderRadius: 11, background: 'rgba(11,11,16,.22)'}} />
            <div style={{position: 'absolute', left: 124, top: 78, width: 160, height: 16, borderRadius: 8, background: 'rgba(11,11,16,.12)'}} />
            <div style={{position: 'absolute', left: 34, right: 34, top: 130, bottom: 36, borderRadius: 24, background: 'rgba(11,11,16,.10)'}} />
          </>
        )}
      </div>,
    );
  }
  return (
    <AbsoluteFill style={{background: C.cream}}>
      {cards}
      {stopped && (
        <div style={{position: 'absolute', left: 150 - 40 - ring * 60, top: 960 - 270 - 40 - ring * 60, width: 780 + 80 + ring * 120, height: 540 + 80 + ring * 120,
          borderRadius: 60 + ring * 30, border: `10px solid ${C.lime}`, opacity: 1 - ring}} />
      )}
      <div style={{position: 'absolute', top: 205, left: 70, right: 70, background: C.cream, padding: '16px 10px'}}>
        {f < 148 ? (
          <Slant at={0}>
            <T size={92} color={C.ink}>Feed-də hər şey</T>
            <T size={92} serif color={C.blue} style={{fontSize: 108}}>eyni görünür.</T>
          </Slant>
        ) : (
          <Slant at={150}>
            <T size={92} color={C.ink}>Sizinki isə</T>
            <div style={{display: 'inline-block', background: C.lime, padding: '0 18px'}}>
              <T size={108} serif color={C.ink}>dayandırır.</T>
            </div>
          </Slant>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* S3 — 270f: marquee services */
const ROWS = [
  {w: 'AI REKLAM', d: 'Instagram və TikTok çarxları', col: C.cream, y: 420, dir: 1},
  {w: 'MOTION', d: 'Reklam üçün motion design', col: C.blue, y: 690, dir: -1},
  {w: 'SİSTEM', d: 'Biznes idarəetmə proqramları', col: C.lime, y: 960, dir: 1},
  {w: 'VEB SAYT', d: 'Müasir və mobilə uyğun', col: 'outline', y: 1230, dir: -1},
];
export const S3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.ink, overflow: 'hidden'}}>
      <div style={{position: 'absolute', top: 215, left: 80}}>
        <Slant at={0}><T size={96} serif color={C.cream}>Mən nə edirəm?</T></Slant>
      </div>
      {ROWS.map((r, i) => {
        const inP = tween(f, 8 + i * 8, 30 + i * 8);
        const x = r.dir === 1 ? -3300 + f * 12 : -60 - f * 12;
        const txt = Array(7).fill(`${r.w} • `).join('');
        const outline = r.col === 'outline';
        const pill = tween(f, 60 + i * 22, 80 + i * 22);
        return (
          <div key={r.w} style={{position: 'absolute', left: 0, top: r.y, width: 1080, height: 230, opacity: inP, transform: `translateY(${(1 - inP) * 120}px)`}}>
            <div style={{position: 'absolute', whiteSpace: 'nowrap', transform: `translateX(${x}px)`, fontFamily: G, fontWeight: 900, fontSize: 210, lineHeight: '230px', letterSpacing: -6,
              color: outline ? 'transparent' : r.col, WebkitTextStroke: outline ? `4px ${C.cream}` : undefined}}>
              {txt}
            </div>
            <div style={{position: 'absolute', left: 80, bottom: -6, background: C.cream, borderRadius: 999, padding: '14px 34px', fontFamily: G, fontWeight: 800, fontSize: 40, color: C.ink,
              transform: `translateX(${(1 - pill) * -500}px)`, opacity: pill}}>
              {r.d}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
