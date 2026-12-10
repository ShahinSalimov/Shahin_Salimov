import { Composition } from "remotion";
import { MetroFilm, TOTAL_FRAMES } from "./MetroFilm";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="BakuMetro"
    component={MetroFilm}
    durationInFrames={TOTAL_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
