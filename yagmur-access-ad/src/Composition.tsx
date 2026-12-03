import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/playfair-display/700-italic.css";
import "@fontsource/playfair-display/800-italic.css";
import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Composition,
  Sequence,
  continueRender,
  delayRender,
  staticFile,
} from "remotion";
import { Audio } from "@remotion/media";
import { CTA, Hook, Intro, LogoScene, Products, Wall } from "./Scenes";
import { S } from "./theme";

const FONT_SPECS = [
  "600 40px Montserrat",
  "700 40px Montserrat",
  "800 40px Montserrat",
  "900 40px Montserrat",
  "italic 700 40px 'Playfair Display'",
  "italic 800 40px 'Playfair Display'",
];
const SAMPLE = "Hər seçimdə ğüşıöç ə ı";

const useFonts = () => {
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    Promise.all(FONT_SPECS.map((s) => document.fonts.load(s, SAMPLE)))
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);
};

const seq = (r: readonly [number, number]) => ({
  from: r[0],
  durationInFrames: r[1] - r[0],
});

export const YagmurAd: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: "#09090B" }}>
      <Sequence {...seq(S.intro)}>
        <Intro />
      </Sequence>
      <Sequence {...seq(S.hook)}>
        <Hook />
      </Sequence>
      <Sequence {...seq(S.logo)}>
        <LogoScene />
      </Sequence>
      <Sequence {...seq(S.products)}>
        <Products />
      </Sequence>
      <Sequence {...seq(S.wall)}>
        <Wall />
      </Sequence>
      <Sequence {...seq(S.cta)}>
        <CTA />
      </Sequence>
      <Audio src={staticFile("soundtrack.wav")} />
    </AbsoluteFill>
  );
};

export const MyComposition = () => {
  return (
    <Composition
      id="YagmurAccessAd"
      component={YagmurAd}
      durationInFrames={900}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
