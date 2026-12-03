import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { DotText, RedTittle } from "./DotText";
import {
  BG,
  CYAN,
  GOLD,
  GOLD_LIGHT,
  PRODUCT_LEN,
  RED,
  SANS,
  SERIF,
  TEAL,
} from "./theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Red circle that covers the screen. p=1 full red, p=0 nothing.
export const RedIris: React.FC<{ p: number; x?: number; y?: number }> = ({
  p,
  x = 540,
  y = 960,
}) => {
  if (p <= 0.001) return null;
  return (
    <AbsoluteFill
      style={{
        background: RED,
        clipPath: `circle(${p * 1150}px at ${x}px ${y}px)`,
        zIndex: 50,
      }}
    />
  );
};

const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)",
      pointerEvents: "none",
    }}
  />
);

/* ---------------------------------- INTRO --------------------------------- */
const FLOOR = 1080;
const IMPACTS = [12, 26, 37, 45];
const HEIGHTS = [420, 200, 80];

const dotY = (t: number) => {
  if (t <= IMPACTS[0]) {
    const k = t / IMPACTS[0];
    return FLOOR - (FLOOR + 80) * (1 - k * k);
  }
  for (let i = 0; i < IMPACTS.length - 1; i++) {
    const a = IMPACTS[i];
    const b = IMPACTS[i + 1];
    if (t <= b) {
      const mid = (a + b) / 2;
      const half = (b - a) / 2;
      const k = (t - mid) / half;
      return FLOOR - HEIGHTS[i] * (1 - k * k);
    }
  }
  return (
    FLOOR -
    interpolate(t, [48, 60], [0, 1500], {
      ...clamp,
      easing: Easing.in(Easing.cubic),
    })
  );
};

export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const y = dotY(f);
  let sx = 1;
  let sy = 1;
  IMPACTS.forEach((imp, i) => {
    const d = Math.abs(f - imp);
    if (d < 3) {
      const amt = (1 - d / 3) * 0.45 * (1 - i * 0.2);
      sx += amt;
      sy -= amt * 0.7;
    }
  });
  if (f > 47) {
    const st = interpolate(f, [47, 52], [0, 1], clamp);
    sx = 1 - 0.35 * st;
    sy = 1 + 1.4 * st;
  }
  const shadowScale = interpolate(y, [FLOOR - 500, FLOOR], [0.3, 1], clamp);
  const glow = interpolate(f, [0, 20], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% ${FLOOR}px, ${RED}22 0%, rgba(0,0,0,0) 40%)`,
          opacity: glow,
        }}
      />
      {/* floor shadow */}
      <div
        style={{
          position: "absolute",
          left: 540 - 60,
          top: FLOOR + 38,
          width: 120,
          height: 18,
          borderRadius: "50%",
          background: "rgba(232,32,42,0.35)",
          filter: "blur(8px)",
          transform: `scale(${shadowScale})`,
          opacity: f > 48 ? interpolate(f, [48, 54], [1, 0], clamp) : 1,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 540 - 38,
          top: y - 38,
          width: 76,
          height: 76,
          borderRadius: "50%",
          background: RED,
          boxShadow: `0 0 40px ${RED}AA`,
          transform: `scale(${sx}, ${sy})`,
          transformOrigin: "50% 100%",
        }}
      />
      <Vignette />
    </AbsoluteFill>
  );
};

/* ---------------------------------- HOOK ---------------------------------- */
const HERO_WORD = ["k", "e", "y", "f", "i", "y", "y", "ə", "t"];

export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const landF = 40;
  const fall = interpolate(f, [landF - 9, landF], [-1150, 0], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const bounce =
    f > landF
      ? -Math.abs(Math.sin((f - landF) * 0.45)) * 60 * Math.exp(-(f - landF) * 0.18)
      : 0;
  const squash =
    f >= landF && f < landF + 4
      ? `scale(${1.5 - (f - landF) * 0.12}, ${0.6 + (f - landF) * 0.1})`
      : "";
  const wipe = interpolate(f, [90, 105], [1, 150], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const underline = interpolate(f, [50, 66], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const zoom = interpolate(f, [0, 105], [1, 1.08]);
  return (
    <AbsoluteFill style={{ background: BG, fontFamily: SANS }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 50%, #1b1b20 0%, ${BG} 60%)`,
        }}
      />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          transform: `scale(${zoom})`,
        }}
      >
        <DotText
          text="Hər detalda"
          start={2}
          wordStagger={6}
          style={{
            fontSize: 112,
            fontWeight: 800,
            color: "white",
            marginBottom: 10,
          }}
        />
        <div
          style={{
            display: "flex",
            fontSize: 196,
            fontWeight: 900,
            letterSpacing: "-0.02em",
            lineHeight: 1.05,
          }}
        >
          {HERO_WORD.map((c, i) => {
            const p = spring({
              frame: f - 16 - i * 2,
              fps,
              config: { damping: 14, mass: 0.5, stiffness: 180 },
            });
            const style: React.CSSProperties = {
              display: "inline-block",
              transform: `translateY(${(1 - p) * 120}%) rotate(${(1 - p) * 12}deg)`,
              opacity: p,
              background: `linear-gradient(180deg, #FFFFFF 0%, ${GOLD_LIGHT} 55%, ${GOLD} 100%)`,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            };
            if (c === "i") {
              return (
                <span key={i} style={{ position: "relative", display: "inline-block" }}>
                  <span style={style}>ı</span>
                  <RedTittle
                    pop={f >= landF - 9 ? 1 : 0}
                    extraTransform={`translateY(${fall + bounce}px) ${squash} scale(${wipe})`}
                  />
                </span>
              );
            }
            return (
              <span key={i} style={style}>
                {c}
              </span>
            );
          })}
        </div>
        <div
          style={{
            width: 640,
            height: 8,
            borderRadius: 4,
            marginTop: 26,
            background: `linear-gradient(90deg, rgba(0,0,0,0), ${GOLD}, rgba(0,0,0,0))`,
            transform: `scaleX(${underline})`,
          }}
        />
        <div
          style={{
            marginTop: 40,
            fontSize: 40,
            letterSpacing: "0.5em",
            color: GOLD,
            fontWeight: 600,
            opacity: interpolate(f, [58, 70], [0, 1], clamp),
            transform: `translateY(${interpolate(f, [58, 70], [20, 0], clamp)}px)`,
          }}
        >
          YAĞMUR ACCESS
        </div>
      </AbsoluteFill>
      <Vignette />
    </AbsoluteFill>
  );
};

/* ---------------------------------- LOGO ---------------------------------- */
const Sparkle: React.FC<{ x: number; y: number; s: number; d: number }> = ({
  x,
  y,
  s,
  d,
}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [d, d + 10, d + 22], [0, 1, 0.25], clamp);
  return (
    <svg
      width={s}
      height={s}
      viewBox="0 0 10 10"
      style={{
        position: "absolute",
        left: x - s / 2,
        top: y - s / 2,
        transform: `scale(${t}) rotate(${f * 3}deg)`,
        opacity: t,
        filter: `drop-shadow(0 0 8px ${GOLD})`,
      }}
    >
      <path d="M5 0 L6 4 L10 5 L6 6 L5 10 L4 6 L0 5 L4 4 Z" fill={GOLD} />
    </svg>
  );
};

export const LogoRing: React.FC<{ size: number; draw: number; spin?: number }> = ({
  size,
  draw,
  spin = 0,
}) => {
  const r = size / 2 - 14;
  const c = 2 * Math.PI * r;
  return (
    <svg
      width={size}
      height={size}
      style={{ position: "absolute", left: 0, top: 0, transform: `rotate(${-90 + spin}deg)` }}
    >
      <defs>
        <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={CYAN} />
          <stop offset="100%" stopColor={TEAL} />
        </linearGradient>
      </defs>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="url(#ring)"
        strokeWidth={22}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - draw)}
      />
    </svg>
  );
};

export const LogoBadge: React.FC<{ size: number; start: number }> = ({
  size,
  start,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({
    frame: f - start,
    fps,
    config: { damping: 12, mass: 0.7, stiffness: 140 },
  });
  const draw = interpolate(f, [start + 4, start + 30], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const inner = size * 0.86;
  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        transform: `scale(${p}) rotate(${(1 - p) * -25}deg)`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: (size - inner) / 2,
          top: (size - inner) / 2,
          width: inner,
          height: inner,
          borderRadius: "50%",
          background: "white",
          boxShadow: "0 30px 80px rgba(0,0,0,0.25)",
          overflow: "hidden",
        }}
      >
        <Img
          src={staticFile("logo_inner.png")}
          style={{ width: "100%", height: "100%" }}
        />
      </div>
      <LogoRing size={size} draw={draw} spin={f * 0.6} />
    </div>
  );
};

export const LogoScene: React.FC = () => {
  const f = useCurrentFrame();
  const reveal = interpolate(f, [0, 14], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const exit = interpolate(f, [76, 90], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{ background: RED, fontFamily: SANS }}>
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 42%, #FFFFFF 0%, #F3EFE7 70%)",
          clipPath: `circle(${reveal * 1150}px at 540px 960px)`,
        }}
      >
        <AbsoluteFill style={{ alignItems: "center", top: 330 }}>
          <LogoBadge size={700} start={4} />
        </AbsoluteFill>
        <Sparkle x={200} y={420} s={70} d={18} />
        <Sparkle x={900} y={360} s={50} d={24} />
        <Sparkle x={930} y={980} s={60} d={30} />
        <Sparkle x={160} y={1000} s={40} d={36} />
        <div
          style={{
            position: "absolute",
            top: 1150,
            width: "100%",
            textAlign: "center",
            fontSize: 38,
            letterSpacing: "0.45em",
            fontWeight: 600,
            color: "#8C6E3C",
            opacity: interpolate(f, [26, 38], [0, 1], clamp),
            transform: `translateY(${interpolate(f, [26, 38], [24, 0], clamp)}px)`,
          }}
        >
          TELEFON AKSESUARLARI
        </div>
        <div style={{ position: "absolute", top: 1260, width: "100%" }}>
          <DotText
            text="Hər seçimdə etibar."
            start={36}
            wordStagger={5}
            style={{
              fontFamily: SERIF,
              fontSize: 96,
              fontWeight: 800,
              fontStyle: "italic",
              color: "#141414",
            }}
            dotTop={0.2}
            dotShift={0.07}
          />
        </div>
      </AbsoluteFill>
      <RedIris p={exit} />
    </AbsoluteFill>
  );
};

/* -------------------------------- PRODUCTS -------------------------------- */
type Product = { img: string; label: string; brand: string };
export const PRODUCTS: Product[] = [
  { img: "earbuds", label: "Simsiz qulaqlıq", brand: "ACEFAST · ANC + ENC" },
  { img: "powerbank", label: "Powerbank.", brand: "HOCO" },
  { img: "watch", label: "Ağıllı saat.", brand: "HOCO SMART WATCH" },
  { img: "charger", label: "Sürətli adapter", brand: "ACEFAST · GaN 40W" },
  { img: "projector", label: "Smart proyektor.", brand: "HOCO" },
  { img: "mic", label: "Karaoke mikrofon", brand: "HOCO" },
  { img: "camera", label: "Günəş panelli kamera", brand: "4G · MULTI LENS" },
  { img: "gamepad", label: "Simsiz gamepad", brand: "HOCO" },
];

const ENTER = [
  { x: 1300, y: 0, r: 14, s: 1 },
  { x: -1300, y: 0, r: -14, s: 1 },
  { x: 0, y: 0, r: 0, s: 0.3 },
  { x: 0, y: 1500, r: 8, s: 1 },
];

const ProductSlide: React.FC<{ p: Product; i: number }> = ({ p, i }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const v = ENTER[i % ENTER.length];
  const s = spring({ frame: f, fps, config: { damping: 15, mass: 0.6, stiffness: 170 } });
  const e = interpolate(f, [PRODUCT_LEN - 7, PRODUCT_LEN], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const dir = i % 2 === 0 ? -1 : 1;
  const x = v.x * (1 - s) + dir * 1400 * e;
  const y = v.y * (1 - s);
  const rot = v.r * (1 - s) + dir * 10 * e;
  const sc = v.s + (1 - v.s) * s;
  const blur = Math.min(18, Math.abs(1 - s) * 30 + e * 22);
  const kb = interpolate(f, [0, PRODUCT_LEN], [1.12, 1.0]);
  const textOut = interpolate(f, [PRODUCT_LEN - 6, PRODUCT_LEN], [1, 0], clamp);
  return (
    <AbsoluteFill>
      {/* giant background number */}
      <div
        style={{
          position: "absolute",
          top: 140,
          width: "100%",
          textAlign: "center",
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: 760,
          lineHeight: 1,
          color: "transparent",
          WebkitTextStroke: "3px rgba(255,255,255,0.07)",
          transform: `translateX(${(1 - s) * -dir * 200}px)`,
        }}
      >
        {String(i + 1).padStart(2, "0")}
      </div>
      <div
        style={{
          position: "absolute",
          left: 110,
          top: 330,
          width: 860,
          height: 780,
          borderRadius: 56,
          overflow: "hidden",
          background: "#fff",
          transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${sc})`,
          filter: `blur(${blur}px)`,
          boxShadow: `0 40px 120px rgba(0,0,0,0.6), 0 0 0 4px rgba(255,255,255,0.08)`,
        }}
      >
        <Img
          src={staticFile(`products/${p.img}.jpg`)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${kb})`,
          }}
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(0,0,0,0) 65%, rgba(0,0,0,0.25) 100%)",
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          top: 1180,
          left: 60,
          right: 60,
          opacity: textOut,
        }}
      >
        <DotText
          text={p.label}
          start={6}
          wordStagger={4}
          dotDelay={6}
          style={{ fontFamily: SANS, fontSize: 104, fontWeight: 900, color: "white" }}
        />
        <div
          style={{
            marginTop: 26,
            textAlign: "center",
            fontFamily: SANS,
            fontSize: 38,
            fontWeight: 700,
            letterSpacing: "0.35em",
            color: GOLD,
            opacity: interpolate(f, [12, 20], [0, 1], clamp),
            transform: `translateY(${interpolate(f, [12, 20], [20, 0], clamp)}px)`,
          }}
        >
          {p.brand}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Products: React.FC = () => {
  const f = useCurrentFrame();
  const idx = Math.min(PRODUCTS.length - 1, Math.floor(f / PRODUCT_LEN));
  const irisIn = interpolate(f, [0, 12], [1, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{ background: BG, fontFamily: SANS }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 40%, #22222a 0%, ${BG} 62%)`,
        }}
      />
      {PRODUCTS.map((p, i) => (
        <Sequence key={i} from={i * PRODUCT_LEN} durationInFrames={PRODUCT_LEN}>
          <ProductSlide p={p} i={i} />
        </Sequence>
      ))}
      {/* top bar: logo + counter */}
      <div
        style={{
          position: "absolute",
          top: 96,
          left: 80,
          right: 80,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div
            style={{
              width: 118,
              height: 118,
              borderRadius: "50%",
              padding: 6,
              background: `linear-gradient(135deg, ${CYAN}, ${TEAL})`,
            }}
          >
            <Img
              src={staticFile("logo_inner.png")}
              style={{ width: "100%", height: "100%", borderRadius: "50%" }}
            />
          </div>
          <div style={{ color: "white", fontWeight: 800, fontSize: 40 }}>
            Yağmur Access
          </div>
        </div>
        <div style={{ color: "white", fontWeight: 800, fontSize: 42 }}>
          <span style={{ color: RED }}>{String(idx + 1).padStart(2, "0")}</span>
          <span style={{ opacity: 0.45 }}> / {String(PRODUCTS.length).padStart(2, "0")}</span>
        </div>
      </div>
      {/* progress dots */}
      <div
        style={{
          position: "absolute",
          top: 1700,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 26,
        }}
      >
        {PRODUCTS.map((_, i) => {
          const active = i === idx;
          return (
            <div
              key={i}
              style={{
                width: active ? 30 : 16,
                height: active ? 30 : 16,
                borderRadius: "50%",
                background: active ? RED : i < idx ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.18)",
                boxShadow: active ? `0 0 24px ${RED}` : "none",
              }}
            />
          );
        })}
      </div>
      <Vignette />
      <RedIris p={irisIn} />
    </AbsoluteFill>
  );
};

/* ---------------------------------- WALL ---------------------------------- */
export const Wall: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tiles = Array.from({ length: 16 }, (_, k) => k);
  const pan = interpolate(f, [0, 165], [140, -140]);
  const overlay = interpolate(f, [16, 30], [0, 0.66], clamp);
  const exit = interpolate(f, [148, 165], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{ background: BG, fontFamily: SANS, overflow: "hidden" }}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 300px)",
            gap: 22,
            transform: `translateY(${pan}px) rotate(-8deg) scale(1.42)`,
          }}
        >
          {tiles.map((k) => {
            const r = Math.floor(k / 4);
            const c = k % 4;
            const p = spring({
              frame: f - (r + c) * 2,
              fps,
              config: { damping: 13, mass: 0.5, stiffness: 190 },
            });
            return (
              <div
                key={k}
                style={{
                  width: 300,
                  height: 334,
                  borderRadius: 28,
                  overflow: "hidden",
                  transform: `scale(${p})`,
                  opacity: p,
                  boxShadow: "0 18px 40px rgba(0,0,0,0.5)",
                }}
              >
                <Img
                  src={staticFile(`wall/w${k}.jpg`)}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(9,9,11,${overlay})` }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            fontSize: 220,
            fontWeight: 900,
            color: RED,
            lineHeight: 1,
            transform: `scale(${spring({ frame: f - 20, fps, config: { damping: 10, mass: 0.6 } })})`,
            textShadow: `0 0 60px ${RED}88`,
          }}
        >
          100%
        </div>
        <DotText
          text="orijinal məhsul"
          start={28}
          wordStagger={5}
          style={{ fontSize: 112, fontWeight: 900, color: "white", marginTop: 6 }}
        />
        <div
          style={{
            marginTop: 54,
            display: "flex",
            alignItems: "center",
            gap: 30,
            fontSize: 50,
            fontWeight: 800,
            letterSpacing: "0.12em",
            color: GOLD_LIGHT,
            opacity: interpolate(f, [52, 62], [0, 1], clamp),
            transform: `translateY(${interpolate(f, [52, 62], [30, 0], clamp)}px)`,
          }}
        >
          <span>HOCO</span>
          <span style={{ width: 16, height: 16, borderRadius: "50%", background: RED }} />
          <span>ACEFAST</span>
          <span style={{ width: 16, height: 16, borderRadius: "50%", background: RED }} />
          <span>BOROFONE</span>
        </div>
        <DotText
          text="Sürətli çatdırılma."
          start={76}
          wordStagger={5}
          style={{ fontSize: 88, fontWeight: 800, color: "white", marginTop: 60 }}
        />
      </AbsoluteFill>
      <Vignette />
      <RedIris p={exit} />
    </AbsoluteFill>
  );
};

/* ----------------------------------- CTA ---------------------------------- */
const PHONE_PATH =
  "M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z";

export const CTA: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const irisIn = interpolate(f, [0, 12], [1, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const pill = spring({ frame: f - 30, fps, config: { damping: 11, mass: 0.7 } });
  const pulse = f > 60 ? 1 + Math.sin((f - 60) * 0.25) * 0.025 : 1;
  const ring = f > 60 ? ((f - 60) % 30) / 30 : 0;
  return (
    <AbsoluteFill style={{ background: BG, fontFamily: SANS }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 30%, #26262e 0%, ${BG} 60%)`,
        }}
      />
      <AbsoluteFill style={{ alignItems: "center", top: 250 }}>
        <LogoBadge size={540} start={4} />
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 880, width: "100%" }}>
        <DotText
          text="Sifariş üçün"
          start={18}
          wordStagger={5}
          style={{ fontSize: 84, fontWeight: 800, color: "white" }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          top: 1030,
          left: 90,
          width: 900,
          height: 172,
          transform: `scale(${pill * pulse})`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 86,
            border: `4px solid ${RED}`,
            transform: `scale(${1 + ring * 0.12})`,
            opacity: f > 60 ? 1 - ring : 0,
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 86,
            background: "white",
            display: "flex",
            alignItems: "center",
            gap: 30,
            paddingLeft: 26,
            boxShadow: `0 20px 70px ${RED}55`,
          }}
        >
          <div
            style={{
              width: 122,
              height: 122,
              borderRadius: "50%",
              background: RED,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <svg width={66} height={66} viewBox="0 0 24 24">
              <path d={PHONE_PATH} fill="white" />
            </svg>
          </div>
          <div style={{ fontSize: 92, fontWeight: 900, color: "#111", letterSpacing: "0.01em" }}>
            070 223 71 01
          </div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1268,
          width: "100%",
          textAlign: "center",
          fontSize: 40,
          fontWeight: 700,
          letterSpacing: "0.2em",
          color: GOLD,
          opacity: interpolate(f, [44, 54], [0, 1], clamp),
        }}
      >
        WHATSAPP · TIKTOK · INSTAGRAM
      </div>
      <div
        style={{
          position: "absolute",
          top: 1336,
          width: "100%",
          textAlign: "center",
          fontSize: 68,
          fontWeight: 800,
          color: "white",
          opacity: interpolate(f, [50, 60], [0, 1], clamp),
          transform: `translateY(${interpolate(f, [50, 60], [24, 0], clamp)}px)`,
        }}
      >
        @yagmur_access
      </div>
      <div style={{ position: "absolute", top: 1560, width: "100%" }}>
        <DotText
          text="Hər detalda keyfiyyət."
          start={64}
          wordStagger={4}
          style={{
            fontFamily: SERIF,
            fontStyle: "italic",
            fontSize: 70,
            fontWeight: 700,
            color: GOLD_LIGHT,
          }}
          dotTop={0.2}
            dotShift={0.07}
        />
      </div>
      <Vignette />
      <RedIris p={irisIn} />
    </AbsoluteFill>
  );
};
