import React from 'react';
import {Composition} from 'remotion';
import {TaxtaIsleri, TOTAL} from './TaxtaIsleri';
export const Root: React.FC = () => (
  <>
    <Composition id="TaxtaIsleri" component={TaxtaIsleri} durationInFrames={TOTAL} fps={30} width={1080} height={1920} defaultProps={{voice: false}} />
    <Composition id="TaxtaIsleriSes" component={TaxtaIsleri} durationInFrames={TOTAL} fps={30} width={1080} height={1920} defaultProps={{voice: true}} />
  </>
);
