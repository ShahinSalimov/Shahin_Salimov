import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { RED } from "./theme";

// Every "i" is drawn as a dotless "ı" plus a red dot, so the red dot becomes
// the tittle of each letter. A trailing "." becomes a red dot too.
const DOT = 0.2; // dot size in em
const DOT_TOP = 0.135; // tittle position from top of the em box (tuned for Montserrat 800-900)
const PERIOD_TOP = 0.6;

export const RedTittle: React.FC<{
  pop: number;
  extraTransform?: string;
  top?: number;
  size?: number;
  shift?: number;
}> = ({ pop, extraTransform = "", top = DOT_TOP, size = DOT, shift = 0 }) => (
  <span
    style={{
      position: "absolute",
      left: "50%",
      top: `${top}em`,
      width: `${size}em`,
      height: `${size}em`,
      marginLeft: `${-size / 2 + shift}em`,
      borderRadius: "50%",
      background: RED,
      boxShadow: `0 0 0.25em ${RED}AA`,
      transform: `${extraTransform} scale(${pop})`,
      zIndex: 5,
    }}
  />
);

export const DotText: React.FC<{
  text: string;
  start: number; // frame (local) when words start appearing
  wordStagger?: number;
  dotDelay?: number; // after its word appears
  style?: React.CSSProperties;
  mask?: boolean;
  dotTop?: number;
  dotShift?: number;
}> = ({
  text,
  start,
  wordStagger = 4,
  dotDelay = 8,
  style,
  mask = true,
  dotTop,
  dotShift = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(" ");
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        columnGap: "0.28em",
        lineHeight: 1.05,
        ...style,
      }}
    >
      {words.map((w, wi) => {
        const ws = start + wi * wordStagger;
        const inP = spring({
          frame: frame - ws,
          fps,
          config: { damping: 16, mass: 0.6, stiffness: 170 },
        });
        const dotP = spring({
          frame: frame - ws - dotDelay,
          fps,
          config: { damping: 7, mass: 0.5, stiffness: 220 },
        });
        const chars = Array.from(w);
        return (
          <span
            key={wi}
            style={{
              display: "inline-block",
              overflow: mask ? "hidden" : "visible",
              padding: "0.12em 0.04em 0.08em",
              margin: "-0.12em -0.04em -0.08em",
            }}
          >
            <span
              style={{
                display: "inline-block",
                transform: `translateY(${(1 - inP) * 115}%)`,
              }}
            >
              {chars.map((c, ci) => {
                if (c === "i") {
                  return (
                    <span
                      key={ci}
                      style={{ position: "relative", display: "inline-block" }}
                    >
                      ı
                      <RedTittle pop={dotP} top={dotTop} shift={dotShift} />
                    </span>
                  );
                }
                if (c === "." && ci === chars.length - 1) {
                  return (
                    <span
                      key={ci}
                      style={{
                        position: "relative",
                        display: "inline-block",
                        width: "0.3em",
                      }}
                    >
                      &nbsp;
                      <RedTittle pop={dotP} top={PERIOD_TOP} size={0.22} />
                    </span>
                  );
                }
                return <React.Fragment key={ci}>{c}</React.Fragment>;
              })}
            </span>
          </span>
        );
      })}
    </div>
  );
};
