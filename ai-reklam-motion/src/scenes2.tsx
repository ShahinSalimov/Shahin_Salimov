import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bg, C, Chip, FONT, Reveal, tween} from './theme';

const Card: React.FC<{
  x: number; y: number; w: number; h: number; at: number;
  children?: React.ReactNode; style?: React.CSSProperties;
}> = ({x, y, w, h, at, children, style}) => {
  const f = useCurrentFrame();
  const p = tween(f, at, at + 22);
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y + (1 - p) * 60, width: w, height: h,
        borderRadius: 32, background: C.card, border: `2px solid ${C.line}`,
        opacity: p, overflow: 'hidden', ...style,
      }}
    >
      {children}
    </div>
  );
};

/* ───────── S4: Biznes idarəetmə sistemləri (360f) ───────── */
export const SceneSystem: React.FC = () => {
  const f = useCurrentFrame();
  const kpis = [
    {l: 'Sifarişlər', v: 128, c: C.violet},
    {l: 'Müştərilər', v: 342, c: C.cyan},
    {l: 'Anbar', v: 96, c: C.lime},
  ];
  const bars = [38, 62, 48, 80, 66, 92, 74];
  const days = ['B.e', 'Ç.a', 'Ç', 'C.a', 'C', 'Ş', 'B'];
  const donut = tween(f, 150, 220, 0, 0.72);
  const R = 70, circ = 2 * Math.PI * R;
  const rows = ['Yeni sifariş #1042', 'Ödəniş təsdiqləndi', 'Hesabat hazırdır'];
  return (
    <AbsoluteFill>
      <Bg accent={C.violet} accent2={C.cyan} />
      <AbsoluteFill style={{top: 230}}>
        <Reveal at={0} size={38} weight={700} color={C.violet}>02 / BİZNES İDARƏETMƏ SİSTEMLƏRİ</Reveal>
        <Reveal at={8} size={100} weight={900}>Hər şey bir</Reveal>
        <Reveal at={16} size={100} weight={900} color={C.cyan}>paneldə</Reveal>
      </AbsoluteFill>

      {kpis.map((k, i) => {
        const p = tween(f, 40 + i * 12, 100 + i * 12, 0, k.v, (n) => n);
        return (
          <Card key={k.l} x={80 + i * 313} y={560} w={294} h={190} at={30 + i * 10}>
            <div style={{padding: 26, fontFamily: FONT}}>
              <div style={{fontSize: 26, color: C.dim, fontWeight: 500}}>{k.l}</div>
              <div style={{fontSize: 84, fontWeight: 900, color: C.white, letterSpacing: -3}}>{Math.round(p)}</div>
              <div style={{height: 8, width: 90, borderRadius: 4, background: k.c, marginTop: -4}} />
            </div>
          </Card>
        );
      })}

      <Card x={80} y={780} w={920} h={400} at={60}>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 30, color: C.white, padding: '26px 34px'}}>
          Həftəlik satış
        </div>
        <div style={{position: 'absolute', left: 50, right: 50, bottom: 60, top: 100, display: 'flex', alignItems: 'flex-end', gap: 22}}>
          {bars.map((b, i) => {
            const p = tween(f, 90 + i * 8, 130 + i * 8);
            return (
              <div key={i} style={{flex: 1, textAlign: 'center'}}>
                <div style={{height: b * 2.6 * p, borderRadius: 14, background: `linear-gradient(${C.cyan}, ${C.violet})`}} />
                <div style={{fontFamily: FONT, fontSize: 22, color: C.dim, marginTop: 10}}>{days[i]}</div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card x={80} y={1210} w={380} h={270} at={110}>
        <svg width={380} height={270}>
          <circle cx={190} cy={135} r={R} fill="none" stroke={C.line} strokeWidth={24} />
          <circle
            cx={190} cy={135} r={R} fill="none" stroke={C.lime} strokeWidth={24}
            strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - donut)}
            transform="rotate(-90 190 135)"
          />
          <text x={190} y={148} textAnchor="middle" fill="#fff" fontFamily={FONT} fontWeight={800} fontSize={40}>
            {Math.round(donut * 100)}%
          </text>
        </svg>
      </Card>

      <Card x={490} y={1210} w={510} h={270} at={125}>
        <div style={{padding: '22px 28px', fontFamily: FONT}}>
          {rows.map((r, i) => {
            const p = tween(f, 170 + i * 16, 190 + i * 16);
            return (
              <div key={r} style={{display: 'flex', alignItems: 'center', gap: 16, height: 74, opacity: p, transform: `translateX(${(1 - p) * 40}px)`}}>
                <div style={{width: 18, height: 18, borderRadius: 9, background: [C.violet, C.lime, C.cyan][i]}} />
                <div style={{fontSize: 27, fontWeight: 700, color: C.white}}>{r}</div>
              </div>
            );
          })}
        </div>
      </Card>
      <div style={{position: 'absolute', left: 80, top: 1500, fontFamily: FONT, fontSize: 20, color: C.dim, opacity: tween(f, 60, 80)}}>
        * Rəqəmlər nümunə məqsədlidir
      </div>
    </AbsoluteFill>
  );
};

/* ───────── S5: Veb saytlar (360f) ───────── */
export const SceneWeb: React.FC = () => {
  const f = useCurrentFrame();
  const bw = tween(f, 10, 40);
  const cursorX = tween(f, 200, 250, 760, 330);
  const cursorY = tween(f, 200, 250, 1080, 940);
  const click = f > 258 && f < 280;
  const code = [
    '<Hero title="Sizin brend" />',
    '<Services items={3} />',
    '<Button>Sifariş et</Button>',
  ];
  return (
    <AbsoluteFill>
      <Bg accent={C.cyan} accent2={C.lime} />
      <AbsoluteFill style={{top: 230}}>
        <Reveal at={0} size={38} weight={700} color={C.cyan}>03 / VEB SAYTLAR</Reveal>
        <Reveal at={8} size={100} weight={900}>Müasir, sürətli,</Reveal>
        <Reveal at={16} size={100} weight={900} color={C.lime}>mobilə uyğun</Reveal>
      </AbsoluteFill>

      <div
        style={{
          position: 'absolute', left: 80, top: 560, width: 920, height: 600,
          borderRadius: 30, background: '#0d1230', border: `2px solid ${C.line}`,
          overflow: 'hidden', opacity: bw, transform: `translateY(${(1 - bw) * 80}px) scale(${0.94 + 0.06 * bw})`,
          boxShadow: `0 40px 120px ${C.cyan}22`,
        }}
      >
        <div style={{height: 64, background: 'rgba(255,255,255,.06)', display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 24}}>
          {[C.coral, C.lime, C.cyan].map((c) => <div key={c} style={{width: 16, height: 16, borderRadius: 8, background: c}} />)}
          <div style={{marginLeft: 20, height: 34, width: 400, borderRadius: 17, background: 'rgba(255,255,255,.08)', fontFamily: FONT, fontSize: 18, color: C.dim, lineHeight: '34px', paddingLeft: 18}}>
            sizin-sayt.az
          </div>
        </div>
        {/* nav */}
        <div style={{display: 'flex', justifyContent: 'space-between', padding: '24px 40px', opacity: tween(f, 40, 56)}}>
          <div style={{width: 120, height: 22, borderRadius: 11, background: C.cyan}} />
          <div style={{display: 'flex', gap: 22}}>
            {[0, 1, 2].map((i) => <div key={i} style={{width: 70, height: 16, borderRadius: 8, background: 'rgba(255,255,255,.25)'}} />)}
          </div>
        </div>
        {/* hero */}
        <div style={{padding: '10px 40px'}}>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 62, color: C.white, lineHeight: 1.05, opacity: tween(f, 60, 80), transform: `translateY(${(1 - tween(f, 60, 80)) * 30}px)`}}>
            Biznesinizi
            <br />
            onlayn <span style={{color: C.lime}}>böyüdün</span>
          </div>
          <div style={{marginTop: 24, height: 60, width: 250, borderRadius: 30, background: f > 268 ? C.lime : C.cyan, fontFamily: FONT, fontWeight: 800, fontSize: 26, color: '#08101f', textAlign: 'center', lineHeight: '60px', opacity: tween(f, 90, 106), transform: `scale(${click ? 0.94 : 1})`}}>
            Sifariş et
          </div>
        </div>
        {/* cards */}
        <div style={{position: 'absolute', left: 40, right: 40, bottom: 36, display: 'flex', gap: 22}}>
          {[C.violet, C.coral, C.cyan].map((c, i) => {
            const p = tween(f, 120 + i * 14, 146 + i * 14);
            return (
              <div key={i} style={{flex: 1, height: 190, borderRadius: 22, background: `${c}33`, border: `2px solid ${c}`, opacity: p, transform: `translateY(${(1 - p) * 50}px)`}}>
                <div style={{margin: 22, width: 54, height: 54, borderRadius: 16, background: c}} />
                <div style={{margin: '0 22px', height: 14, borderRadius: 7, background: 'rgba(255,255,255,.4)', width: '60%'}} />
                <div style={{margin: '14px 22px', height: 12, borderRadius: 6, background: 'rgba(255,255,255,.2)', width: '85%'}} />
              </div>
            );
          })}
        </div>
      </div>

      {/* cursor */}
      <div style={{position: 'absolute', left: cursorX, top: cursorY, opacity: tween(f, 190, 205), width: 0, height: 0}}>
        {click && <div style={{position: 'absolute', left: -40, top: -40, width: 80, height: 80, borderRadius: 40, border: `4px solid ${C.lime}`, transform: `scale(${(f - 258) / 14})`, opacity: 1 - (f - 258) / 22}} />}
        <svg width={50} height={50} viewBox="0 0 24 24"><path d="M3 2l16 9-7 2-3 7z" fill="#fff" stroke="#000" strokeWidth={1} /></svg>
      </div>

      {/* code */}
      <div style={{position: 'absolute', left: 80, top: 1200, width: 920, height: 250, borderRadius: 28, background: '#070a18', border: `2px solid ${C.line}`, padding: '28px 36px', opacity: tween(f, 150, 170)}}>
        {code.map((l, i) => {
          const start = 165 + i * 28;
          const n = Math.max(0, Math.min(l.length, Math.floor((f - start) * 1.6)));
          return (
            <div key={i} style={{fontFamily: 'monospace', fontSize: 34, color: [C.cyan, C.violet, C.lime][i], height: 62}}>
              {l.slice(0, n)}
              {n < l.length && n > 0 ? '▍' : ''}
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 80, top: 1470, display: 'flex', gap: 18}}>
        <Chip label="Responsive" at={260} color={C.cyan} size={30} />
        <Chip label="SEO" at={272} color={C.lime} size={30} />
        <Chip label="Sürətli" at={284} color={C.violet} size={30} />
      </div>
    </AbsoluteFill>
  );
};

/* ───────── S6: Proses (210f) ───────── */
export const SceneProcess: React.FC = () => {
  const f = useCurrentFrame();
  const steps = [
    {n: '1', t: 'Ssenari', d: 'Ideya, hekayə, məqsəd', c: C.violet},
    {n: '2', t: 'Prompt', d: 'Dəqiq vizual təsvir', c: C.coral},
    {n: '3', t: 'İstehsal', d: 'Video, sistem, sayt', c: C.cyan},
    {n: '4', t: 'Təhvil', d: 'Paylaşıma hazır', c: C.lime},
  ];
  const line = tween(f, 20, 130);
  return (
    <AbsoluteFill>
      <Bg accent={C.lime} accent2={C.violet} />
      <AbsoluteFill style={{top: 230}}>
        <Reveal at={0} size={38} weight={700} color={C.lime}>NECƏ İŞLƏYİRİK</Reveal>
        <Reveal at={8} size={100} weight={900}>4 addımda nəticə</Reveal>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 150, top: 600, width: 6, height: 780 * line, background: `linear-gradient(${C.violet}, ${C.lime})`, borderRadius: 3}} />
      {steps.map((s, i) => {
        const p = tween(f, 25 + i * 28, 55 + i * 28);
        return (
          <div key={s.n} style={{position: 'absolute', left: 80, top: 560 + i * 260, display: 'flex', alignItems: 'center', gap: 44, opacity: p, transform: `translateX(${(1 - p) * -120}px)`}}>
            <div style={{width: 150, height: 150, borderRadius: 75, background: s.c, fontFamily: FONT, fontWeight: 900, fontSize: 80, color: '#0a0e1f', textAlign: 'center', lineHeight: '150px', boxShadow: `0 0 60px ${s.c}88`, transform: `scale(${0.7 + 0.3 * p})`}}>
              {s.n}
            </div>
            <div style={{fontFamily: FONT}}>
              <div style={{fontSize: 78, fontWeight: 900, color: C.white, letterSpacing: -2}}>{s.t}</div>
              <div style={{fontSize: 38, fontWeight: 500, color: C.dim}}>{s.d}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ───────── S7: CTA (150f) ───────── */
export const SceneCta: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = 1 + Math.sin(f / 7) * 0.035;
  const glow = 40 + Math.sin(f / 7) * 25;
  return (
    <AbsoluteFill>
      <Bg accent={C.violet} accent2={C.coral} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <Reveal at={0} size={110} weight={900}>Layihənizi</Reveal>
        <Reveal at={8} size={110} weight={900} color={C.cyan}>birlikdə quraq</Reveal>
        <div style={{height: 60}} />
        <div
          style={{
            fontFamily: FONT, fontWeight: 800, fontSize: 56, color: '#fff',
            padding: '36px 90px', borderRadius: 999,
            background: `linear-gradient(90deg, ${C.violet}, ${C.coral})`,
            transform: `scale(${tween(f, 30, 50, 0.6, 1) * pulse})`,
            opacity: tween(f, 30, 46), boxShadow: `0 0 ${glow}px ${C.violet}`,
          }}
        >
          Mesaj yazın
        </div>
        <div style={{height: 70}} />
        <Reveal at={60} size={48} weight={700} color={C.dim}>Şahin Səlimov</Reveal>
        <Reveal at={68} size={36} weight={500} color={C.dim}>AI Reklam · Biznes Sistemləri · Veb Saytlar</Reveal>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
