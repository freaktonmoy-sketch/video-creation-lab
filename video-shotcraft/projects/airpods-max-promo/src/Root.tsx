import React from 'react';
import { Composition } from 'remotion';
import { AirPodsMaxPromo } from './AirPodsMaxPromo';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="AirPodsMaxPromo"
        component={AirPodsMaxPromo}
        durationInFrames={900}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
