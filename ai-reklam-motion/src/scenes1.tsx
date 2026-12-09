import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Bg, C, Chip, FONT, Reveal, ease, tween} from './theme';

/* ───────── S1: Hook (150f) ───────── */
export const SceneHook: React.FC = () => {
  const f = useCurrentFrame();
  const strike = tween(f, 52, 66);
  const shake = f > 52 && f < 66 ? Math.sin(f * 7) * 6 : 0;
  const flash = interpolate(f, [100, 104, 112], [0, 0.35, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill>
      <Bg accent={C.coral} accent2={C.violet} />
      <AbsoluteFill style={{justifyContent: 'center', padding: '0 70px'}}>
        <Reveal at={0} size={92} weight={700} color={C.dim} align="left">
          Sosial şəbəkədə hamı
        </Reveal>
        <div style={{position: 'relative', transform: `translateX(${shake}px)`}}>
          <Reveal at={8} size={134} weight={900} align="left">
            eyni reklam
          </Reveal>
          <div
            style={{
              position: 'absolute',
              left: 40,
              top: '52%',
              height: 14,
              width: `${strike * 92}%`,
              background: C.coral,
              borderRadius: 8,
            }}
          />
        </div>
        <Reveal at={18} size={190} weight={900} color={C.coral} align="left">
          çəkir.
        </Reveal>
        <div style={{height: 70}} />
        <Reveal at={78} size={104} weight={800} align="left">
          Siz fərqli olun.
        </Reveal>
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
    </AbsoluteFill>
  );
};

/* ───────── S2: Brand reveal (210f) ───────── */
export const SceneBrand: React.FC = () => {
  const f = useCurrentFrame();
  const ring = tween(f, 0, 50);
  const R = 150;
  const circ = 2 * Math.PI * R;
  const pop = tween(f, 30, 60);
  const spin = f * 1.2;
  const orbit = (i: number, rad: number, speed: number, col: string) => {
    const a = (f * speed + i * 120) * (Math.PI / 180);
    return (
      <div
        key={i + col}
        style={{
          position: 'absolute',
          left: 330 + Math.cos(a) * rad - 14,
          top: 330 + Math.sin(a) * rad - 14,
          width: 28,
          height: 28,
          borderRadius: 14,
          background: col,
          boxShadow: `0 0 30px ${col}`,
          opacity: pop,
        }}
      />
    );
  };
  return (
    <AbsoluteFill>
      <Bg />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', top: -120}}>
        <div style={{position: 'relative', width: 660, height: 660}}>
          <svg width={660} height={660} style={{position: 'absolute'}}>
            <circle cx={330} cy={330} r={R + 90} fill="none" stroke={C.line} strokeWidth={2} />
            <circle
              cx={330}
              cy={330}
              r={R}
              fill="none"
              stroke="url(#g)"
              strokeWidth={22}
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - ring)}
              transform={`rotate(${-90 + spin} 330 330)`}
            />
            <defs>
              <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor={C.violet} />
                <stop offset="1" stopColor={C.cyan} />
              </linearGradient>
            </defs>
          </svg>
          {orbit(0, R + 90, 2.2, C.cyan)}
          {orbit(1, R + 90, 2.2, C.coral)}
          {orbit(2, R + 90, 2.2, C.lime)}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 190,
              color: C.white,
              transform: `scale(${0.4 + 0.6 * pop})`,
              opacity: pop,
              letterSpacing: -8,
            }}
          >
            AI
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', top: 330}}>
        <Reveal at={50} size={96} weight={900}>
          Şahin Səlimov
        </Reveal>
        <Reveal at={62} size={46} weight={500} color={C.dim}>
          Reklam · Sistem · Veb sayt — hamısı AI ilə
        </Reveal>
        <div style={{height: 50}} />
        <div style={{display: 'flex', gap: 22}}>
          <Chip label="AI Reklam" at={90} color={C.coral} />
          <Chip label="Biznes sistemi" at={102} color={C.violet} />
          <Chip label="Veb sayt" at={114} color={C.cyan} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────── S3: AI Reklam Videoları (360f) ───────── */
export const SceneVideo: React.FC = () => {
  const f = useCurrentFrame();
  const phoneIn = tween(f, 10, 50);
  const t = Math.max(0, f - 40);
  const secs = Math.min(15, Math.floor(t / 14));
  const hearts = [0, 1, 2, 3, 4, 5].map((i) => {
    const start = 120 + i * 38;
    const p = ((f - start) % 120) / 120;
    const on = f > start;
    return (
      <div
        key={i}
        style={{
          position: 'absolute',
          right: 130 + (i % 3) * 36,
          bottom: 420 + p * 520,
          fontSize: 54,
          opacity: on ? 1 - p : 0,
          transform: `scale(${0.6 + p * 0.6})`,
          color: i % 2 ? C.coral : C.violet,
        }}
      >
        ♥
      </div>
    );
  });
  const clips = [
    {w: 230, c: C.violet, l: 'Ssenari'},
    {w: 330, c: C.coral, l: 'AI video'},
    {w: 250, c: C.cyan, l: 'Montaj'},
    {w: 110, c: C.lime, l: 'Post'},
  ];
  let x = 0;
  return (
    <AbsoluteFill>
      <Bg accent={C.coral} accent2={C.violet} />
      <AbsoluteFill style={{top: 230}}>
        <Reveal at={0} size={38} weight={700} color={C.coral}>
          01 / AI REKLAM VİDEOLARI
        </Reveal>
        <Reveal at={8} size={96} weight={900}>
          Reels və TikTok
        </Reveal>
        <Reveal at={16} size={96} weight={900} color={C.cyan}>
          üçün realistic çarx
        </Reveal>
      </AbsoluteFill>

      {/* phone */}
      <div
        style={{
          position: 'absolute',
          left: 270,
          top: 560 + (1 - phoneIn) * 200,
          width: 540,
          height: 780,
          borderRadius: 64,
          border: '10px solid #1b2145',
          background: '#05070f',
          overflow: 'hidden',
          opacity: phoneIn,
          boxShadow: `0 0 120px ${C.violet}55`,
          transform: `rotate(${(1 - phoneIn) * -8}deg)`,
        }}
      >
        <AbsoluteFill
          style={{
            background: `linear-gradient(${160 + f * 0.8}deg, ${C.violet}, ${C.coral} 55%, ${C.bg2})`,
          }}
        />
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 270 - 120 - i * 50,
              top: 330 - 120 - i * 50,
              width: 240 + i * 100,
              height: 240 + i * 100,
              borderRadius: '50%',
              border: `${4 - i}px solid rgba(255,255,255,${0.7 - i * 0.2})`,
              transform: `scale(${1 + Math.sin(f / 14 + i) * 0.08}) rotate(${f * (2 + i)}deg)`,
              borderTopColor: 'transparent',
            }}
          />
        ))}
        <div
          style={{
            position: 'absolute',
            left: 270 - 70,
            top: 330 - 70,
            width: 140,
            height: 140,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 30%, #fff, ' + C.cyan + ' 60%)',
            boxShadow: `0 0 90px ${C.cyan}`,
            transform: `translateY(${Math.sin(f / 12) * 16}px)`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 36,
            bottom: 90,
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 44,
            color: C.white,
            opacity: tween(f, 70, 90),
            transform: `translateY(${(1 - tween(f, 70, 90)) * 30}px)`,
          }}
        >
          Sizin brendiniz
          <div style={{fontSize: 26, fontWeight: 500, color: 'rgba(255,255,255,.8)'}}>
            15 saniyəlik reklam
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 36,
            right: 36,
            bottom: 40,
            height: 8,
            borderRadius: 4,
            background: 'rgba(255,255,255,.25)',
          }}
        >
          <div
            style={{
              width: `${Math.min(100, (t / 215) * 100)}%`,
              height: '100%',
              background: C.white,
              borderRadius: 4,
            }}
          />
        </div>
        <div
          style={{
            position: 'absolute',
            top: 22,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 26,
            color: 'rgba(255,255,255,.85)',
          }}
        >
          00:{String(secs).padStart(2, '0')}
        </div>
      </div>
      {hearts}

      {/* platform chips */}
      <div style={{position: 'absolute', left: 28, top: 640, display: 'flex', flexDirection: 'column', gap: 24}}>
        <Chip label="Instagram" at={40} color={C.coral} size={30} />
        <Chip label="TikTok" at={52} color={C.cyan} size={30} />
        <Chip label="9:16" at={64} color={C.lime} size={30} />
      </div>

      {/* timeline */}
      <div
        style={{
          position: 'absolute',
          left: 80,
          top: 1390,
          width: 920,
          height: 110,
          borderRadius: 24,
          background: C.card,
          border: `2px solid ${C.line}`,
          overflow: 'hidden',
          opacity: tween(f, 90, 110),
        }}
      >
        {clips.map((c, i) => {
          const left = 20 + x;
          x += c.w + 10;
          const p = tween(f, 100 + i * 14, 124 + i * 14);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left,
                top: 22,
                height: 66,
                width: c.w * p,
                borderRadius: 14,
                background: c.c,
                overflow: 'hidden',
                fontFamily: FONT,
                fontWeight: 700,
                fontSize: 26,
                color: '#0b0f1e',
                lineHeight: '66px',
                paddingLeft: 18,
                whiteSpace: 'nowrap',
              }}
            >
              {c.l}
            </div>
          );
        })}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            width: 4,
            background: C.white,
            left: 20 + tween(f, 150, 330, 0, 880, (n) => n),
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
