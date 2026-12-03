import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { product } from "./config";

const C = product.colors;
const FONT = "'Segoe UI', 'Arial', sans-serif";

const usePop = (delay = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping: 12, mass: 0.6 } });
};

const fadeOut = (frame: number, end: number) =>
  interpolate(frame, [end - 8, end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

// ---------- Nền chuyển động ----------
const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const angle = 160 + Math.sin(frame / 40) * 20;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${angle}deg, ${C.bgFrom}, ${C.bgTo})` }}>
      {[0, 1, 2, 3, 4].map((i) => {
        const x = 150 + i * 200 + Math.sin(frame / 30 + i) * 60;
        const y = ((frame * (1.5 + i * 0.4) + i * 400) % 2200) - 200;
        const s = 120 + i * 40;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: 1920 - y,
              width: s,
              height: s,
              borderRadius: "50%",
              background: i % 2 ? C.accent : "#60a5fa",
              opacity: 0.12,
              filter: "blur(20px)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Sản phẩm vẽ bằng CSS (thay bằng ảnh thật sau) ----------
const Bottle: React.FC<{ scale?: number }> = ({ scale = 1 }) => {
  const frame = useCurrentFrame();
  const float = Math.sin(frame / 12) * 12;
  return (
    <div style={{ transform: `translateY(${float}px) scale(${scale})`, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ width: 170, height: 90, borderRadius: "30px 30px 10px 10px", background: "#111827", boxShadow: "inset 0 -10px 0 #374151" }} />
      <div
        style={{
          width: 260,
          height: 620,
          marginTop: 8,
          borderRadius: 60,
          background: `linear-gradient(90deg, #c2410c, ${C.accent} 35%, #fdba74 50%, ${C.accent} 65%, #9a3412)`,
          boxShadow: "0 40px 80px rgba(0,0,0,0.45)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", color: "white", fontFamily: FONT, fontWeight: 900, fontSize: 90, letterSpacing: 18 }}>
          {product.name}
        </div>
      </div>
    </div>
  );
};

// ---------- Cảnh 1: Hook ----------
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const lines = product.hook.split("\n");
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: fadeOut(frame, 90) }}>
      {lines.map((l, i) => {
        const p = usePop(i * 10);
        return (
          <div
            key={i}
            style={{
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 120,
              color: i === lines.length - 1 ? C.accent : C.text,
              transform: `scale(${p}) rotate(${(1 - p) * -8}deg)`,
              textAlign: "center",
              lineHeight: 1.15,
              textShadow: "0 8px 30px rgba(0,0,0,0.4)",
            }}
          >
            {l}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Cảnh 2: Giới thiệu sản phẩm ----------
const Reveal: React.FC = () => {
  const frame = useCurrentFrame();
  const p = usePop(0);
  const t = usePop(15);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 300, opacity: fadeOut(frame, 90) }}>
      <div style={{ transform: `translateY(${(1 - p) * 800}px)` }}>
        <Bottle />
      </div>
      <div style={{ marginTop: 60, textAlign: "center", opacity: t, transform: `translateY(${(1 - t) * 60}px)` }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 150, color: C.text, letterSpacing: 20 }}>{product.name}</div>
        <div style={{ fontFamily: FONT, fontSize: 60, color: "#cbd5e1" }}>{product.subtitle}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Cảnh 3: Lợi ích ----------
const Benefits: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 90px", opacity: fadeOut(frame, 120) }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 90, color: C.accent, marginBottom: 60, opacity: usePop(0) }}>
        Vì sao chọn {product.name}?
      </div>
      {product.benefits.map((b, i) => {
        const p = usePop(12 + i * 18);
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 36,
              marginBottom: 44,
              padding: "36px 44px",
              borderRadius: 32,
              background: "rgba(255,255,255,0.1)",
              border: "2px solid rgba(255,255,255,0.2)",
              transform: `translateX(${(1 - p) * -1200}px)`,
            }}
          >
            <div style={{ minWidth: 90, height: 90, borderRadius: "50%", background: C.accent, color: "white", fontSize: 56, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT }}>
              ✓
            </div>
            <div style={{ fontFamily: FONT, fontSize: 58, fontWeight: 700, color: C.text, lineHeight: 1.25 }}>{b}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Cảnh 4: Giá ----------
const Price: React.FC = () => {
  const frame = useCurrentFrame();
  const strike = interpolate(frame, [15, 30], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const np = usePop(30);
  const badge = usePop(45);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: fadeOut(frame, 80) }}>
      <div style={{ fontFamily: FONT, fontSize: 70, color: "#cbd5e1", marginBottom: 20 }}>Giá gốc</div>
      <div style={{ position: "relative", fontFamily: FONT, fontSize: 110, color: "#94a3b8", fontWeight: 700 }}>
        {product.oldPrice}
        <div style={{ position: "absolute", left: 0, top: "52%", height: 10, width: `${strike}%`, background: "#ef4444", borderRadius: 5 }} />
      </div>
      <div style={{ fontFamily: FONT, fontSize: 70, color: C.text, marginTop: 80 }}>Chỉ còn</div>
      <div style={{ fontFamily: FONT, fontSize: 200, fontWeight: 900, color: C.accent, transform: `scale(${np})`, textShadow: "0 10px 40px rgba(249,115,22,0.5)" }}>
        {product.newPrice}
      </div>
      <div
        style={{
          marginTop: 40,
          padding: "20px 60px",
          borderRadius: 100,
          background: "#ef4444",
          color: "white",
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 90,
          transform: `scale(${badge}) rotate(${-6 + Math.sin(frame / 5) * 3}deg)`,
        }}
      >
        {product.discount}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Cảnh 5: Kêu gọi hành động ----------
const CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const p = usePop(0);
  const pulse = 1 + Math.sin(frame / 4) * 0.05;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ transform: `scale(${0.6 * p})`, marginBottom: -60 }}>
        <Bottle />
      </div>
      <div
        style={{
          marginTop: 40,
          padding: "44px 90px",
          borderRadius: 120,
          background: C.accent,
          color: "white",
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 90,
          transform: `scale(${p * pulse})`,
          boxShadow: "0 20px 60px rgba(249,115,22,0.6)",
        }}
      >
        {product.cta}
      </div>
      <div style={{ marginTop: 50, fontFamily: FONT, fontSize: 52, color: C.text, opacity: usePop(15), textAlign: "center", padding: "0 80px" }}>
        {product.contact}
      </div>
    </AbsoluteFill>
  );
};

export const ReelAd: React.FC = () => (
  <AbsoluteFill>
    <Background />
    <Sequence from={0} durationInFrames={90}><Hook /></Sequence>
    <Sequence from={90} durationInFrames={90}><Reveal /></Sequence>
    <Sequence from={180} durationInFrames={120}><Benefits /></Sequence>
    <Sequence from={300} durationInFrames={80}><Price /></Sequence>
    <Sequence from={380} durationInFrames={70}><CTA /></Sequence>
  </AbsoluteFill>
);
