import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { C, FONT } from "./theme";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Scene wrapper: fade in/out, slight push-in. Frame is local to the Sequence. */
export const Scene: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 14, dur - 14, dur], [0, 1, 1, 0], clamp);
  const s = interpolate(f, [0, dur], [1.0, 1.04], clamp);
  return (
    <AbsoluteFill style={{ opacity: o, transform: `scale(${s})` }}>{children}</AbsoluteFill>
  );
};

export const Background: React.FC = () => {
  const f = useCurrentFrame();
  const streaks = Array.from({ length: 14 }, (_, i) => {
    const y = 60 + random(`y${i}`) * 960;
    const speed = 6 + random(`s${i}`) * 14;
    const len = 160 + random(`l${i}`) * 380;
    const x = ((f * speed + random(`x${i}`) * 2600) % (1920 + len * 2)) - len;
    const col = [C.red, C.green, C.purple, C.cyan][i % 4];
    return { y, x, len, col, i };
  });
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(1200px 800px at 70% 20%, ${C.bg2} 0%, ${C.bg} 70%)`,
      }}
    >
      <svg width={1920} height={1080} style={{ position: "absolute", opacity: 0.18 }}>
        {Array.from({ length: 25 }, (_, i) => (
          <line key={`v${i}`} x1={i * 80} y1={0} x2={i * 80} y2={1080} stroke={C.mute} strokeWidth={0.5} />
        ))}
        {Array.from({ length: 14 }, (_, i) => (
          <line key={`h${i}`} x1={0} y1={i * 80} x2={1920} y2={i * 80} stroke={C.mute} strokeWidth={0.5} />
        ))}
      </svg>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {streaks.map((s) => (
          <rect
            key={s.i}
            x={s.x}
            y={s.y}
            width={s.len}
            height={3}
            rx={1.5}
            fill={s.col}
            opacity={0.35}
            style={{ filter: `drop-shadow(0 0 8px ${s.col})` }}
          />
        ))}
      </svg>
      <AbsoluteFill
        style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.65) 100%)" }}
      />
    </AbsoluteFill>
  );
};

export const Reveal: React.FC<{
  delay?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  y?: number;
}> = ({ delay = 0, children, style, y = 40 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - delay, fps, config: { damping: 200 } });
  const blur = interpolate(p, [0, 1], [14, 0]);
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${(1 - p) * y}px)`,
        filter: `blur(${blur}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Word-by-word kinetic headline */
export const Headline: React.FC<{
  text: string;
  size?: number;
  delay?: number;
  color?: string;
  weight?: number;
  style?: React.CSSProperties;
}> = ({ text, size = 96, delay = 0, color = C.text, weight = 800, style }) => (
  <div
    style={{
      display: "flex",
      flexWrap: "wrap",
      gap: `0 ${size * 0.28}px`,
      fontFamily: FONT,
      fontWeight: weight,
      fontSize: size,
      lineHeight: 1.08,
      color,
      letterSpacing: -1,
      ...style,
    }}
  >
    {text.split(" ").map((w, i) => (
      <Reveal key={i} delay={delay + i * 4} y={50}>
        {w}
      </Reveal>
    ))}
  </div>
);

export const Kicker: React.FC<{ text: string; color?: string; delay?: number }> = ({
  text,
  color = C.cyan,
  delay = 0,
}) => (
  <Reveal delay={delay} y={20}>
    <div
      style={{
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: 26,
        letterSpacing: 8,
        color,
        textTransform: "uppercase",
        display: "flex",
        alignItems: "center",
        gap: 20,
      }}
    >
      <span style={{ width: 64, height: 4, background: color, borderRadius: 2, boxShadow: `0 0 16px ${color}` }} />
      {text}
    </div>
  </Reveal>
);

export const fmt = (n: number, dec = 0) => {
  const [i, d] = n.toFixed(dec).split(".");
  const ip = i.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return d ? `${ip},${d}` : ip;
};

export const Counter: React.FC<{
  to: number;
  dec?: number;
  delay?: number;
  dur?: number;
  from?: number;
}> = ({ to, dec = 0, delay = 0, dur = 50, from = 0 }) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [delay, delay + dur], [from, to], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return <>{fmt(v, dec)}</>;
};

export const Source: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute",
      left: 110,
      bottom: 46,
      fontFamily: FONT,
      fontWeight: 500,
      fontSize: 20,
      color: C.mute,
      opacity: 0.8,
    }}
  >
    {text}
  </div>
);

export const Card: React.FC<{
  color: string;
  delay: number;
  children: React.ReactNode;
  w?: number;
  h?: number;
}> = ({ color, delay, children, w = 400, h = 380 }) => (
  <Reveal delay={delay} y={60}>
    <div
      style={{
        width: w,
        height: h,
        borderRadius: 28,
        padding: 36,
        boxSizing: "border-box",
        background: "linear-gradient(160deg, rgba(255,255,255,0.09), rgba(255,255,255,0.02))",
        border: `1.5px solid ${color}88`,
        boxShadow: `0 0 50px ${color}33, inset 0 0 40px ${color}11`,
        backdropFilter: "blur(8px)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {children}
    </div>
  </Reveal>
);
