import React from "react";
import {
  AbsoluteFill,
  Audio,
  CalculateMetadataFunction,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { getVideoMetadata } from "@remotion/media-utils";
import { AUDIO, Caption, FPS, Placed, VIDEOS } from "./config";

export type PredatorProps = {
  videoId: string;
  clipDurations: (number | null)[]; // null = thiếu file
  hasMusic: boolean;
  voices: boolean[]; // có file giọng đọc cho từng khối hay không
};

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "'Segoe UI', Arial, sans-serif";
const f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const getVideo = (id: string) => VIDEOS.find((v) => v.id === id) ?? VIDEOS[0];

const exists = async (path: string) => {
  try {
    const r = await fetch(staticFile(path), { method: "HEAD" });
    return r.ok;
  } catch {
    return false;
  }
};

export const calculatePredatorMetadata: CalculateMetadataFunction<PredatorProps> = async ({ props }) => {
  const video = getVideo(props.videoId);
  const clipDurations = await Promise.all(
    video.clips.map(async (c) => {
      if (!(await exists(c.file))) return null;
      try {
        return (await getVideoMetadata(staticFile(c.file))).durationInSeconds;
      } catch {
        return null;
      }
    })
  );
  return {
    durationInFrames: f(video.total),
    props: {
      ...props,
      clipDurations,
      hasMusic: await exists(AUDIO.music),
      voices: await Promise.all(video.parts.map((p) => (p.part.voice ? exists(p.part.voice.file) : false))),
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

const Scene: React.FC<{ s: Placed; clipDur: number | null }> = ({ s, clipDur }) => {
  const frame = useCurrentFrame();
  const len = f(s.dur);
  const fadeIn = s.fadeIn ?? 0;
  const opacity = fadeIn > 0 ? interpolate(frame, [0, f(fadeIn)], [0, 1], clamp) : 1;
  // Clip ngắn hơn thời lượng cần -> phát chậm lại (tối đa 0.5x) cho đủ
  const rate = clipDur ? Math.max(0.5, Math.min(1, clipDur / s.dur)) : 1;
  // Zoom rất nhẹ để cảnh luôn chuyển động
  const zoom = interpolate(frame, [0, len], [1.0, 1.06], clamp);
  const filter = s.flashback ? "sepia(0.45) saturate(0.75) contrast(1.08) brightness(0.92)" : "none";
  const volume = (fr: number) =>
    AUDIO.clipVolume * interpolate(fr, [0, Math.max(1, f(fadeIn || 0.3)), len - 12, len], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity }}>
      {clipDur && s.square ? (
        <AbsoluteFill>
          {/* Nền mờ lấy từ chính clip (tắt tiếng) */}
          <OffthreadVideo
            src={staticFile(s.file)}
            muted
            style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "blur(40px) brightness(0.45)", transform: "scale(1.2)" }}
          />
          {/* Clip vuông giữ nguyên, không cắt, không zoom */}
          <div style={{ position: "absolute", left: 0, top: 220, width: 1080, height: 1080 }}>
            <OffthreadVideo src={staticFile(s.file)} playbackRate={rate} volume={volume} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
          </div>
        </AbsoluteFill>
      ) : clipDur ? (
        <AbsoluteFill style={{ transform: `scale(${zoom})`, filter }}>
          <OffthreadVideo src={staticFile(s.file)} playbackRate={rate} volume={volume} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
      ) : (
        <Placeholder name={s.file} />
      )}
      {s.flashback && <FilmGrain />}
    </AbsoluteFill>
  );
};

const CAPTION_STYLE: Record<Caption["style"], { top: number; css: React.CSSProperties }> = {
  opening: {
    top: 1330,
    css: { fontFamily: SERIF, fontStyle: "italic", fontSize: 68, color: "#fff", lineHeight: 1.3, textShadow: "0 4px 24px rgba(0,0,0,0.9)" },
  },
  quote: {
    top: 1200,
    css: { fontFamily: SERIF, fontSize: 54, color: "#fdf6e3", lineHeight: 1.35, background: "rgba(0,0,0,0.45)", padding: "18px 30px", borderRadius: 16 },
  },
  ending: {
    top: 1460,
    css: { fontFamily: SERIF, fontStyle: "italic", fontSize: 64, color: "#fdf6e3", lineHeight: 1.35, textShadow: "0 4px 24px rgba(0,0,0,0.9)" },
  },
};

// Chữ mờ dần vào, trượt nhẹ lên (start/end tính theo giây tuyệt đối trong video)
const FadeText: React.FC<{ c: Caption; offset: number }> = ({ c, offset }) => {
  const frame = useCurrentFrame();
  const s = f(offset + c.start);
  const e = f(offset + c.end);
  const o = interpolate(frame, [s, s + 15, e - 15, e], [0, 1, 1, 0], clamp);
  const y = interpolate(frame, [s, s + 20], [20, 0], clamp);
  const st = CAPTION_STYLE[c.style];
  return (
    <AbsoluteFill style={{ top: st.top, height: "auto", alignItems: "center", opacity: o, transform: `translateY(${y}px)`, padding: "0 70px" }}>
      <div style={{ ...st.css, textAlign: "center", whiteSpace: "pre-line" }}>{c.text}</div>
    </AbsoluteFill>
  );
};

// Nền tối dần ở nửa dưới cho đoạn kết, để chữ dễ đọc
const EndingShade: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [f(start), f(start) + 20], [0, 1], clamp);
  return <AbsoluteFill style={{ opacity: o, pointerEvents: "none", background: "linear-gradient(to bottom, transparent 55%, rgba(0,0,0,0.6) 78%)" }} />;
};

export const PredatorReel: React.FC<PredatorProps> = ({ videoId, clipDurations, hasMusic, voices }) => {
  const video = getVideo(videoId);
  const frame = useCurrentFrame();
  const total = f(video.total);
  const [, body, ending] = video.parts;
  // Nhạc: vào nhẹ, lên ở cao trào (giữa phần thân), hạ ở đoạn kết, tắt dần cuối video
  const k = [0, 30, f(body.start), f((body.start + body.end) / 2), f(ending.start), total - 60, total];
  for (let i = 1; i < k.length; i++) k[i] = Math.max(k[i], k[i - 1] + 1);
  const musicVol = (fr: number) => AUDIO.musicVolume * interpolate(fr, k, [0, 1, 1, 1.4, 1.4, 1, 0], clamp);

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {video.clips.map((s, i) => (
        <Sequence key={`${s.file}-${i}`} from={f(s.start)} durationInFrames={f(s.dur)}>
          <Scene s={s} clipDur={clipDurations?.[i] ?? null} />
        </Sequence>
      ))}

      {ending.part.captions?.length ? <EndingShade start={ending.start} /> : null}

      {video.parts.map((p) => (p.part.captions ?? []).map((c, i) => <FadeText key={`${p.kind}-${i}`} c={c} offset={p.start} />))}

      {/* Tối dần về đen ở cuối video */}
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(frame, [total - 20, total], [0, 1], clamp), pointerEvents: "none" }} />

      {hasMusic && <Audio src={staticFile(AUDIO.music)} volume={musicVol} />}
      {video.parts.map((p, i) =>
        p.part.voice && voices?.[i] ? (
          <Sequence key={`voice-${p.kind}`} from={f(p.start + p.part.voice.start)}>
            <Audio src={staticFile(p.part.voice.file)} />
          </Sequence>
        ) : null
      )}
    </AbsoluteFill>
  );
};
