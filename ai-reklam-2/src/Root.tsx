import React from 'react';
import {Composition} from 'remotion';
import {Reklam} from './Reklam';
import {Slides} from './Slides';
export const Root: React.FC = () => (
  <>
  <Composition id="Slides" component={Slides} durationInFrames={20} fps={30} width={1080} height={1920} />
  <Composition id="Reklam" component={Reklam} durationInFrames={1800} fps={30} width={1080} height={1920} />
  </>
);
