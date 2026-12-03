// ======= CẤU HÌNH VIDEO PREDATOR (đơn vị: giây) =======
export const FPS = 30;
export const TOTAL = 20;

// Mỗi clip: file, bắt đầu ở giây nào, dài bao lâu, mờ dần vào bao lâu, có phải hồi ức không
export const SCENES = [
  { file: "clips/1.mp4",  start: 0,  dur: 6, fadeIn: 0, flashback: false },
  { file: "clips/2.mp4", start: 5,  dur: 5, fadeIn: 1, flashback: true },
  { file: "clips/3.mp4", start: 10, dur: 4, fadeIn: 0, flashback: true },
  { file: "clips/4.mp4", start: 13, dur: 4, fadeIn: 1, flashback: false },
  { file: "clips/5.mp4", start: 17, dur: 3, fadeIn: 0, flashback: false, square: true }, // clip vuông, giữ nguyên
];

export const TEXT = {
  opening: { text: "Some brothers\nyou never stop missing.", start: 0.6, end: 4.6 },
  quote: { text: "“They told me… you can feel scared,\nand still be brave.”", start: 10.3, end: 13.8 },
  endCard: {
    start: 17.3,
    title: "Emotional Support Predator",
    subtitle: "Handmade Crochet Doll · 10 inch",
    url: "minimecrochet.com",
  },
};

export const AUDIO = {
  music: "music.mp3",
  voice: "voice.mp3",
  voiceStart: 10.3,
  musicVolume: 0.5,
  clipVolume: 0.8, // âm thanh gốc của clip AI (0 = tắt)
};
