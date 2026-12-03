import React from 'react';
import {Composition} from 'remotion';
import {QabaInsaat, TOTAL} from './QabaInsaat';
export const Root: React.FC = () => (
  <Composition id="QabaInsaat" component={QabaInsaat} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
);
