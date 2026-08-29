import React from 'react';
import {Composition} from 'remotion';
import {MagicNumber, TOTAL} from './Video';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="MagicNumber"
    component={MagicNumber}
    durationInFrames={TOTAL}
    fps={30}
    width={1920}
    height={1080}
  />
);
