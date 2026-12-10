import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Background, Scene } from "./parts";
import { AI, Daily, Finale, Intro, Network, Numbers, Roadmap } from "./scenes";
import { FPS, S } from "./theme";

const list = [
  [S.intro, Intro],
  [S.numbers, Numbers],
  [S.daily, Daily],
  [S.network, Network],
  [S.ai, AI],
  [S.roadmap, Roadmap],
  [S.finale, Finale],
] as const;

export const TOTAL_FRAMES = 120 * FPS;

export const MetroFilm: React.FC = () => (
  <AbsoluteFill style={{ background: "#050B18" }}>
    <Background />
    {list.map(([[a, b], Comp], i) => (
      <Sequence key={i} from={a * FPS} durationInFrames={(b - a) * FPS}>
        <Scene dur={(b - a) * FPS}>
          <Comp />
        </Scene>
      </Sequence>
    ))}
  </AbsoluteFill>
);
