import { continueRender, delayRender, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";

export const C = {
  bg: "#050B18",
  bg2: "#0A1630",
  text: "#F4F7FF",
  mute: "#8FA3C7",
  red: "#E4002B",
  green: "#00B35A",
  purple: "#9A55E0",
  gold: "#FFC93C",
  cyan: "#3CE0FF",
};

export const FONT = '"MontExt","MontLat",sans-serif';

const h = delayRender("fonts");
const jobs: Promise<void>[] = [];
for (const w of [500, 700, 800]) {
  jobs.push(
    loadFont({
      family: "MontLat",
      url: staticFile(`montserrat-latin-${w}-normal.woff2`),
      weight: String(w),
    }),
    loadFont({
      family: "MontExt",
      url: staticFile(`montserrat-latin-ext-${w}-normal.woff2`),
      weight: String(w),
    }),
  );
}
Promise.all(jobs).then(() => continueRender(h)).catch(() => continueRender(h));

// scene boundaries (seconds) - 120 s total
export const S = {
  intro: [0, 11.6],
  numbers: [11.6, 26.45],
  daily: [26.45, 42.4],
  network: [42.4, 56.0],
  ai: [56.0, 75.4],
  roadmap: [75.4, 81.1],
  finale: [81.1, 92],
} as const;
export const FPS = 30;
