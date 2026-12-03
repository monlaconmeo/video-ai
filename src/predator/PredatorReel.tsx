import React from "react";
import {
  AbsoluteFill,
  Audio,
  CalculateMetadataFunction,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { getVideoMetadata } from "@remotion/media-utils";
import { AUDIO, FPS, SCENES, TEXT, TOTAL } from "./config";

type Props = {
  clipDurations: (number | null)[]; // null = thiếu file
  hasMusic: boolean;
  hasVoice: boolean;
};

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "'Segoe UI', Arial, sans-serif";
const f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const exists = async (path: string) => {
  try {
    const r = await fetch(staticFile(path), { method: "HEAD" });
    return r.ok;
  } catch {
    return false;
  }
};

export const calculatePredatorMetadata: CalculateMetadataFunction<Props> = async () => {
  const clipDurations = await Promise.all(
    SCENES.map(async (s) => {
      if (!(await exists(s.file))) return null;
      
      try {
        return (await getVideoMetadata(staticFile(s.file))).durationInSeconds;
      } catch {
        return null;
      }
    })
  );
  return {
    props: {
      clipDurations,
      hasMusic: await exists(AUDIO.music),
      hasVoice: await exists(AUDIO.voice),
    },
  };
};

// Hạt phim + viền tối cho đoạn hồi ức
const FilmGrain: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" style={{ opacity: 0.18, mixBlendMode: "overlay" }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 30} />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.65) 100%)" }} />
      <AbsoluteFill style={{ background: "#000", opacity: frame % 47 < 2 ? 0.08 : 0 }} />
    </AbsoluteFill>
  );
};

const Placeholder: React.FC<{ name: string }> = ({ name }) => (
  <AbsoluteFill style={{ background: "#1c1917", justifyContent: "center", alignItems: "center" }}>
    <div style={{ color: "#a8a29e", fontFamily: SANS, fontSize: 60, textAlign: "center" }}>
      Thiếu clip
      <br />
      <b style={{ color: "#fff" }}>{name}</b>
    </div>
  </AbsoluteFill>
);

const Scene: React.FC<{ i: number; clipDur: number | null }> = ({ i, clipDur }) => {
  const s = SCENES[i];
  const frame = useCurrentFrame();
  const len = f(s.dur);
  const opacity = s.fadeIn > 0 ? interpolate(frame, [0, f(s.fadeIn)], [0, 1], clamp) : 1;
  // Clip ngắn hơn thời lượng cần -> phát chậm lại (tối đa 0.5x) cho đủ
  const rate = clipDur ? Math.max(0.5, Math.min(1, clipDur / s.dur)) : 1;
  // Zoom rất nhẹ để cảnh luôn chuyển động
  const zoom = interpolate(frame, [0, len], [1.0, 1.06], clamp);
  const filter = s.flashback ? "sepia(0.45) saturate(0.75) contrast(1.08) brightness(0.92)" : "none";
  return (
    <AbsoluteFill style={{ opacity }}>
      {clipDur && (s as any).square ? (
        <AbsoluteFill>
          {/* Nền mờ lấy từ chính clip (tắt tiếng) */}
          <OffthreadVideo
            src={staticFile(s.file)}
            muted
            style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "blur(40px) brightness(0.45)", transform: "scale(1.2)" }}
          />
          {/* Clip vuông giữ nguyên, không cắt, không zoom */}
          <div style={{ position: "absolute", left: 0, top: 220, width: 1080, height: 1080 }}>
            <OffthreadVideo
              src={staticFile(s.file)}
              playbackRate={rate}
              volume={(fr) => AUDIO.clipVolume * interpolate(fr, [0, 9, len - 12, len], [0, 1, 1, 0], clamp)}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          </div>
        </AbsoluteFill>
      ) : clipDur ? (
        <AbsoluteFill style={{ transform: `scale(${zoom})`, filter }}>
          <OffthreadVideo
            src={staticFile(s.file)}
            playbackRate={rate}
            volume={(fr) => AUDIO.clipVolume * interpolate(fr, [0, Math.max(1, f(s.fadeIn || 0.3)), len - 12, len], [0, 1, 1, 0], clamp)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>
      ) : (
        <Placeholder name={s.file} />
      )}
      {s.flashback && <FilmGrain />}
    </AbsoluteFill>
  );
};

const FadeText: React.FC<{ start: number; end: number; children: React.ReactNode; top: number }> = ({
  start,
  end,
  children,
  top,
}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [f(start), f(start) + 15, f(end) - 15, f(end)], [0, 1, 1, 0], clamp);
  const y = interpolate(frame, [f(start), f(start) + 20], [20, 0], clamp);
  return (
    <AbsoluteFill style={{ top, height: "auto", alignItems: "center", opacity: o, transform: `translateY(${y}px)`, padding: "0 70px" }}>
      {children}
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const s = f(TEXT.endCard.start);
  const o = (d: number) => interpolate(frame, [s + d, s + d + 15], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: o(0) }}>
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, transparent 62%, rgba(0,0,0,0.55) 80%)" }} />
      <div style={{ position: "absolute", top: 1335, width: "100%", textAlign: "center", padding: "0 60px" }}>
        <div style={{ fontFamily: SERIF, fontSize: 62, fontWeight: 700, color: "#fff", opacity: o(0), textShadow: "0 4px 20px #000" }}>
          {TEXT.endCard.title}
        </div>
        <div style={{ fontFamily: SANS, fontSize: 38, color: "#e7d8c2", marginTop: 8, opacity: o(8) }}>{TEXT.endCard.subtitle}</div>
        <div
          style={{
            display: "inline-block",
            marginTop: 22,
            padding: "12px 48px",
            borderRadius: 60,
            border: "3px solid #d6a96a",
            color: "#f5deb3",
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: 42,
            letterSpacing: 2,
            opacity: o(16),
          }}
        >
          {TEXT.endCard.url}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const PredatorReel: React.FC<Props> = ({ clipDurations, hasMusic, hasVoice }) => {
  const total = f(TOTAL);
  const musicVol = (fr: number) =>
    AUDIO.musicVolume *
    interpolate(fr, [0, 30, f(6), f(10), f(14), total - 60, total], [0, 1, 1, 1.4, 1.4, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SCENES.map((s, i) => (
        <Sequence key={s.file} from={f(s.start)} durationInFrames={f(s.dur)}>
          <Scene i={i} clipDur={clipDurations?.[i] ?? null} />
        </Sequence>
      ))}

      <FadeText start={TEXT.opening.start} end={TEXT.opening.end} top={1330}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 68, color: "#fff", textAlign: "center", lineHeight: 1.3, whiteSpace: "pre-line", textShadow: "0 4px 24px rgba(0,0,0,0.9)" }}>
          {TEXT.opening.text}
        </div>
      </FadeText>

      <FadeText start={TEXT.quote.start} end={TEXT.quote.end} top={1200}>
        <div style={{ fontFamily: SERIF, fontSize: 54, color: "#fdf6e3", textAlign: "center", lineHeight: 1.35, whiteSpace: "pre-line", background: "rgba(0,0,0,0.45)", padding: "18px 30px", borderRadius: 16 }}>
          {TEXT.quote.text}
        </div>
      </FadeText>

      <EndCard />

      {/* Chớp tối nhẹ ở khung cuối */}
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(useCurrentFrame(), [total - 8, total], [0, 0.6], clamp), pointerEvents: "none" }} />

      {hasMusic && <Audio src={staticFile(AUDIO.music)} volume={musicVol} />}
      {hasVoice && (
        <Sequence from={f(AUDIO.voiceStart)}>
          <Audio src={staticFile(AUDIO.voice)} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
