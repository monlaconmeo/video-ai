// ======= KHO GHÉP VIDEO PREDATOR (đơn vị: giây) =======
// Mỗi video = 1 HOOK + 1 THÂN + 1 KẾT. Thêm phiên bản mới vào từng kho bên dưới,
// chương trình sẽ tự ghép MỌI tổ hợp thành các video khác nhau.
// Tên khối (key) chỉ dùng chữ không dấu, số và gạch ngang, ví dụ: "phong-trong".

export const FPS = 30;

export type Clip = {
  file: string; // đường dẫn trong thư mục predator/, ví dụ "clips/1.mp4"
  dur: number; // clip chiếm bao nhiêu giây
  fadeIn?: number; // số giây mờ dần vào (cũng là số giây chồng lên clip trước)
  flashback?: boolean; // true = tông hồi ức sepia + hạt phim
  square?: boolean; // true = clip 1:1, giữ nguyên, phía sau nền mờ
};

export type Caption = {
  text: string;
  start: number; // giây, tính từ đầu KHỐI (không phải đầu video)
  end: number;
  style: "opening" | "quote" | "ending";
};

export type Part = {
  clips: Clip[];
  captions?: Caption[];
  voice?: { file: string; start: number }; // giọng đọc, start tính từ đầu KHỐI
};

// ---------- HOOK: mở đầu, đánh vào cảm xúc ----------
export const HOOKS: Record<string, Part> = {
  "phong-trong": {
    clips: [{ file: "clips/1.mp4", dur: 6 }],
    captions: [{ text: "Some brothers\nyou never stop missing.", start: 0.6, end: 4.6, style: "opening" }],
  },
};

// ---------- THÂN: triển khai câu chuyện ----------
export const BODIES: Record<string, Part> = {
  "anh-trai": {
    clips: [
      { file: "clips/2.mp4", dur: 5, fadeIn: 1, flashback: true },
      { file: "clips/3.mp4", dur: 4, flashback: true },
      { file: "clips/4.mp4", dur: 4, fadeIn: 1 },
    ],
    captions: [{ text: "“They told me… you can feel scared,\nand still be brave.”", start: 5.3, end: 8.8, style: "quote" }],
    voice: { file: "voice.mp3", start: 5.3 },
  },
};

// ---------- KẾT: hạ màn nhẹ nhàng, lắng đọng ----------
export const ENDINGS: Record<string, Part> = {
  "bup-be": {
    clips: [{ file: "clips/5.mp4", dur: 3 }],
    captions: [{ text: "Some heroes never leave.\nThey just stay a little closer.", start: 0.4, end: 4, style: "ending" }],
  },
  // Các đoạn kết dưới đây đã có prompt. Làm xong clip thì đặt vào predator/endings/
  // rồi bỏ // ở đầu các dòng của đoạn đó.
  // "tat-den": {
  //   clips: [{ file: "endings/tat-den.mp4", dur: 3 }],
  //   captions: [{ text: "Goodnight, brothers.", start: 0.4, end: 4, style: "ending" }],
  // },
  // "the-bai": {
  //   clips: [{ file: "endings/the-bai.mp4", dur: 3 }],
  //   captions: [{ text: "Some heroes never leave.\nThey just stay a little closer.", start: 0.4, end: 4, style: "ending" }],
  // },
  // "ngu-quen": {
  //   clips: [{ file: "endings/ngu-quen.mp4", dur: 3 }],
  //   captions: [{ text: "Some nights,\nhe still keeps watch.", start: 0.4, end: 4, style: "ending" }],
  // },
  // "chao": {
  //   clips: [{ file: "endings/chao.mp4", dur: 3 }],
  //   captions: [{ text: "For the ones\nwho didn't come home.", start: 0.4, end: 4, style: "ending" }],
  // },
};

export const AUDIO = {
  music: "music.mp3",
  musicVolume: 0.5,
  clipVolume: 0.8, // âm thanh gốc của clip AI (0 = tắt)
};

// ======= Phần dưới tự tính, không cần sửa =======

export type Placed = Clip & { start: number };
export type PlacedPart = { kind: "hook" | "body" | "ending"; key: string; start: number; end: number; part: Part; clips: Placed[] };
export type Video = { id: string; parts: PlacedPart[]; clips: Placed[]; total: number };

// Clip sau bắt đầu chồng lên clip trước đúng bằng fadeIn của nó
const build = (hook: string, body: string, ending: string): Video => {
  let t = 0;
  const parts: PlacedPart[] = [];
  const all: Placed[] = [];
  ([["hook", hook, HOOKS[hook]], ["body", body, BODIES[body]], ["ending", ending, ENDINGS[ending]]] as const).forEach(
    ([kind, key, part]) => {
      const clips = part.clips.map((c) => {
        const start = Math.max(0, t - (c.fadeIn ?? 0));
        t = start + c.dur;
        return { ...c, start };
      });
      parts.push({ kind, key, start: clips[0].start, end: t, part, clips });
      all.push(...clips);
    }
  );
  return { id: `${hook}--${body}--${ending}`, parts, clips: all, total: t };
};

export const VIDEOS: Video[] = [];
for (const h of Object.keys(HOOKS))
  for (const b of Object.keys(BODIES))
    for (const e of Object.keys(ENDINGS)) VIDEOS.push(build(h, b, e));
