import React from 'react';
import {Composition} from 'remotion';
import {TemirReklam, TOTAL} from './TemirReklam';
export const Root: React.FC = () => (
  <Composition id="TemirReklam" component={TemirReklam} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
);
