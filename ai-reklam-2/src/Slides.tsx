import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, FontLoader, G, S, T} from './theme';

type Bg = 'blue' | 'cream' | 'ink' | 'lime';
const BG: Record<Bg, {bg: string; title: string; accent: string; body: string; card: string}> = {
  blue: {bg: C.blue, title: C.cream, accent: C.lime, body: 'rgba(245,240,230,.9)', card: C.cream},
  cream: {bg: C.cream, title: C.ink, accent: C.blue, body: 'rgba(11,11,16,.8)', card: C.ink},
  ink: {bg: C.ink, title: C.cream, accent: C.lime, body: 'rgba(245,240,230,.85)', card: C.cream},
  lime: {bg: C.lime, title: C.ink, accent: C.blue, body: 'rgba(11,11,16,.85)', card: C.ink},
};

const Logo: React.FC<{size: number; fg: string; accent: string}> = ({size, fg, accent}) => {
  const R = size * 0.4, c = size / 2, circ = 2 * Math.PI * R;
  return (
    <div style={{position: 'relative', width: size, height: size}}>
      <svg width={size} height={size}>
        <circle cx={c} cy={c} r={R + size * 0.08} fill="none" stroke={fg} strokeOpacity={0.25} strokeWidth={size * 0.012} />
        <circle cx={c} cy={c} r={R} fill="none" stroke={accent} strokeWidth={size * 0.06} strokeLinecap="round" strokeDasharray={`${circ * 0.78} ${circ}`} transform={`rotate(-70 ${c} ${c})`} />
        <circle cx={c + (R + size * 0.08) * Math.cos(0.9)} cy={c + (R + size * 0.08) * Math.sin(0.9)} r={size * 0.035} fill={fg} />
      </svg>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: G, fontWeight: 900, fontSize: size * 0.36, color: fg, letterSpacing: -size * 0.02}}>AI</div>
    </div>
  );
};

const Phone: React.FC = () => (
  <div style={{width: 360, height: 620, borderRadius: 56, border: `10px solid ${C.ink}`, background: `linear-gradient(160deg, ${C.lime}, ${C.cream})`, position: 'relative', overflow: 'hidden'}}>
    {[0, 1, 2].map((k) => <div key={k} style={{position: 'absolute', left: 170 - 90 - k * 45, top: 270 - 90 - k * 45, width: 180 + k * 90, height: 180 + k * 90, borderRadius: '50%', border: `${5 - k}px solid ${C.blue}`, opacity: 1 - k * 0.25}} />)}
    <div style={{position: 'absolute', left: 130, top: 230, width: 80, height: 80, borderRadius: 40, background: C.blue}} />
    <div style={{position: 'absolute', left: 28, bottom: 36, right: 28, height: 10, borderRadius: 5, background: 'rgba(11,11,16,.2)'}}><div style={{width: '62%', height: '100%', background: C.ink, borderRadius: 5}} /></div>
  </div>
);
const Dash: React.FC = () => (
  <div style={{width: 900, height: 560, borderRadius: 36, background: C.cream, border: `8px solid ${C.ink}`, padding: 34, position: 'relative'}}>
    <div style={{display: 'flex', gap: 20}}>
      {[C.blue, C.ink, C.lime].map((c, i) => <div key={i} style={{flex: 1, height: 120, borderRadius: 22, background: c}} />)}
    </div>
    <div style={{display: 'flex', alignItems: 'flex-end', gap: 22, height: 260, marginTop: 36}}>
      {[40, 70, 52, 90, 66, 100, 80].map((h, i) => <div key={i} style={{flex: 1, height: `${h}%`, background: i % 2 ? C.blue : C.ink, borderRadius: 12}} />)}
    </div>
  </div>
);
const Browser: React.FC = () => (
  <div style={{width: 900, height: 560, borderRadius: 32, background: C.cream, border: `8px solid ${C.ink}`, overflow: 'hidden'}}>
    <div style={{height: 56, background: C.ink, display: 'flex', alignItems: 'center', gap: 10, paddingLeft: 22}}>{[C.lime, C.cream, C.blue].map((c) => <div key={c} style={{width: 14, height: 14, borderRadius: 7, background: c}} />)}</div>
    <div style={{padding: '30px 40px'}}>
      <T size={70} color={C.ink}>Biznesiniz</T>
      <T size={72} serif color={C.blue}>onlayn böyüsün.</T>
      <div style={{marginTop: 22, display: 'inline-block', background: C.ink, color: C.cream, fontFamily: G, fontWeight: 800, fontSize: 28, padding: '14px 40px', borderRadius: 999}}>Sifariş et</div>
      <div style={{display: 'flex', gap: 18, marginTop: 36}}>{[C.blue, C.ink, C.lime].map((c, i) => <div key={i} style={{flex: 1, height: 130, borderRadius: 20, background: c}} />)}</div>
    </div>
  </div>
);
const BeforeAfter: React.FC = () => (
  <div style={{display: 'flex', width: 900, height: 520, border: `8px solid ${C.cream}`, borderRadius: 32, overflow: 'hidden'}}>
    <div style={{flex: 1, background: '#E7E2CF', padding: 24, fontFamily: 'Times New Roman, serif', color: '#222'}}>
      <div style={{fontSize: 34, color: '#b00000', fontWeight: 700, textDecoration: 'underline'}}>XOŞ GƏLMİSİNİZ!!!</div>
      <div style={{fontSize: 22, color: '#0000cc', textDecoration: 'underline', marginTop: 14}}>Ana səhifə | Məhsullar | Əlaqə</div>
      <div style={{display: 'flex', gap: 10, marginTop: 20}}>{[0, 1].map((i) => <div key={i} style={{flex: 1, height: 130, border: '3px solid #555', background: '#cfc8ae', fontSize: 20, padding: 6}}>Şəkil yüklənir...</div>)}</div>
      <div style={{fontSize: 30, fontWeight: 700, marginTop: 24, textAlign: 'center'}}>ƏVVƏL</div>
    </div>
    <div style={{flex: 1, background: C.cream, padding: 24}}>
      <T size={44} color={C.ink}>Biznesiniz</T>
      <T size={46} serif color={C.blue}>böyüsün.</T>
      <div style={{display: 'flex', gap: 10, marginTop: 20}}>{[C.blue, C.lime].map((c, i) => <div key={i} style={{flex: 1, height: 130, borderRadius: 18, background: c}} />)}</div>
      <div style={{fontFamily: G, fontWeight: 900, fontSize: 30, marginTop: 24, textAlign: 'center', color: C.blue}}>SONRA</div>
    </div>
  </div>
);
const Steps: React.FC<{items: string[]; color: string; text: string}> = ({items, color, text}) => (
  <div style={{display: 'flex', flexDirection: 'column', gap: 34}}>
    {items.map((t, i) => (
      <div key={i} style={{display: 'flex', alignItems: 'center', gap: 36}}>
        <div style={{width: 110, height: 110, borderRadius: 55, background: color, color: color === C.ink ? C.lime : C.ink, fontFamily: G, fontWeight: 900, fontSize: 60, textAlign: 'center', lineHeight: '110px'}}>{i + 1}</div>
        <div style={{fontFamily: G, fontWeight: 900, fontSize: 70, color: text, letterSpacing: -2}}>{t}</div>
      </div>
    ))}
  </div>
);
const Chips: React.FC<{items: string[]; color: string; text: string}> = ({items, color, text}) => (
  <div style={{display: 'flex', flexWrap: 'wrap', gap: 22}}>
    {items.map((t) => <div key={t} style={{border: `5px solid ${color}`, borderRadius: 999, padding: '16px 40px', fontFamily: G, fontWeight: 800, fontSize: 48, color: text}}>{t}</div>)}
  </div>
);
const Timeline: React.FC = () => (
  <div style={{width: 900, height: 140, background: 'rgba(245,240,230,.1)', border: `4px solid ${C.cream}`, borderRadius: 28, padding: 24, display: 'flex', gap: 14}}>
    {[[260, C.lime], [330, C.cream], [200, C.blue], [90, C.lime]].map(([w, c], i) => <div key={i} style={{width: w as number, background: c as string, borderRadius: 14}} />)}
  </div>
);

type SlideDef = {bg: Bg; label?: string; title: string[]; body?: string[]; g?: React.ReactNode; hero?: boolean};
const slides: SlideDef[] = [
  {bg: 'blue', hero: true, label: 'AI ilə reklam · sistem · veb', title: ['Şahin', 'Səlimov']},
  {bg: 'cream', label: 'Salam!', title: ['Mən Şahin.', 'AI ilə işləyirəm.'], body: ['Reklam videoları, biznes sistemləri və veb saytlar hazırlayıram.']},
  {bg: 'ink', label: 'Nə edirəm?', title: ['3 əsas', 'xidmət'], g: <Steps items={['AI reklam videoları', 'Biznes sistemləri', 'Veb saytlar']} color={C.lime} text={C.cream} />},
  {bg: 'blue', label: '01', title: ['AI Reklam', 'Videoları'], g: <Phone />},
  {bg: 'cream', label: 'Reels və TikTok', title: ['Realistic', 'çarxlar'], body: ['Ssenari və ideya', 'Realistic vizual üslub', 'Format və müddət sifarişə görə'], g: <Chips items={['Instagram', 'TikTok', '9:16']} color={C.blue} text={C.ink} />},
  {bg: 'ink', label: 'Motion design', title: ['Hərəkətli', 'reklam'], body: ['Yazı, loqo və məhsul animasiyası'], g: <Timeline />},
  {bg: 'lime', label: 'Ssenaridən çarxa', title: ['Fikirdən', 'hazır videoya'], g: <Steps items={['Ssenari', 'Prompt', 'Video', 'Paylaşım']} color={C.ink} text={C.ink} />},
  {bg: 'blue', label: '02', title: ['Biznes', 'İdarəetmə', 'Sistemləri'], g: <Dash />},
  {bg: 'cream', label: 'Bir paneldə', title: ['Hər şey', 'nəzarətdə'], body: ['Sifarişlər, müştərilər, anbar', 'Satış və hesabatlar', 'Biznes prosesinizə uyğun']},
  {bg: 'ink', label: 'Sizə özəl', title: ['Hazır şablon', 'yox, sizə', 'uyğun'], body: ['Biznesinizin ehtiyacına görə proqramlaşdırılır.']},
  {bg: 'blue', label: '03', title: ['Veb', 'Saytlar'], g: <Browser />},
  {bg: 'cream', label: 'Müasir və səliqəli', title: ['Mobilə', 'uyğun'], body: ['Telefonda və kompüterdə səliqəli', 'Brendinizin üslubunda', 'Sürətli və aydın']},
  {bg: 'ink', label: 'Sayt da reklamdır', title: ['Köhnədən', 'yeniyə'], g: <BeforeAfter />},
  {bg: 'lime', label: 'Necə işləyirik?', title: ['4 addım'], g: <Steps items={['Yazırsınız', 'İdeya və ssenari', 'İstehsal', 'Təhvil']} color={C.ink} text={C.ink} />},
  {bg: 'cream', label: 'Kimlər üçün?', title: ['Şirkətlər,', 'brendlər,', 'fərdi sifarişçilər'], g: <Chips items={['Şirkət', 'Brend', 'Fərdi']} color={C.blue} text={C.ink} />},
  {bg: 'blue', label: 'Formatlar', title: ['Reels,', 'TikTok,', 'Stories'], body: ['9:16 və digər formatlar.', 'Müddət sifarişə görə.']},
  {bg: 'ink', label: 'Niyə AI?', title: ['Sürətli', 'və çevik'], body: ['Fikir tez vizuala çevrilir', 'Dəyişiklik və variantlar asandır', 'Realistic nəticə']},
  {bg: 'cream', label: 'Sifariş', title: ['Necə sifariş', 'verilir?'], g: <Steps items={['Mesaj yazın', 'Məqsədi deyin', 'Ssenarini təsdiqləyin']} color={C.blue} text={C.ink} />},
  {bg: 'blue', hero: true, label: 'Hazırsınızmı?', title: ['Növbəti çarx', 'sizinki olsun']},
  {bg: 'ink', hero: true, label: 'Əlaqə', title: ['Mesaj', 'yazın']},
];

export const Slides: React.FC = () => {
  const i = useCurrentFrame();
  const s = slides[i];
  const t = BG[s.bg];
  const last = i === slides.length - 1;
  return (
    <AbsoluteFill style={{background: t.bg, padding: '215px 80px 430px', display: 'flex', flexDirection: 'column'}}>
      <FontLoader />
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <T size={52} serif color={t.accent}>{s.label}</T>
        <div style={{fontFamily: G, fontWeight: 800, fontSize: 34, color: t.body}}>{String(i + 1).padStart(2, '0')} / {slides.length}</div>
      </div>
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
      {s.hero && (
        <div style={{display: 'flex', justifyContent: 'center', marginTop: 70}}>
          <Logo size={i === 0 ? 600 : 460} fg={t.title} accent={t.accent} />
        </div>
      )}
      <div style={{marginTop: s.hero ? 50 : 60, textAlign: s.hero ? 'center' : 'left'}}>
        {s.title.map((l, k) => <T key={k} size={s.hero ? 120 : s.title.length > 2 ? 116 : 140} color={k === s.title.length - 1 && !s.hero ? t.accent : t.title} serif={k === s.title.length - 1 && !s.hero && false}>{l}</T>)}
      </div>
      {last && (
        <div style={{display: 'flex', justifyContent: 'center', marginTop: 60}}>
          <div style={{background: C.lime, color: C.ink, fontFamily: G, fontWeight: 900, fontSize: 54, padding: '26px 70px', borderRadius: 999, border: `8px solid ${C.cream}`}}>Şahin Səlimov</div>
        </div>
      )}
      {s.body && (
        <div style={{marginTop: 50, display: 'flex', flexDirection: 'column', gap: 22}}>
          {s.body.map((b) => <div key={b} style={{fontFamily: G, fontWeight: 700, fontSize: 56, color: t.body, lineHeight: 1.15, letterSpacing: -1}}>{b}</div>)}
        </div>
      )}
      {s.g && <div style={{marginTop: 60, display: 'flex', justifyContent: i === 3 ? 'center' : 'flex-start'}}>{s.g}</div>}
      </div>
    </AbsoluteFill>
  );
};
