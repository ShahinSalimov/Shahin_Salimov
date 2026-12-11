import React from 'react';
import {Composition} from 'remotion';
import {Ad, TOTAL} from './Ad';

export const Root: React.FC = () => (
  <Composition id="RestaurantAd" component={Ad} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
);
