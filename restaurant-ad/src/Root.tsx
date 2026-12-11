import React from 'react';
import {Composition} from 'remotion';
import {Ad, TOTAL} from './Ad';
import {Services, SV_TOTAL} from './Services';

export const Root: React.FC = () => (
  <>
    <Composition id="RestaurantAd" component={Ad} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="ServicesAd" component={Services} durationInFrames={SV_TOTAL} fps={30} width={1080} height={1920} />
  </>
);
