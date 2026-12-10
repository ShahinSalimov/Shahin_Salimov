import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig, spring } from "remotion";
import { C, FONT } from "./theme";
import { Card, clamp, Counter, Headline, Kicker, Reveal, Source } from "./parts";

const pad: React.CSSProperties = { padding: "0 110px" };
const label: React.CSSProperties = { fontFamily: FONT, fontWeight: 500, fontSize: 28, color: C.mute, lineHeight: 1.35 };

/* ---------- 1. INTRO (12s) ---------- */
export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const yearP = interpolate(f, [150, 230], [1967, 2030], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ ...pad, justifyContent: "center" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        {[
          { d: "M -50 800 C 400 800 600 640 1000 640 S 1500 760 1980 700", c: C.red, o: 0 },
          { d: "M -50 860 C 500 860 800 940 1200 860 S 1700 800 1980 820", c: C.green, o: 12 },
          { d: "M -50 740 C 300 700 700 740 1000 700 S 1600 600 1980 610", c: C.purple, o: 24 },
        ].map((l, i) => (
          <path
            key={i}
            d={l.d}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={interpolate(f, [10 + l.o, 110 + l.o], [1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) })}
            stroke={l.c}
            strokeWidth={10}
            fill="none"
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 14px ${l.c})` }}
          />
        ))}
      </svg>
      <div style={{ position: "relative", marginTop: -160 }}>
        <Kicker text="Bakı · 6 noyabr 1967" delay={8} />
        <div style={{ height: 30 }} />
        <Headline text="BAKI METROPOLİTENİ" size={150} delay={22} />
        <div style={{ height: 24 }} />
        <Reveal delay={70}>
          <div style={{ ...label, fontSize: 40, color: C.text, fontWeight: 500 }}>
            Şəhərin altında axan <span style={{ color: C.gold, fontWeight: 700 }}>zaman</span> — dünəndən sabaha
          </div>
        </Reveal>
        <Reveal delay={150} y={20}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 64, color: C.cyan, marginTop: 40, letterSpacing: 4 }}>
            {Math.round(yearP)}
          </div>
        </Reveal>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 2. NUMBERS (18s) ---------- */
export const Numbers: React.FC = () => {
  const items = [
    { v: 3, dec: 0, unit: "xətt", sub: "Qırmızı, Yaşıl və Bənövşəyi", c: C.red },
    { v: 27, dec: 0, unit: "stansiya", sub: "şəhərin hər nöqtəsinə", c: C.green },
    { v: 40.7, dec: 1, unit: "km", sub: "yeraltı şəbəkənin uzunluğu", c: C.purple },
    { v: 226.8, dec: 1, unit: "mln", sub: "sərnişin gedişi — 2025-ci il", c: C.gold },
  ];
  return (
    <AbsoluteFill style={{ ...pad, justifyContent: "center", gap: 56 }}>
      <div>
        <Kicker text="Rəqəmlərlə bu gün" />
        <div style={{ height: 22 }} />
        <Headline text="Güclü irs, canlı sistem" size={84} delay={6} />
      </div>
      <div style={{ display: "flex", gap: 36 }}>
        {items.map((it, i) => (
          <Card key={i} color={it.c} delay={40 + i * 14} w={400} h={380}>
            <div style={{ width: 54, height: 8, borderRadius: 4, background: it.c, boxShadow: `0 0 18px ${it.c}` }} />
            <div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 104, color: C.text, lineHeight: 1 }}>
                <Counter to={it.v} dec={it.dec} delay={50 + i * 14} dur={70} />
              </div>
              <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 44, color: it.c, marginTop: 6 }}>{it.unit}</div>
            </div>
            <div style={label}>{it.sub}</div>
          </Card>
        ))}
      </div>
      <Source text="Mənbə: Bakı Metropoliteni, Report.az (2025). Dövlətin yeni layihələri ilə rəqəmlər dəyişir." />
    </AbsoluteFill>
  );
};

/* ---------- 3. DAILY (18s) ---------- */
export const Daily: React.FC = () => {
  const f = useCurrentFrame();
  const bars = Array.from({ length: 24 }, (_, h) => {
    const peak = Math.exp(-Math.pow((h - 8.5) / 1.8, 2)) + 0.9 * Math.exp(-Math.pow((h - 18) / 2.2, 2));
    return 0.1 + 0.9 * Math.min(1, peak) * (h < 5 ? 0.15 : 1);
  });
  const facts = [
    { k: "30 → 32", t: "qatar cütü pik saatlarda — 2009-dan bəri ilk artım (may 2025)", c: C.red },
    { k: "65", t: "yeni vaqon alınıb, 35-i artıq xəttdə", c: C.green },
    { k: "NFC", t: "bank kartı, Apple Pay və Google Pay ilə ödəniş", c: C.cyan },
  ];
  return (
    <AbsoluteFill style={{ ...pad, flexDirection: "row", alignItems: "center", gap: 80 }}>
      <div style={{ flex: 1.05 }}>
        <Kicker text="Hər gün" color={C.gold} />
        <div style={{ height: 22 }} />
        <Headline text="Şəhərin ürək döyüntüsü" size={78} delay={6} />
        <div style={{ height: 36 }} />
        <Reveal delay={26}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 150, color: C.text, lineHeight: 1 }}>
            ~<Counter to={740} delay={30} dur={80} /> <span style={{ fontSize: 56, color: C.gold }}>min</span>
          </div>
          <div style={{ ...label, fontSize: 32, marginTop: 8 }}>sərnişin — iş günlərində orta hesabla</div>
        </Reveal>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 190, marginTop: 44 }}>
          {bars.map((b, i) => {
            const h = interpolate(f, [60 + i * 2, 100 + i * 2], [4, b * 190], { ...clamp, easing: Easing.out(Easing.cubic) });
            const hot = b > 0.75;
            return (
              <div
                key={i}
                style={{
                  width: 24,
                  height: h,
                  borderRadius: 6,
                  background: hot ? C.gold : C.cyan,
                  opacity: hot ? 1 : 0.55,
                  boxShadow: hot ? `0 0 16px ${C.gold}` : "none",
                }}
              />
            );
          })}
        </div>
        <div style={{ ...label, fontSize: 20, marginTop: 10 }}>Sxematik: gün ərzində sərnişin axını (pik saatlar)</div>
      </div>
      <div style={{ flex: 0.95, display: "flex", flexDirection: "column", gap: 28 }}>
        {facts.map((x, i) => (
          <Reveal key={i} delay={90 + i * 40} y={40}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 32,
                padding: "26px 34px",
                borderRadius: 24,
                border: `1.5px solid ${x.c}77`,
                background: "rgba(255,255,255,0.05)",
                boxShadow: `0 0 36px ${x.c}22`,
              }}
            >
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 52, color: x.c, minWidth: 230, whiteSpace: "nowrap" }}>{x.k}</div>
              <div style={{ ...label, fontSize: 27, color: C.text }}>{x.t}</div>
            </div>
          </Reveal>
        ))}
      </div>
      <Source text="Mənbə: Report.az, APA, AZERTAC (2025). Gündəlik rəqəm iş günləri üzrə orta göstəricidir." />
    </AbsoluteFill>
  );
};

/* ---------- 4. NETWORK (22s) ---------- */
const lines = [
  { c: C.red, pts: [[160, 640], [420, 600], [700, 520], [980, 470], [1260, 380], [1520, 330]], n: 11 },
  { c: C.green, pts: [[640, 880], [800, 700], [980, 470], [1130, 330], [1260, 200]], n: 8 },
  { c: C.purple, pts: [[1500, 700], [1360, 600], [1260, 380]], n: 5 },
];
const path = (p: number[][]) => p.map((q, i) => `${i ? "L" : "M"} ${q[0]} ${q[1]}`).join(" ");
const pointAt = (p: number[][], t: number) => {
  const segs = p.length - 1;
  const s = Math.min(segs - 1e-6, t * segs);
  const i = Math.floor(s);
  const k = s - i;
  return [p[i][0] + (p[i + 1][0] - p[i][0]) * k, p[i][1] + (p[i + 1][1] - p[i][1]) * k];
};
export const Network: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const newP = spring({ frame: f - 270, fps, config: { damping: 200 } });
  const count = Math.round(27 + 10 * newP);
  const newSt = [
    [1520, 330, C.red], [1130, 330, C.green], [1260, 200, C.green], [1500, 700, C.purple], [160, 640, C.red],
    [1590, 490, C.purple], [1100, 560, C.purple], [900, 380, C.green], [600, 700, C.red], [1700, 280, C.red],
  ];
  return (
    <AbsoluteFill style={{ ...pad }}>
      <div style={{ position: "absolute", left: 110, top: 100 }}>
        <Kicker text="Böyüyən şəbəkə" color={C.green} />
        <div style={{ height: 20 }} />
        <Headline text="2030-a doğru: +10 yeni stansiya" size={70} delay={6} />
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 120 }}>
        {lines.map((l, i) => (
          <g key={i}>
            <path
              d={path(l.pts)}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={interpolate(f, [30 + i * 25, 130 + i * 25], [1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) })}
              stroke={l.c}
              strokeWidth={14}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: `drop-shadow(0 0 16px ${l.c})` }}
            />
            {Array.from({ length: l.n }, (_, k) => {
              const t = k / (l.n - 1);
              const [x, y] = pointAt(l.pts, t);
              const on = interpolate(f, [30 + i * 25 + t * 100, 40 + i * 25 + t * 100], [0, 1], clamp);
              return <circle key={k} cx={x} cy={y} r={11 * on} fill={C.bg} stroke={C.text} strokeWidth={4} />;
            })}
          </g>
        ))}
        {newSt.map(([x, y, c], i) => {
          const on = interpolate(f, [270 + i * 8, 290 + i * 8], [0, 1], clamp);
          const pulse = 1 + 0.35 * Math.sin((f - 270) / 6 + i);
          return (
            <g key={i} opacity={on}>
              <circle cx={x as number} cy={y as number} r={30 * pulse} fill={C.gold} opacity={0.15} />
              <circle cx={x as number} cy={y as number} r={13} fill={C.gold} stroke={C.bg} strokeWidth={4} style={{ filter: `drop-shadow(0 0 12px ${C.gold})` }} />
            </g>
          );
        })}
      </svg>
      <div style={{ position: "absolute", right: 110, bottom: 130, textAlign: "right" }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 170, color: C.text, lineHeight: 1 }}>{count}</div>
        <div style={{ ...label, fontSize: 34 }}>stansiya</div>
        <Reveal delay={330} y={20}>
          <div style={{ ...label, fontSize: 24, color: C.gold, marginTop: 14, maxWidth: 520 }}>
            Uzunmüddətli hədəf: 76 stansiya və 119,1 km yeraltı şəbəkə
          </div>
        </Reveal>
      </div>
      <Source text="Mənbə: Trend, AZERTAC, AIIB (2025–2026). Sxem şərti xarakter daşıyır, coğrafi dəqiqlik iddiası yoxdur." />
    </AbsoluteFill>
  );
};

/* ---------- 5. AI (26s) ---------- */
export const AI: React.FC = () => {
  const items = [
    { n: "01", t: "Sərnişin axını proqnozu", d: "Stansiya üzrə sıxlığı saatlar əvvəldən görmək, intervalı dəqiq planlamaq", c: C.cyan },
    { n: "02", t: "Proqnozlu texniki xidmət", d: "Sensor datasından nasazlığı baş verməmiş aşkar etmək, dayanmaları azaltmaq", c: C.red },
    { n: "03", t: "Rəqəmsal köməkçi", d: "AZ, EN, RU dillərində marşrut, tarif və yenilik üzrə 24/7 cavab", c: C.green },
    { n: "04", t: "Enerji qənaəti", d: "Hərəkət rejimini analiz edib elektrik sərfini ağıllı idarə etmək", c: C.gold },
    { n: "05", t: "Təhlükəsizlik və əlçatanlıq", d: "Vizual analitika ilə sıxlıq xəbərdarlığı, ehtiyacı olan sərnişinlərə dəstək", c: C.purple },
  ];
  return (
    <AbsoluteFill style={{ ...pad, justifyContent: "center", gap: 40 }}>
      <div>
        <Kicker text="Təklif · Süni intellekt" color={C.cyan} />
        <div style={{ height: 20 }} />
        <Headline text="Beş realistik addım" size={80} delay={6} />
        <Reveal delay={30}>
          <div style={{ ...label, fontSize: 28, marginTop: 14 }}>Hər biri kiçik pilotla başlaya bilən, ölçülə bilən istiqamətdir.</div>
        </Reveal>
      </div>
      <div style={{ display: "flex", gap: 24 }}>
        {items.map((it, i) => (
          <Card key={i} color={it.c} delay={60 + i * 50} w={332} h={470}>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 64, color: it.c }}>{it.n}</div>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: C.text, lineHeight: 1.15, wordBreak: "break-word", hyphens: "auto" }}>{it.t}</div>
            <div style={{ ...label, fontSize: 22 }}>{it.d}</div>
          </Card>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 6. ROADMAP (14s) ---------- */
export const Roadmap: React.FC = () => {
  const f = useCurrentFrame();
  const prog = interpolate(f, [30, 130], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const steps = [
    { m: "0–3 ay", t: "Hazırlıq", d: "Data audit, məqsəd və KPI-lərin təyini", c: C.cyan },
    { m: "3–9 ay", t: "Pilot", d: "Bir xətt və ya bir neçə stansiyada sınaq", c: C.gold },
    { m: "9–18 ay", t: "Genişlənmə", d: "Nəticəyə görə bütün şəbəkəyə tətbiq", c: C.green },
  ];
  return (
    <AbsoluteFill style={{ ...pad, justifyContent: "center", gap: 70 }}>
      <div>
        <Kicker text="Yol xəritəsi" color={C.gold} />
        <div style={{ height: 20 }} />
        <Headline text="Kiçik başla, ölç, böyüt" size={84} delay={6} />
      </div>
      <div style={{ position: "relative", height: 330 }}>
        <div style={{ position: "absolute", top: 36, left: 0, right: 0, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.12)" }} />
        <div style={{ position: "absolute", top: 36, left: 0, width: `${prog * 100}%`, height: 10, borderRadius: 5, background: `linear-gradient(90deg, ${C.cyan}, ${C.gold}, ${C.green})`, boxShadow: `0 0 24px ${C.gold}` }} />
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          {steps.map((s, i) => {
            const on = interpolate(prog, [i / 2 - 0.02, i / 2 + 0.06], [0, 1], clamp);
            return (
              <div key={i} style={{ width: 500, opacity: 0.25 + 0.75 * on, transform: `translateY(${(1 - on) * 20}px)` }}>
                <div style={{ width: 84, height: 84, borderRadius: 42, background: C.bg, border: `6px solid ${s.c}`, boxShadow: `0 0 28px ${s.c}`, marginBottom: 30 }} />
                <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 28, color: s.c, letterSpacing: 3 }}>{s.m}</div>
                <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 56, color: C.text, margin: "6px 0 10px" }}>{s.t}</div>
                <div style={{ ...label, fontSize: 26 }}>{s.d}</div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 7. FINALE (10s) ---------- */
export const Finale: React.FC = () => {
  const f = useCurrentFrame();
  const glow = 0.5 + 0.5 * Math.sin(f / 18);
  return (
    <AbsoluteFill style={{ ...pad, justifyContent: "center", alignItems: "center", textAlign: "center" }}>
      <AbsoluteFill
        style={{ background: `radial-gradient(700px 400px at 50% 50%, ${C.gold}${Math.round(18 + glow * 18).toString(16)} , transparent 70%)` }}
      />
      <Kicker text="Bakı Metropoliteni" color={C.gold} />
      <div style={{ height: 30 }} />
      <Headline text="Metro təkcə qatar deyil — şəhərin zamanıdır" size={92} delay={10} style={{ justifyContent: "center", maxWidth: 1500 }} />
      <div style={{ height: 40 }} />
      <Reveal delay={110}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 44, color: C.cyan }}>
          Daha ağıllı · Daha sürətli · Daha əlçatan
        </div>
      </Reveal>
      <Reveal delay={170} y={20}>
        <div style={{ ...label, fontSize: 30, marginTop: 36, color: C.text }}>Gələcək artıq yoldadır. Birlikdə qururuq.</div>
      </Reveal>
    </AbsoluteFill>
  );
};
