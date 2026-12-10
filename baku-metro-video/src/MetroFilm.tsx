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

export const TOTAL_FRAMES = Math.round(S.finale[1] * FPS);

export const MetroFilm: React.FC = () => (
  <AbsoluteFill style={{ background: "#050B18" }}>
    <Background />
    {list.map(([[a, b], Comp], i) => (
      <Sequence key={i} from={Math.round(a * FPS)} durationInFrames={Math.round((b - a) * FPS)}>
        <Scene dur={Math.round((b - a) * FPS)}>
          <Comp />
        </Scene>
      </Sequence>
    ))}
  </AbsoluteFill>
);
