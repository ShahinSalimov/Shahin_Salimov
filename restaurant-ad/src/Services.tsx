import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Easing, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT, Words, ease} from './kit';

/* ============ Parametrlər ============ */
/** Instagram istifadəçi adını bura yazın (məs. "@sahin.ai"). Boş qalarsa mətn göstərilmir, yalnız ikon qalır. */
export const INSTAGRAM = '';
export const BRAND = 'Şahin Səlimov';
export const SV_TOTAL = 900; // 30 san @ 30fps

const K = {violet: '#6C4DFF', coral: '#FF4F6D', ink: '#1A1326', paper: '#FBF1EE'};

/* ============ Açıq -> tünd keçid konteksti ============ */
const Dk = createContext(0);
const useDark = () => useContext(Dk);
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const x = hex(a), y = hex(b);
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`;
};
const useFg = () => mix(K.ink, '#FFFFFF', useDark());
const useMuted = () => {
  const d = useDark();
  return d > 0.5 ? 'rgba(255,255,255,0.5)' : 'rgba(26,19,38,0.5)';
};
const useCard = () => {
  const d = useDark();
  return {
    background: d > 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.82)',
    border: `2px solid ${d > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.9)'}`,
    boxShadow: d > 0.5 ? '0 30px 80px rgba(0,0,0,0.45)' : '0 30px 80px rgba(108,77,255,0.16)',
  };
};

/* ============ Fon ============ */
const Bg: React.FC = () => {
  const f = useCurrentFrame();
  const d = useDark();
  const light = [
    {x: 160, y: 260, r: 900, c: 'rgba(255,170,190,0.65)'},
    {x: 940, y: 820, r: 980, c: 'rgba(190,170,255,0.6)'},
    {x: 220, y: 1560, r: 900, c: 'rgba(255,205,160,0.6)'},
    {x: 900, y: 1800, r: 760, c: 'rgba(255,150,170,0.45)'},
  ];
  const dark = [
    {x: 160, y: 300, r: 900, c: 'rgba(108,77,255,0.45)'},
    {x: 960, y: 900, r: 900, c: 'rgba(255,79,109,0.32)'},
    {x: 200, y: 1620, r: 1000, c: 'rgba(255,79,109,0.38)'},
  ];
  const layer = (set: typeof light, o: number, base: string) => (
    <AbsoluteFill style={{background: base, opacity: o}}>
      {set.map((b, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: b.x - b.r / 2 + Math.sin(f * 0.012 + i * 1.7) * 90,
            top: b.y - b.r / 2 + Math.cos(f * 0.01 + i * 2.1) * 110,
            width: b.r,
            height: b.r,
            background: `radial-gradient(circle, ${b.c} 0%, transparent 68%)`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill>
      {layer(dark, 1, '#14091F')}
      {layer(light, 1 - d, K.paper)}
    </AbsoluteFill>
  );
};

/* ============ Kiçik hissələr ============ */
const InstaIcon: React.FC<{size?: number; color: string}> = ({size = 46, color}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={3.6}>
    <rect x="5" y="5" width="38" height="38" rx="12" />
    <circle cx="24" cy="24" r="9" />
    <circle cx="35" cy="13" r="1.6" fill={color} stroke="none" />
  </svg>
);

const Hud: React.FC = () => {
  const fg = useFg();
  const f = useCurrentFrame();
  const o = ease(f, 4, 24);
  return (
    <div style={{position: 'absolute', top: 78, left: 70, right: 70, display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: o}}>
      <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 26, letterSpacing: 7, color: fg, opacity: 0.7}}>{BRAND.toUpperCase()}</div>
      <InstaIcon size={42} color={fg} />
    </div>
  );
};

const Fade: React.FC<{dur: number; children: React.ReactNode; out?: number}> = ({dur, children, out = 12}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [dur - out, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const y = interpolate(f, [dur - out, dur], [0, -50], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{opacity: o, transform: `translateY(${y}px)`}}>{children}</AbsoluteFill>;
};

const useSp = (delay: number, damping = 14, stiffness = 130) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config: {damping, stiffness, mass: 0.8}});
};

const Pill: React.FC<{delay: number; children: React.ReactNode; accent?: boolean}> = ({delay, children, accent}) => {
  const p = useSp(delay);
  const fg = useFg();
  return (
    <div
      style={{
        opacity: Math.min(1, p * 2.5),
        transform: `translateY(${(1 - p) * 40}px) scale(${0.8 + 0.2 * p})`,
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: 38,
        padding: '16px 36px',
        borderRadius: 100,
        color: accent ? '#fff' : fg,
        background: accent ? `linear-gradient(135deg, ${K.violet}, ${K.coral})` : 'transparent',
        border: accent ? 'none' : `3px solid ${fg}`,
      }}
    >
      {children}
    </div>
  );
};

/* ============ S1: Hook (0 - 4 san) ============ */
const S1: React.FC = () => {
  const fg = useFg();
  return (
    <Fade dur={120}>
      <div style={{position: 'absolute', left: 70, right: 70, top: 560}}>
        <Words parts={[['Biznesiniz üçün', fg], ['hər şey', fg], ['AI ilə.', K.coral]]} size={128} delay={6} align="left" lh={1.08} weight={800} />
      </div>
      <div style={{position: 'absolute', left: 70, right: 70, top: 1130, display: 'flex', flexWrap: 'wrap', gap: 20}}>
        <Pill delay={60} accent>AI Video</Pill>
        <Pill delay={68}>Veb sayt</Pill>
        <Pill delay={76}>Sistem</Pill>
        <Pill delay={84}>Avtomatlaşdırma</Pill>
      </div>
    </Fade>
  );
};

/* ============ S2: Xidmət kartları ============ */
const PANEL_W = 860;
const PANEL_H = 800;

const Phone: React.FC = () => {
  const f = useCurrentFrame();
  const p = useSp(4, 15, 120);
  const sweep = ((f * 7) % 700) - 150;
  const prog = ease(f, 14, 64);
  const secs = Math.min(9, Math.floor(f / 7));
  const steps = ['Ssenari', 'Prompt', 'Render', 'Paylaşım'];
  const fg = useFg();
  return (
    <div style={{position: 'relative', width: '100%', height: '100%'}}>
      <div style={{position: 'absolute', left: 60, top: 36, width: 380, height: 728, borderRadius: 60, background: '#0E0818', padding: 12, transform: `scale(${0.85 + 0.15 * p})`, opacity: p, boxShadow: '0 24px 60px rgba(26,19,38,0.35)'}}>
        <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 50, overflow: 'hidden', background: `linear-gradient(170deg, #2a1b6e, ${K.violet} 45%, ${K.coral})`}}>
          <div style={{position: 'absolute', left: 90 + Math.sin(f * 0.08) * 20, top: 250, width: 170, height: 170, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #fff, #ffd5dd 35%, rgba(255,79,109,0.2) 70%)', boxShadow: '0 0 90px rgba(255,255,255,0.55)'}} />
          <div style={{position: 'absolute', top: 0, bottom: 0, left: sweep, width: 90, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)', transform: 'skewX(-18deg)'}} />
          <div style={{position: 'absolute', top: 30, left: 30, display: 'flex', alignItems: 'center', gap: 10, fontFamily: FONT, fontWeight: 700, fontSize: 22, color: '#fff'}}>
            <div style={{width: 16, height: 16, borderRadius: '50%', background: '#ff3b3b', opacity: Math.floor(f / 8) % 2 ? 0.25 : 1}} /> REC
          </div>
          <div style={{position: 'absolute', top: 30, right: 30, fontFamily: FONT, fontWeight: 700, fontSize: 22, color: '#fff'}}>0:0{secs}</div>
          <div style={{position: 'absolute', left: 30, right: 30, bottom: 36, height: 8, borderRadius: 8, background: 'rgba(255,255,255,0.3)'}}>
            <div style={{width: `${prog * 100}%`, height: '100%', borderRadius: 8, background: '#fff'}} />
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 500, top: 130, display: 'flex', flexDirection: 'column', gap: 26}}>
        {steps.map((s, i) => {
          const q = spring({frame: f - (22 + i * 9), fps: 30, config: {damping: 14, stiffness: 140, mass: 0.7}});
          return (
            <div key={s} style={{opacity: Math.min(1, q * 2.5), transform: `translateX(${(1 - q) * 60}px)`, display: 'flex', alignItems: 'center', gap: 18, fontFamily: FONT, fontWeight: 700, fontSize: 40, color: fg}}>
              <div style={{width: 54, height: 54, borderRadius: 18, background: `linear-gradient(135deg, ${K.violet}, ${K.coral})`, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30}}>✓</div>
              {s}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Browser: React.FC = () => {
  const f = useCurrentFrame();
  const p = useSp(2, 15, 120);
  const click = f > 46 && f < 56 ? 0.92 : 1;
  const cur = ease(f, 22, 46);
  return (
    <div style={{position: 'absolute', inset: 40, borderRadius: 36, overflow: 'hidden', background: '#fff', boxShadow: '0 20px 60px rgba(26,19,38,0.2)', transform: `scale(${0.9 + 0.1 * p})`, opacity: p}}>
      <div style={{height: 76, background: '#F1EDF7', display: 'flex', alignItems: 'center', gap: 12, padding: '0 28px'}}>
        {['#ff6b6b', '#ffd166', '#5ad49b'].map((c) => (
          <div key={c} style={{width: 18, height: 18, borderRadius: '50%', background: c}} />
        ))}
        <div style={{marginLeft: 24, flex: 1, height: 38, borderRadius: 20, background: '#fff', fontFamily: FONT, fontWeight: 500, fontSize: 22, color: '#8a809e', display: 'flex', alignItems: 'center', paddingLeft: 20}}>saytiniz.az</div>
      </div>
      <div style={{padding: '50px 54px'}}>
        {[460, 360].map((w, i) => (
          <div key={i} style={{height: 46, width: ease(f, 8 + i * 8, 28 + i * 8) * w, borderRadius: 14, background: i ? K.violet : '#1A1326', marginBottom: 20}} />
        ))}
        <div style={{height: 20, width: ease(f, 24, 44) * 620, borderRadius: 10, background: '#d9d3e6', marginTop: 24}} />
        <div style={{height: 20, width: ease(f, 28, 48) * 520, borderRadius: 10, background: '#d9d3e6', marginTop: 14}} />
        <div style={{marginTop: 44, width: 250, height: 74, borderRadius: 40, background: `linear-gradient(135deg, ${K.violet}, ${K.coral})`, color: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${click})`}}>Əlaqə</div>
        <div style={{display: 'flex', gap: 22, marginTop: 50}}>
          {[0, 1, 2].map((i) => {
            const q = spring({frame: f - (30 + i * 7), fps: 30, config: {damping: 13, stiffness: 140, mass: 0.7}});
            return <div key={i} style={{flex: 1, height: 150, borderRadius: 24, background: ['#EFE9FF', '#FFE6EB', '#FFEFE0'][i], opacity: q, transform: `translateY(${(1 - q) * 40}px)`}} />;
          })}
        </div>
      </div>
      <svg style={{position: 'absolute', left: 120 + (1 - cur) * 400, top: 560 + (1 - cur) * 120, opacity: cur > 0.02 ? 1 : 0}} width="54" height="54" viewBox="0 0 24 24">
        <path d="M3 2l7 18 2.6-7.4L20 10z" fill="#1A1326" stroke="#fff" strokeWidth="1.5" />
      </svg>
    </div>
  );
};

const Dashboard: React.FC = () => {
  const f = useCurrentFrame();
  const p = useSp(2, 15, 120);
  const tiles: [string, string, number[]][] = [
    ['Sifarişlər', K.violet, [0.4, 0.65, 0.5, 0.85]],
    ['Anbar', K.coral, [0.7, 0.5, 0.6, 0.4]],
    ['Hesabat', '#F5A524', [0.3, 0.45, 0.7, 0.9]],
  ];
  const draw = ease(f, 30, 78);
  const path = 'M 0 150 C 80 140, 120 90, 200 100 S 330 40, 420 60 S 560 10, 640 20';
  return (
    <div style={{position: 'absolute', inset: 40, borderRadius: 36, background: '#fff', boxShadow: '0 20px 60px rgba(26,19,38,0.2)', display: 'flex', overflow: 'hidden', transform: `scale(${0.9 + 0.1 * p})`, opacity: p}}>
      <div style={{width: 110, background: '#1A1326', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34, paddingTop: 50}}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{width: 46, height: 46, borderRadius: 14, background: i === 0 ? `linear-gradient(135deg, ${K.violet}, ${K.coral})` : 'rgba(255,255,255,0.18)'}} />
        ))}
      </div>
      <div style={{flex: 1, padding: '44px 40px'}}>
        <div style={{display: 'flex', gap: 20}}>
          {tiles.map(([label, color, bars], i) => {
            const q = spring({frame: f - (8 + i * 7), fps: 30, config: {damping: 13, stiffness: 140, mass: 0.7}});
            return (
              <div key={label} style={{flex: 1, height: 250, borderRadius: 26, background: '#F6F2FB', padding: 22, opacity: q, transform: `translateY(${(1 - q) * 40}px)`}}>
                <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 24, color: '#4a4160'}}>{label}</div>
                <div style={{display: 'flex', alignItems: 'flex-end', gap: 12, height: 150, marginTop: 20}}>
                  {bars.map((b, j) => (
                    <div key={j} style={{flex: 1, height: `${ease(f, 20 + i * 6 + j * 4, 44 + i * 6 + j * 4) * b * 100}%`, borderRadius: 10, background: color}} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <div style={{marginTop: 28, height: 300, borderRadius: 26, background: '#F6F2FB', padding: 24}}>
          <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 24, color: '#4a4160'}}>Satış dinamikası</div>
          <svg width="100%" height="200" viewBox="0 0 640 170" style={{marginTop: 8}}>
            <path d={path} fill="none" stroke={K.coral} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
          </svg>
        </div>
      </div>
    </div>
  );
};

const Automation: React.FC = () => {
  const f = useCurrentFrame();
  const nodes = ['Sorğu gəldi', 'AI cavab hazırlayır', 'CRM-ə yazılır', 'Müştəriyə mesaj'];
  const travel = ease(f, 14, 84) * 3; // 0..3
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {nodes.map((n, i) => {
        const q = spring({frame: f - (4 + i * 8), fps: 30, config: {damping: 13, stiffness: 140, mass: 0.7}});
        const lit = travel >= i - 0.05;
        const y = 36 + i * 195;
        return (
          <React.Fragment key={n}>
            {i < 3 && (
              <div style={{position: 'absolute', left: PANEL_W / 2 - 3, top: y + 130, width: 6, height: 65, background: 'rgba(108,77,255,0.25)', borderRadius: 3}}>
                <div style={{width: '100%', height: `${Math.max(0, Math.min(1, travel - i)) * 100}%`, background: K.coral, borderRadius: 3}} />
              </div>
            )}
            <div
              style={{
                position: 'absolute',
                left: 120,
                width: PANEL_W - 240,
                top: y,
                height: 130,
                borderRadius: 34,
                background: lit ? `linear-gradient(135deg, ${K.violet}, ${K.coral})` : 'rgba(255,255,255,0.9)',
                boxShadow: '0 16px 40px rgba(26,19,38,0.15)',
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                padding: '0 34px',
                opacity: q,
                transform: `translateY(${(1 - q) * 50}px) scale(${lit ? 1.02 : 1})`,
                fontFamily: FONT,
                fontWeight: 700,
                fontSize: 38,
                color: lit ? '#fff' : '#1A1326',
              }}
            >
              <div style={{width: 62, height: 62, borderRadius: 20, background: lit ? 'rgba(255,255,255,0.25)' : '#EFE9FF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, color: lit ? '#fff' : K.violet}}>{i + 1}</div>
              {n}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

const SERVICES = [
  {t: 'AI reklam videoları', short: 'AI reklam videoları', C: Phone},
  {t: 'Veb saytlar', short: 'Veb saytlar', C: Browser},
  {t: 'Biznes idarəetmə sistemləri', short: 'İdarəetmə sistemləri', C: Dashboard},
  {t: 'n8n ilə avtomatlaşdırma', short: 'n8n avtomatlaşdırma', C: Automation},
];
export const CARD_LEN = 68;

const ServiceCard: React.FC<{i: number}> = ({i}) => {
  const f = useCurrentFrame();
  const fg = useFg();
  const muted = useMuted();
  const card = useCard();
  const inP = spring({frame: f, fps: 30, config: {damping: 16, stiffness: 120, mass: 0.8}});
  const outP = i === 3 ? 0 : ease(f, CARD_LEN - 10, CARD_LEN);
  const x = (1 - inP) * 220 - outP * 220;
  const o = Math.min(1, inP * 2) * (1 - outP);
  const C = SERVICES[i].C;
  return (
    <AbsoluteFill style={{opacity: o, transform: `translateX(${x}px)`}}>
      <div style={{position: 'absolute', left: 74, top: 260, width: PANEL_W, fontFamily: FONT, fontWeight: 700, fontSize: 36, color: muted}}>Xidmətlərimiz · 0{i + 1} / 04</div>
      <div style={{position: 'absolute', left: 110, top: 380, width: PANEL_W, height: PANEL_H, borderRadius: 56, ...card, overflow: 'hidden'}}>
        <C />
      </div>
      <div style={{position: 'absolute', left: 74, top: 1250, right: 74}}>
        <Words parts={[[SERVICES[i].t, fg]]} size={78} delay={6} align="left" lh={1.08} weight={800} />
      </div>
      <div style={{position: 'absolute', left: 74, top: 1560, display: 'flex', flexDirection: 'column', gap: 10}}>
        {SERVICES.map((s, j) => {
          if (j > i) return null;
          return (
            <div key={s.t} style={{fontFamily: FONT, fontWeight: j === i ? 700 : 500, fontSize: 40, color: j === i ? fg : muted, opacity: j === i ? 1 : 0.7}}>
              {s.short}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ============ S3: Necə işləyirik (390 - 600) ============ */
const STEPS = [
  ['Brif', 'Ehtiyacınızı dinləyirik'],
  ['Ssenari', 'Hekayə və prompt-lar yazılır'],
  ['AI istehsal', 'Video, sayt, sistem hazırlanır'],
  ['Təhvil', 'Instagram, TikTok üçün hazır format'],
];
const S3: React.FC = () => {
  const f = useCurrentFrame();
  const fg = useFg();
  const muted = useMuted();
  const fill = ease(f, 24, 170);
  return (
    <Fade dur={210}>
      <div style={{position: 'absolute', left: 74, top: 300}}>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 36, color: muted, marginBottom: 14}}>Proses</div>
        <Words parts={[['Necə', fg], ['işləyirik?', K.coral]]} size={110} delay={2} align="left" />
      </div>
      <div style={{position: 'absolute', left: 120, top: 700, width: 8, height: 1000, borderRadius: 4, background: 'rgba(255,255,255,0.12)'}}>
        <div style={{width: '100%', height: `${fill * 100}%`, borderRadius: 4, background: `linear-gradient(${K.violet}, ${K.coral})`}} />
      </div>
      {STEPS.map(([t, s], i) => {
        const q = spring({frame: f - (24 + i * 46), fps: 30, config: {damping: 14, stiffness: 130, mass: 0.8}});
        return (
          <div key={t} style={{position: 'absolute', left: 74, top: 680 + i * 250, display: 'flex', alignItems: 'center', gap: 44, opacity: Math.min(1, q * 2.5), transform: `translateX(${(1 - q) * 90}px)`}}>
            <div style={{width: 100, height: 100, borderRadius: '50%', background: `linear-gradient(135deg, ${K.violet}, ${K.coral})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 48, color: '#fff', boxShadow: '0 0 50px rgba(255,79,109,0.4)'}}>{i + 1}</div>
            <div>
              <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 68, color: fg}}>{t}</div>
              <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 36, color: muted, marginTop: 4}}>{s}</div>
            </div>
          </div>
        );
      })}
    </Fade>
  );
};

/* ============ S4: Alətlər (600 - 780) ============ */
const TOOLS = ['Claude', 'ChatGPT', 'n8n', 'OpenAI'];
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const fg = useFg();
  const muted = useMuted();
  const card = useCard();
  return (
    <Fade dur={180}>
      <div style={{position: 'absolute', left: 74, right: 74, top: 330}}>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 36, color: muted, marginBottom: 14}}>Alətlərimiz</div>
        <Words parts={[['Realistic', fg], ['üslub.', K.coral], ['Ən güclü', fg], ['AI alətləri.', fg]]} size={104} delay={2} align="left" lh={1.08} />
      </div>
      <div style={{position: 'absolute', left: 74, right: 74, top: 960, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28}}>
        {TOOLS.map((t, i) => {
          const q = spring({frame: f - (22 + i * 16), fps: 30, config: {damping: 12, stiffness: 150, mass: 0.7}});
          return (
            <div key={t} style={{height: 190, borderRadius: 44, ...card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 60, color: fg, opacity: Math.min(1, q * 2.5), transform: `scale(${0.6 + 0.4 * q}) rotate(${(1 - q) * (i % 2 ? 8 : -8)}deg)`}}>
              {t}
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 74, right: 74, top: 1500, fontFamily: FONT, fontWeight: 500, fontSize: 42, color: muted, opacity: ease(f, 100, 120)}}>
        Format və müddət — sifarişə görə.
      </div>
    </Fade>
  );
};

/* ============ S5: CTA (780 - 900) ============ */
const S5: React.FC = () => {
  const f = useCurrentFrame();
  const fg = '#fff';
  const grow = interpolate(f, [0, 26], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const dot = useSp(52, 12, 150);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 960,
          width: 2600,
          height: 2600,
          marginLeft: -1300,
          marginTop: -1300,
          borderRadius: '50%',
          background: `linear-gradient(135deg, ${K.violet}, ${K.coral})`,
          transform: `scale(${grow})`,
        }}
      />
      <div style={{position: 'absolute', left: 74, right: 74, top: 640, opacity: ease(f, 36, 52)}}>
        <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 46, color: 'rgba(255,255,255,0.75)'}}>Növbəti layihə sizinki.</div>
      </div>
      <div style={{position: 'absolute', left: 74, right: 74, top: 740}}>
        <Words parts={[['Şahin', fg], ['Səlimov', fg]]} size={150} delay={40} align="left" lh={1.02} />
        <div style={{width: 40, height: 40, borderRadius: '50%', background: '#fff', marginTop: 24, transform: `scale(${dot})`}} />
      </div>
      <div style={{position: 'absolute', left: 74, right: 74, top: 1190, display: 'flex', flexWrap: 'wrap', gap: 18, opacity: ease(f, 60, 76)}}>
        {['AI reklam', 'Veb sayt', 'Sistem', 'Avtomatlaşdırma'].map((t) => (
          <div key={t} style={{fontFamily: FONT, fontWeight: 700, fontSize: 34, color: '#fff', padding: '12px 28px', borderRadius: 60, border: '3px solid rgba(255,255,255,0.55)'}}>{t}</div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 74, top: 1420, display: 'flex', alignItems: 'center', gap: 24, opacity: ease(f, 74, 92)}}>
        <InstaIcon size={78} color="#fff" />
        {INSTAGRAM ? <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 56, color: '#fff'}}>{INSTAGRAM}</div> : null}
      </div>
    </AbsoluteFill>
  );
};

/* ============ Kompozisiya ============ */
export const Services: React.FC = () => {
  const f = useCurrentFrame();
  const dark = ease(f, 385, 415);
  return (
    <Dk.Provider value={dark}>
      <Bg />
      <Hud />
      <Sequence from={0} durationInFrames={120}><S1 /></Sequence>
      {SERVICES.map((_, i) => (
        <Sequence key={i} from={120 + i * CARD_LEN} durationInFrames={i === 3 ? 270 - 3 * CARD_LEN : CARD_LEN}>
          <ServiceCard i={i} />
        </Sequence>
      ))}
      <Sequence from={390} durationInFrames={210}><S3 /></Sequence>
      <Sequence from={600} durationInFrames={180}><S4 /></Sequence>
      <Sequence from={780} durationInFrames={120}><S5 /></Sequence>
    </Dk.Provider>
  );
};
