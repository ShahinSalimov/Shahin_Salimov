import React from 'react';
import {Composition} from 'remotion';
import {Reklam} from './Reklam';
import {Slides} from './Slides';
import {Covers} from './Covers';
import {AiVideoReklam} from './AiVideoReklam';
import {RestoranReklam} from './restoran';
import {Icons3D} from './Icons3D';
import {Soebet} from './soebet';
import {Cgi} from './cgi';
import {Wall} from './Wall';
import {Neon} from './Neon';
export const Root: React.FC = () => (
  <>
  <Composition id="Slides" component={Slides} durationInFrames={20} fps={30} width={1080} height={1920} />
  <Composition id="Covers" component={Covers} durationInFrames={8} fps={30} width={1080} height={1920} />
  <Composition id="AiVideo" component={AiVideoReklam} durationInFrames={1800} fps={30} width={1080} height={1920} />
  <Composition id="Restoran" component={RestoranReklam} durationInFrames={1800} fps={30} width={1080} height={1920} />
  <Composition id="Icons3D" component={Icons3D} durationInFrames={8} fps={30} width={1080} height={1080} />
  <Composition id="Soebet" component={Soebet} durationInFrames={2700} fps={30} width={1080} height={1920} />
  <Composition id="Cgi" component={Cgi} durationInFrames={1800} fps={30} width={1080} height={1920} />
  <Composition id="Wall" component={Wall} durationInFrames={2} fps={30} width={1080} height={1920} />
  <Composition id="Neon" component={Neon} durationInFrames={2} fps={30} width={1080} height={1920} />
  <Composition id="Reklam" component={Reklam} durationInFrames={1800} fps={30} width={1080} height={1920} />
  </>
);
