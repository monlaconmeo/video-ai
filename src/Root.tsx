import React from "react";
import { Composition, Folder } from "remotion";
import { ReelAd } from "./ReelAd";
import { PredatorReel, calculatePredatorMetadata } from "./predator/PredatorReel";
import { FPS, VIDEOS } from "./predator/config";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="ReelAd" component={ReelAd} durationInFrames={450} fps={30} width={1080} height={1920} />
    {/* Mỗi tổ hợp HOOK--THÂN--KẾT là một video riêng */}
    <Folder name="Predator">
      {VIDEOS.map((v) => (
        <Composition
          key={v.id}
          id={v.id}
          component={PredatorReel}
          durationInFrames={Math.round(v.total * FPS)}
          fps={FPS}
          width={1080}
          height={1920}
          defaultProps={{ videoId: v.id, clipDurations: v.clips.map(() => null), hasMusic: false, voices: v.parts.map(() => false) }}
          calculateMetadata={calculatePredatorMetadata}
        />
      ))}
    </Folder>
  </>
);
