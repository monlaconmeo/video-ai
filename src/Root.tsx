import React from "react";
import { Composition } from "remotion";
import { ReelAd } from "./ReelAd";
import { PredatorReel, calculatePredatorMetadata } from "./predator/PredatorReel";
import { FPS, TOTAL } from "./predator/config";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="ReelAd" component={ReelAd} durationInFrames={450} fps={30} width={1080} height={1920} />
    <Composition
      id="PredatorReel"
      component={PredatorReel}
      durationInFrames={FPS * TOTAL}
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={{ clipDurations: [null, null, null, null, null], hasMusic: false, hasVoice: false }}
      calculateMetadata={calculatePredatorMetadata}
    />
  </>
);
