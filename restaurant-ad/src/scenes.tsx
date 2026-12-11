import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {
  Backdrop,
  Burger,
  C,
  Card,
  Confetti,
  Cup,
  FONT,
  Icon,
  IconName,
  Phone,
  Pizza,
  Pop,
  ServiceHeader,
  Spark,
  Words,
  ease,
  fmt,
  useP,
} from './kit';

/** Əlaqə məlumatını bura yazın (məs. "@instagram_adiniz"). Boş qalarsa göstərilmir. */
export const CONTACT = '';

const abs = (l: number, t: number, w?: number, h?: number): React.CSSProperties => ({position: 'absolute', left: l, top: t, width: w, height: h});
const txt = (size: number, weight = 700, color: string = C.ink): React.CSSProperties => ({fontFamily: FONT, fontSize: size, fontWeight: weight, color});

/* ===================== 1. HOOK ===================== */
export const S1: React.FC = () => {
  const f = useCurrentFrame();
  const orbit = (i: number) => {
    const a = f * 0.04 + (i * Math.PI * 2) / 2;
    return {x: Math.cos(a) * 360, y: Math.sin(a) * 90, z: Math.sin(a)};
  };
  const mag = ease(f, 55, 85);
  return (
    <AbsoluteFill>
      <Backdrop a="#FFE27A" b="#FFA94D" />
      <div style={{...abs(60, 190, 960)}}>
        <Words parts={[['Restoranınız ', C.ink], ['möhtəşəmdir.', C.tomato]]} size={116} delay={4} />
      </div>
      <Pop delay={10} from={0.3} rot={-30} style={abs(310, 640, 460, 460)}>
        <div style={{transform: `rotate(${f * 0.9}deg) translateY(${Math.sin(f * 0.1) * 12}px)`, filter: 'drop-shadow(0 30px 30px rgba(43,27,23,0.28))'}}>
          <Pizza s={460} />
        </div>
      </Pop>
      {[0, 1].map((i) => {
        const o = orbit(i);
        return (
          <div key={i} style={{...abs(540 - 110 + o.x, 870 - 110 + o.y, 220, 220), zIndex: o.z > 0 ? 3 : 0, transform: `scale(${0.85 + o.z * 0.15})`, filter: 'drop-shadow(0 18px 18px rgba(43,27,23,0.25))'}}>
            {i === 0 ? <Burger s={220} /> : <Cup s={220} />}
          </div>
        );
      })}
      <div
        style={{
          ...abs(560 + (1 - mag) * 380, 760 + (1 - mag) * -120),
          opacity: Math.min(1, mag * 3),
          transform: `rotate(${Math.sin(f * 0.15) * 8}deg) scale(${0.6 + mag * 0.4})`,
          zIndex: 5,
        }}
      >
        <Icon n="search" s={300} c={C.ink} sw={6} />
      </div>
      <Pop delay={85} from={0.2} style={{...abs(740, 700), zIndex: 6}}>
        <div style={{...txt(150, 800, C.tomato), textShadow: '0 8px 0 rgba(255,255,255,0.8)'}}>?</div>
      </Pop>
      <div style={{...abs(60, 1400, 960)}}>
        <Words parts={[['Bəs müştərilər sizi necə tapa ', C.ink], ['bilir?', C.tomato]]} size={86} delay={46} />
      </div>
    </AbsoluteFill>
  );
};

/* ===================== 2. PROBLEM ===================== */
const PROBLEMS = ['Saytınız yoxdur və ya köhnədir', 'Videolarınız diqqət çəkmir', 'Sifariş və masalar dəftərdə qarışır', 'Eyni işləri hər gün əllə edirsiniz'];
export const S2: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Backdrop a="#FFF4E0" b="#FFD2C4" dots="rgba(255,75,58,0.22)" blob="rgba(255,255,255,0.6)" />
      <div style={{...abs(70, 150, 940)}}>
        <Words parts={[['Müştəri sizi ', C.ink], ['tapmır,', C.tomato], [' çünki...', C.ink]]} size={92} align="left" delay={2} />
      </div>
      {PROBLEMS.map((t, i) => {
        const d = 22 + i * 20;
        const shake = f > d + 10 && f < d + 24 ? Math.sin((f - d) * 2.4) * 7 : 0;
        return (
          <Pop key={i} delay={d} dx={520} dy={0} from={0.9} style={abs(70, 520 + i * 220, 940, 188)}>
            <Card style={{height: 188, display: 'flex', alignItems: 'center', padding: '0 36px', gap: 32, transform: `translateX(${shake}px)`}}>
              <Pop delay={d + 10} from={0.1} rot={-90} dy={0}>
                <div style={{width: 112, height: 112, borderRadius: 56, background: C.tomato, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <Icon n="x" s={62} />
                </div>
              </Pop>
              <div style={{...txt(44, 700), lineHeight: 1.18, flex: 1}}>{t}</div>
            </Card>
          </Pop>
        );
      })}
      <Pop delay={108} from={0.5} style={abs(0, 1480, 1080)}>
        <div style={{...txt(104, 800, C.tomato), textAlign: 'center'}}>Bunu dəyişək.</div>
      </Pop>
    </AbsoluteFill>
  );
};

/* ===================== 3. BRAND ===================== */
export const S3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Backdrop a="#19C6DD" b="#3DDC97" />
      <Pop delay={4} from={0.1} rot={-120} style={abs(340, 330, 400, 400)}>
        <div style={{position: 'relative', width: 400, height: 400}}>
          <svg width="400" height="400" style={{position: 'absolute', inset: 0, transform: `rotate(${f * 2}deg)`}}>
            <circle cx="200" cy="200" r="190" fill="none" stroke="#fff" strokeWidth="6" strokeDasharray="4 22" strokeLinecap="round" />
          </svg>
          <div style={{...abs(40, 40, 320, 320), borderRadius: 160, background: C.white, boxShadow: '0 24px 0 rgba(43,27,23,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...txt(150, 800, C.teal)}}>ŞS</div>
        </div>
      </Pop>
      <div style={abs(40, 860, 1000)}>
        <Words parts={[['Şahin Səlimov', C.white]]} size={118} delay={18} />
      </div>
      <Pop delay={34} style={abs(0, 1030, 1080)}>
        <div style={{display: 'flex', justifyContent: 'center'}}>
          <div style={{...txt(40, 700, C.teal), background: C.white, borderRadius: 60, padding: '16px 44px'}}>AI · Veb · Sistemlər</div>
        </div>
      </Pop>
      <Pop delay={52} from={0.3} style={abs(0, 1220, 1080)}>
        <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28}}>
          <div style={{...txt(66, 800, C.white), lineHeight: 1.1, textAlign: 'right'}}>Restoranlar üçün</div>
          <div style={{...txt(230, 800, C.sun), lineHeight: 0.9, textShadow: '0 10px 0 rgba(43,27,23,0.16)'}}>4</div>
          <div style={{...txt(66, 800, C.white), lineHeight: 1.1}}>həll</div>
        </div>
      </Pop>
    </AbsoluteFill>
  );
};

/* ===================== 4. WEB ===================== */
export const S4: React.FC = () => {
  const f = useCurrentFrame();
  const press = f >= 188 && f < 198;
  const pulse = f > 120 && f < 188 ? 1 + Math.sin(f * 0.35) * 0.035 : 1;
  const cx = ease(f, 140, 182, 470, 290);
  const cy = ease(f, 140, 182, 1090, 940);
  const cop = f < 138 ? 0 : f > 240 ? ease(f, 240, 255, 1, 0) : 1;
  const rows: [React.ReactNode, string, string][] = [
    [<Pizza s={58} />, 'Marqarita pizza', '12 AZN'],
    [<Burger s={58} />, 'Dəmir burger', '9 AZN'],
    [<Cup s={58} />, 'Latte', '5 AZN'],
  ];
  const toast = ease(f, 200, 214, -150, 128);
  return (
    <AbsoluteFill>
      <Backdrop a="#FFF4E0" b="#FFDFA8" dots="rgba(255,138,31,0.28)" blob="rgba(255,255,255,0.55)" />
      <ServiceHeader n="01" title="Veb sayt" sub="Menyu, rezervasiya və onlayn sifariş — hamısı bir yerdə" color={C.orange} />
      <Pop delay={14} dy={380} from={0.9} style={abs(240, 520)}>
        <div style={{transform: `translateY(${Math.sin(f * 0.06) * 8}px)`}}>
          <Phone w={600} h={1180} bg="#FFFDF8">
            {/* top bar */}
            <div style={{...abs(28, 62, 512, 56), display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
                <div style={{width: 48, height: 48, borderRadius: 24, background: C.orange}} />
                <div style={txt(30, 800)}>Bahar Restoran</div>
              </div>
              <Icon n="menu" s={44} c={C.ink} sw={6} />
            </div>
            {/* hero */}
            <Pop delay={36} dy={80} from={0.95} style={abs(28, 142, 512, 330)}>
              <div style={{height: 330, borderRadius: 36, background: `linear-gradient(135deg, ${C.orange}, ${C.sun})`, position: 'relative', overflow: 'hidden'}}>
                <div style={{...abs(36, 52), ...txt(36, 700, C.white)}}>Ən dadlı</div>
                <div style={{...abs(36, 92), ...txt(68, 800, C.white), lineHeight: 1}}>pizza</div>
                <div style={{...abs(36, 190), background: C.white, borderRadius: 40, padding: '12px 28px', ...txt(26, 800, C.orange)}}>Sifariş et</div>
                <div style={{...abs(250, 70), transform: `rotate(${f * 0.8}deg)`}}>
                  <Pizza s={250} />
                </div>
              </div>
            </Pop>
            <Pop delay={64} dy={30} style={abs(32, 500)}>
              <div style={txt(36, 800)}>Menyu</div>
            </Pop>
            {rows.map(([ic, name, price], i) => (
              <Pop key={i} delay={72 + i * 14} dy={50} style={abs(28, 556 + i * 98, 512, 84)}>
                <div style={{height: 84, borderRadius: 26, background: '#FFF0D6', display: 'flex', alignItems: 'center', padding: '0 18px', gap: 18}}>
                  {ic}
                  <div style={{...txt(28, 700), flex: 1}}>{name}</div>
                  <div style={txt(28, 800, C.tomato)}>{price}</div>
                </div>
              </Pop>
            ))}
            <Pop delay={110} from={0.8} style={abs(28, 880, 512, 100)}>
              <div
                style={{
                  height: 100,
                  borderRadius: 50,
                  background: press ? '#D93A2B' : C.tomato,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  ...txt(36, 800, C.white),
                  transform: `scale(${press ? 0.94 : pulse})`,
                  boxShadow: '0 12px 0 rgba(180,40,28,0.45)',
                }}
              >
                Masa rezerv et
              </div>
            </Pop>
            <Pop delay={130} dy={20} style={abs(28, 1020, 512)}>
              <div style={{...txt(24, 500), opacity: 0.6, textAlign: 'center'}}>Bakı · hər gün 10:00 – 23:00</div>
            </Pop>
            {/* toast */}
            <div style={{...abs(28, toast, 512, 118), borderRadius: 30, background: C.green, display: 'flex', alignItems: 'center', gap: 20, padding: '0 26px', boxShadow: '0 16px 30px rgba(34,197,139,0.4)'}}>
              <div style={{width: 64, height: 64, borderRadius: 32, background: 'rgba(255,255,255,0.28)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <Icon n="check" s={38} />
              </div>
              <div>
                <div style={txt(28, 800, C.white)}>Rezervasiya təsdiqləndi</div>
                <div style={txt(22, 500, C.white)}>Bu gün 19:00 · 4 nəfər</div>
              </div>
            </div>
            <div style={{...abs(cx, cy), opacity: cop, transform: `scale(${press ? 0.85 : 1})`}}>
              <Icon n="cursor" s={86} c={C.white} />
            </div>
          </Phone>
        </div>
      </Pop>
      {(
        [
          ['Mobilə uyğun', C.green, 40, 1735, -4, 100],
          ['Sürətli yüklənir', C.teal, 540, 1735, 4, 128],
          ['Google-da görünür', C.purple, 290, 1825, -2, 156],
        ] as [string, string, number, number, number, number][]
      ).map(([t, c, x, y, r, d], i) => (
        <Pop key={i} delay={d} from={0.4} rot={r * 3} style={{...abs(x, y), zIndex: 4}}>
          <div style={{...txt(34, 800, C.white), background: c, borderRadius: 60, padding: '14px 34px', transform: `rotate(${r}deg)`, boxShadow: '0 16px 0 rgba(43,27,23,0.16)', whiteSpace: 'nowrap'}}>{t}</div>
        </Pop>
      ))}
    </AbsoluteFill>
  );
};

/* ===================== 5. AI VIDEO ===================== */
const VidCard: React.FC<{w: number; h: number; a: string; b: string; rot: number; delay: number; children: React.ReactNode; big?: boolean}> = ({w, h, a, b, rot, delay, children, big}) => {
  const f = useCurrentFrame();
  const zoom = 1 + ease(f, 70, 280, 0, 0.14);
  const beat = 1 + Math.max(0, Math.sin(f * 0.3)) * 0.12;
  return (
    <Pop delay={delay} dy={500} from={0.8} rot={rot * 3} style={{width: w, height: h}}>
      <div style={{width: w, height: h, borderRadius: 48, background: `linear-gradient(170deg, ${a}, ${b})`, overflow: 'hidden', position: 'relative', boxShadow: '0 30px 60px rgba(43,27,23,0.28)', border: '8px solid #fff', transform: `rotate(${rot}deg) translateY(${Math.sin(f * 0.07 + rot) * 10}px)`}}>
        <div style={{...abs(0, 0, w, h), display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${zoom})`}}>{children}</div>
        <div style={{...abs(20, 22), background: 'rgba(43,27,23,0.55)', ...txt(big ? 26 : 22, 700, C.white), borderRadius: 30, padding: '6px 18px'}}>Reels</div>
        <div style={{...abs(w - 84, h - 300), display: 'flex', flexDirection: 'column', gap: 28, alignItems: 'center'}}>
          <div style={{transform: `scale(${beat})`}}>
            <Icon n="heart" s={big ? 58 : 48} c={C.white} />
          </div>
          <Icon n="chat" s={big ? 52 : 44} c={C.white} sw={5} />
          <Icon n="send" s={big ? 52 : 44} c={C.white} sw={5} />
        </div>
        <div style={{...abs(24, h - 40, w - 48, 10), borderRadius: 5, background: 'rgba(255,255,255,0.4)'}}>
          <div style={{width: `${((f * 1.2) % 200) / 2}%`, height: 10, borderRadius: 5, background: C.white}} />
        </div>
        {big && f < 80 && (
          <div style={{...abs(w / 2 - 70, h / 2 - 70, 140, 140), borderRadius: 70, background: 'rgba(255,255,255,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, 66, 80, 1, 0), transform: `scale(${ease(f, 66, 80, 1, 1.6)})`}}>
            <Icon n="play" s={70} c={C.pink} />
          </div>
        )}
      </div>
    </Pop>
  );
};

export const S5: React.FC = () => {
  const f = useCurrentFrame();
  const head = ease(f, 70, 280, 0, 1);
  const tags: [string, string, number, number, number][] = [
    ['Realistik', C.green, 70, 1425, 60],
    ['Kinematik', C.purple, 400, 1425, 90],
    ['30 saniyə', C.orange, 760, 1425, 120],
  ];
  return (
    <AbsoluteFill>
      <Backdrop a="#FF8DB5" b="#FFC77A" />
      <ServiceHeader n="02" title="AI videolar" sub="Yeməyiniz realistik, kinematik reklam çarxında" color={C.purple} />
      <div style={abs(30, 640)}>
        <VidCard w={360} h={640} a="#22C58B" b="#B8F1D2" rot={-9} delay={20}>
          <Pizza s={300} />
        </VidCard>
      </div>
      <div style={abs(690, 640)}>
        <VidCard w={360} h={640} a="#17B8D4" b="#BDEFF7" rot={9} delay={30}>
          <Cup s={300} />
        </VidCard>
      </div>
      <div style={{...abs(310, 590), zIndex: 3}}>
        <VidCard w={460} h={800} a="#FF8A1F" b="#FFD36B" rot={0} delay={10} big>
          <div style={{transform: `translateY(${Math.sin(f * 0.1) * 12}px)`}}>
            <Burger s={380} />
          </div>
          <div style={{...abs(60, 160), transform: `rotate(${f * 3}deg)`}}>
            <Spark s={54} />
          </div>
          <div style={{...abs(340, 300), transform: `rotate(${-f * 4}deg) scale(${0.8 + Math.sin(f * 0.2) * 0.2})`}}>
            <Spark s={44} />
          </div>
        </VidCard>
      </div>
      {/* timeline */}
      <Pop delay={50} dy={120} style={abs(70, 1470, 940, 190)}>
        <Card style={{height: 190, padding: '26px 30px', position: 'relative'}}>
          {[
            [0, 330, C.purple],
            [345, 250, C.pink],
            [610, 270, C.orange],
          ].map(([x, w, c], i) => (
            <div key={i} style={{...abs(30 + (x as number), 26, w as number, 62), borderRadius: 18, background: c as string, opacity: 0.95}} />
          ))}
          {[
            [0, 200, C.teal],
            [215, 400, C.green],
            [630, 250, C.sun],
          ].map(([x, w, c], i) => (
            <div key={i} style={{...abs(30 + (x as number), 100, w as number, 48), borderRadius: 16, background: c as string, opacity: 0.9}} />
          ))}
          <div style={{...abs(30 + head * 880, 10, 6, 170), borderRadius: 3, background: C.ink}}>
            <div style={{...abs(-12, -8, 30, 30), borderRadius: 15, background: C.ink}} />
          </div>
        </Card>
      </Pop>
      {tags.map(([t, c, x, y, d], i) => (
        <Pop key={i} delay={d + 60} from={0.4} style={{...abs(x - 40 + (i === 1 ? 20 : 0), y + 250), zIndex: 4}}>
          <div style={{...txt(36, 800, C.white), background: c, borderRadius: 60, padding: '16px 34px', boxShadow: '0 12px 0 rgba(43,27,23,0.16)', whiteSpace: 'nowrap'}}>{t}</div>
        </Pop>
      ))}
    </AbsoluteFill>
  );
};

/* ===================== 6. BUSINESS SYSTEM ===================== */
export const S6: React.FC = () => {
  const f = useCurrentFrame();
  const cnt = (target: number, from = 36, to = 100) => fmt(ease(f, from, to, 0, target));
  const kpis: [string, string, string][] = [
    ['Sifarişlər', cnt(128), C.tomato],
    ['Gəlir (AZN)', cnt(3480, 44, 110), C.green],
    ['Dolu masa', `${cnt(14, 52, 100)}/20`, C.purple],
  ];
  const bars = [0.45, 0.62, 0.5, 0.78, 0.7, 0.95, 0.86];
  const days = ['B.e.', 'Ç.a.', 'Ç.', 'C.a.', 'C.', 'Ş.', 'B.'];
  const barCols = [C.teal, C.green, C.teal, C.green, C.teal, C.orange, C.green];
  return (
    <AbsoluteFill>
      <Backdrop a="#BFF2E2" b="#FFF4E0" dots="rgba(23,184,212,0.28)" blob="rgba(255,255,255,0.6)" />
      <ServiceHeader n="03" title="Biznes sistemi" sub="Sifariş, masa, anbar və hesabat — bir ekranda" color={C.teal} />
      {kpis.map(([l, v, c], i) => (
        <Pop key={i} delay={20 + i * 10} dy={60} style={abs(80 + i * 313, 500, 293, 190)}>
          <Card style={{height: 190, padding: '24px 26px', borderRadius: 36}}>
            <div style={{width: 46, height: 8, borderRadius: 4, background: c, marginBottom: 14}} />
            <div style={{...txt(24, 500), opacity: 0.7}}>{l}</div>
            <div style={txt(i === 1 ? 52 : 60, 800, C.ink)}>{v}</div>
          </Card>
        </Pop>
      ))}
      <Pop delay={44} dy={80} style={abs(80, 720, 920, 470)}>
        <Card style={{height: 470, padding: '28px 36px', position: 'relative'}}>
          <div style={txt(32, 800)}>Həftəlik gəlir</div>
          <div style={{display: 'flex', alignItems: 'flex-end', gap: 22, height: 300, marginTop: 20}}>
            {bars.map((b, i) => {
              const g = ease(f, 70 + i * 6, 100 + i * 6);
              return (
                <div key={i} style={{flex: 1, textAlign: 'center'}}>
                  <div style={{height: 300 * b * g, borderRadius: 18, background: barCols[i]}} />
                  <div style={{...txt(22, 500), opacity: 0.6, marginTop: 10}}>{days[i]}</div>
                </div>
              );
            })}
          </div>
        </Card>
      </Pop>
      <Pop delay={60} dy={80} style={abs(80, 1220, 920, 450)}>
        <Card style={{height: 450, padding: '28px 36px'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <div style={txt(32, 800)}>Masalar</div>
            <div style={{display: 'flex', gap: 22, ...txt(24, 500)}}>
              <span><span style={{display: 'inline-block', width: 18, height: 18, borderRadius: 9, background: C.green, marginRight: 8}} />boş</span>
              <span><span style={{display: 'inline-block', width: 18, height: 18, borderRadius: 9, background: C.tomato, marginRight: 8}} />dolu</span>
            </div>
          </div>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 24, marginTop: 30}}>
            {Array.from({length: 10}).map((_, i) => {
              const busy = (i * 7 + Math.floor(f / 36) * 3) % 5 < 2;
              const pp = useP(84 + i * 4);
              return (
                <div key={i} style={{height: 150, borderRadius: 30, background: busy ? C.tomato : C.green, display: 'flex', alignItems: 'center', justifyContent: 'center', ...txt(52, 800, C.white), transform: `scale(${pp})`}}>
                  {i + 1}
                </div>
              );
            })}
          </div>
        </Card>
      </Pop>
      <div style={{...abs(0, 1700, 1080), ...txt(24, 500), opacity: 0.55, textAlign: 'center'}}>Nümunə məlumatlar</div>
    </AbsoluteFill>
  );
};

/* ===================== 7. AUTOMATION ===================== */
const FLOW: [IconName, string, string, string][] = [
  ['bell', C.tomato, 'Yeni sifariş gəldi', 'Sayt, Instagram və ya zəng'],
  ['pot', C.orange, 'Mətbəxə bildiriş', 'Sifariş dərhal ekrana düşür'],
  ['chat', C.green, 'Müştəriyə təsdiq', 'WhatsApp və ya SMS mesajı'],
  ['chart', C.teal, 'Hesabat yenilənir', 'Anbar və gəlir avtomatik'],
];
export const S7: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Backdrop a="#7C5CFF" b="#4FA3FF" dots="rgba(255,255,255,0.3)" blob="rgba(255,255,255,0.18)" />
      <ServiceHeader n="04" title="Avtomatlaşdırma" sub="Təkrarlanan işi sistem görür, siz mətbəxə baxırsınız" color={C.orange} textColor={C.white} />
      {FLOW.map(([ic, c, t, s], i) => {
        const d = 36 + i * 38;
        const done = f > d + 26;
        const y = 600 + i * 220;
        const travel = ease(f, d + 6, d + 34);
        return (
          <React.Fragment key={i}>
            {i < 3 && (
              <div style={{...abs(534, y + 150, 12, 70), borderRadius: 6, background: 'rgba(255,255,255,0.35)'}}>
                {f >= d + 26 && <div style={{...abs(-6, ease(f, d + 26, d + 52) * 56, 24, 24), borderRadius: 12, background: C.sun, boxShadow: '0 0 20px rgba(255,201,51,0.9)'}} />}
              </div>
            )}
            <Pop delay={d} dx={i % 2 ? 300 : -300} dy={0} from={0.9} style={abs(100, y, 880, 150)}>
              <Card style={{height: 150, display: 'flex', alignItems: 'center', gap: 28, padding: '0 30px', borderRadius: 40, position: 'relative', outline: done ? `6px solid ${C.green}` : '6px solid transparent'}}>
                <div style={{width: 96, height: 96, borderRadius: 30, background: c, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + (1 - travel) * 0})`}}>
                  <Icon n={ic} s={56} />
                </div>
                <div style={{flex: 1}}>
                  <div style={txt(40, 800)}>{t}</div>
                  <div style={{...txt(26, 500), opacity: 0.65}}>{s}</div>
                </div>
                {done && (
                  <Pop delay={d + 26} from={0.1} dy={0}>
                    <div style={{width: 64, height: 64, borderRadius: 32, background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                      <Icon n="check" s={38} />
                    </div>
                  </Pop>
                )}
              </Card>
            </Pop>
          </React.Fragment>
        );
      })}
      <Pop delay={190} from={0.3} rot={-8} style={abs(0, 1520, 1080)}>
        <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20}}>
          <Spark s={60} c={C.sun} />
          <div style={{...txt(52, 800, C.ink), background: C.sun, borderRadius: 60, padding: '14px 44px'}}>n8n + AI</div>
          <Spark s={60} c={C.sun} />
        </div>
      </Pop>
      <Pop delay={206} style={abs(0, 1650, 1080)}>
        <div style={{...txt(56, 800, C.white), textAlign: 'center'}}>Əl işi azalır. Sürət artır.</div>
      </Pop>
    </AbsoluteFill>
  );
};

/* ===================== 8. BUNDLE ===================== */
export const S8: React.FC = () => {
  const f = useCurrentFrame();
  const tiles: [IconName, string, string, string][] = [
    ['globe', C.orange, 'Veb sayt', 'Menyu və rezervasiya'],
    ['play', C.pink, 'AI videolar', 'Reels və TikTok'],
    ['chart', C.teal, 'Biznes sistemi', 'Masa, anbar, hesabat'],
    ['gear', C.purple, 'Avtomatlaşdırma', 'n8n və AI'],
  ];
  return (
    <AbsoluteFill>
      <Backdrop a="#FF5A4A" b="#FF9A3C" />
      <div style={abs(60, 120, 960)}>
        <Words parts={[['Hamısı bir ', C.white], ['komandada', C.ink]]} size={108} delay={2} />
      </div>
      {tiles.map(([ic, c, t, s], i) => {
        const x = 80 + (i % 2) * 480;
        const y = 470 + Math.floor(i / 2) * 370;
        return (
          <Pop key={i} delay={18 + i * 12} from={0.4} rot={i % 2 ? 8 : -8} style={abs(x, y, 440, 330)}>
            <Card style={{height: 330, padding: 30, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 18, transform: `translateY(${Math.sin(f * 0.08 + i * 1.6) * 8}px)`}}>
              <div style={{width: 130, height: 130, borderRadius: 42, background: c, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <Icon n={ic} s={78} />
              </div>
              <div style={{...txt(42, 800), textAlign: 'center'}}>{t}</div>
              <div style={{...txt(26, 500), opacity: 0.65, textAlign: 'center'}}>{s}</div>
            </Card>
          </Pop>
        );
      })}
      <div style={{...abs(0, 1250, 1080), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
        <Pop delay={80}><div style={txt(74, 800, C.white)}>Müştəri tapılır.</div></Pop>
        <Pop delay={98}><div style={txt(74, 800, C.white)}>Sifariş gəlir.</div></Pop>
        <Pop delay={116}><div style={txt(88, 800, C.ink)}>İş sakit gedir.</div></Pop>
      </div>
      <Pop delay={130} from={0.2} style={abs(850, 1230)}><div style={{transform: `rotate(${f * 2}deg)`}}><Spark s={90} c={C.sun} /></div></Pop>
    </AbsoluteFill>
  );
};

/* ===================== 9. CTA ===================== */
export const S9: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = 1 + Math.sin(f * 0.28) * 0.04;
  return (
    <AbsoluteFill>
      <Backdrop a="#FFE066" b="#FFA94D" />
      <Confetti start={8} count={70} />
      <Pop delay={2} from={0.1} rot={-90} style={abs(440, 130, 200, 200)}>
        <div style={{width: 200, height: 200, borderRadius: 100, background: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', ...txt(90, 800, C.sun), boxShadow: '0 16px 0 rgba(43,27,23,0.2)'}}>ŞS</div>
      </Pop>
      <div style={abs(50, 400, 980)}>
        <Words parts={[['Restoranınızı ', C.ink], ['onlayn', C.tomato], [' böyüdək', C.ink]]} size={116} delay={10} />
      </div>
      <Pop delay={40} from={0.3} style={abs(0, 960, 1080)}>
        <div style={{display: 'flex', justifyContent: 'center'}}>
          <div style={{...txt(62, 800, C.white), background: C.tomato, borderRadius: 100, padding: '34px 80px', display: 'flex', alignItems: 'center', gap: 24, transform: `scale(${pulse})`, boxShadow: '0 20px 0 rgba(160,35,22,0.5)'}}>
            Pulsuz konsultasiya
            <Icon n="send" s={64} />
          </div>
        </div>
      </Pop>
      <Pop delay={56} style={abs(0, 1250, 1080)}>
        <div style={{...txt(78, 800), textAlign: 'center'}}>Şahin Səlimov</div>
        <div style={{...txt(36, 500), textAlign: 'center', opacity: 0.8, marginTop: 8}}>AI videolar · Veb sayt · Biznes sistemləri</div>
      </Pop>
      {CONTACT && (
        <Pop delay={70} style={abs(0, 1450, 1080)}>
          <div style={{display: 'flex', justifyContent: 'center'}}>
            <div style={{...txt(50, 800, C.ink), background: C.white, borderRadius: 60, padding: '16px 48px'}}>{CONTACT}</div>
          </div>
        </Pop>
      )}
      <div style={{...abs(0, 1580, 1080), display: 'flex', justifyContent: 'center', gap: 40}}>
        {[<Pizza s={190} />, <Burger s={190} />, <Cup s={190} />].map((el, i) => (
          <Pop key={i} delay={76 + i * 8} dy={160} from={0.5}>
            <div style={{transform: `translateY(${Math.sin(f * 0.12 + i) * 12}px) rotate(${Math.sin(f * 0.08 + i) * 8}deg)`}}>{el}</div>
          </Pop>
        ))}
      </div>
    </AbsoluteFill>
  );
};
