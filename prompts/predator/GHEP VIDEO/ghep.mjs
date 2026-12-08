// Ghép ngẫu nhiên 1 hook (5s) + 1 thân (10s) + 1 kết (5s) = video 20s.
// Chạy bằng cách bấm đúp "BAM VAO DAY DE GHEP.bat".
import { spawnSync } from "node:child_process";
import { createInterface } from "node:readline/promises";
import fs from "node:fs";
import path from "node:path";

// ===== Chỉnh ở đây nếu cần =====
const HOOK = 5; // lấy 5 giây CUỐI của clip hook (giữ khung nối)
const BODY = 11.5; // thân 1 clip 10 giây: tự kéo chậm nhẹ để bù phần hòa hình
const SHOTS = [4, 5.25, 3.5]; // thân 3 clip: đoạn 1, 2, 3 (lấy từ đầu mỗi clip, đã cộng phần hòa hình)
const FADE = 0.75; // số giây hòa hình giữa hook, thân, kết
const FADE_MEMORY = 0.5; // số giây hòa hình giữa 2 cảnh hồi ức
// Tổng: 5 + 4 + 5,25 + 3,5 + 5 - (0,75 x 3 + 0,5) = 20 giây. Đổi số nào thì tính lại tổng này.
const ENDING = 5; // lấy 5 giây đầu của clip kết
const CLIP_VOLUME = 0.6; // âm thanh gốc của clip (0 = tắt)
const CLIP_MAX_DB = -28; // clip ồn hơn mức này (trực thăng, mưa) thì tự vặn nhỏ để không át nhạc
const MUSIC_LUFS = -18; // độ to của nhạc: -14 là to, -24 là nhỏ
const W = 1080, H = 1920, FPS = 24;
// ================================

const base = process.argv[3] ?? import.meta.dirname;
const dir = (n) => path.join(base, n);
const OUT = process.argv[3] ? dir("thanh pham") : path.join(base, "..", "final video");
const HISTORY = dir("da-ghep.json");
for (const n of ["hook", "than", "ket", "nhac"]) fs.mkdirSync(dir(n), { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

const byName = (a, b) => a.localeCompare(b, "en", { numeric: true });
const list = (d, re) =>
  fs.readdirSync(d, { withFileTypes: true }).filter((e) => e.isFile() && re.test(e.name)).map((e) => e.name).sort(byName);
const VIDEO = /\.(mp4|mov|webm)$/i;

const seg = (file, dur, fromEnd = false) => ({ file, dur, fromEnd });
const hooks = list(dir("hook"), VIDEO).map((f) => ({ key: f, segs: [seg(path.join(dir("hook"), f), HOOK, true)] }));
const ends = list(dir("ket"), VIDEO).map((f) => ({ key: f, segs: [seg(path.join(dir("ket"), f), ENDING)] }));
const bodies = list(dir("than"), VIDEO).map((f) => ({ key: f, segs: [seg(path.join(dir("than"), f), BODY)] }));
for (const e of fs.readdirSync(dir("than"), { withFileTypes: true })) {
  if (!e.isDirectory()) continue;
  const d = path.join(dir("than"), e.name);
  const clips = list(d, VIDEO);
  if (clips.length !== 3) {
    console.log(`Bỏ qua than/${e.name}: cần đúng 3 clip, đang có ${clips.length}.`);
    continue;
  }
  bodies.push({ key: e.name + "/", segs: clips.map((c, i) => seg(path.join(d, c), SHOTS[i])) });
}
const music = list(dir("nhac"), /\.(mp3|m4a|wav)$/i);

console.log(`\nĐang có: ${hooks.length} hook, ${bodies.length} thân, ${ends.length} kết, ${music.length} bài nhạc.`);
if (!hooks.length || !bodies.length || !ends.length) {
  console.log("Còn thiếu clip. Bỏ ít nhất 1 clip vào mỗi thư mục hook, than, ket rồi chạy lại.");
  process.exit(1);
}

const done = new Set(fs.existsSync(HISTORY) ? JSON.parse(fs.readFileSync(HISTORY, "utf8")) : []);
const keyOf = (h, b, e) => [h.key, b.key, e.key].join(" | ");
let left = [];
for (const h of hooks) for (const b of bodies) for (const e of ends) if (!done.has(keyOf(h, b, e))) left.push([h, b, e]);
console.log(`Còn ${left.length} kiểu ghép chưa làm.`);
const again = process.argv[2] === "lai"; // xuất lại các video đã ghép
if (again) {
  const all = new Map();
  for (const h of hooks) for (const b of bodies) for (const e of ends) all.set(keyOf(h, b, e), [h, b, e]);
  left = [...done].map((k) => all.get(k));
  if (left.includes(undefined)) {
    console.log("Có clip cũ đã bị đổi tên hoặc xóa, không xuất lại được.");
    process.exit(1);
  }
}
if (!left.length) process.exit(0);

let answer = process.argv[2];
if (!answer) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  answer = await rl.question("Muốn ghép mấy video? (Enter = 10): ");
  rl.close();
}
const want = again ? left.length : Math.min(left.length, Math.max(1, parseInt(answer, 10) || 10));

function probe(file) {
  const r = spawnSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type:format=duration", "-of", "json", file], { encoding: "utf8" });
  if (r.status !== 0) throw new Error("không đọc được " + path.basename(file));
  const j = JSON.parse(r.stdout);
  return { dur: Number(j.format.duration), audio: j.streams.some((s) => s.codec_type === "audio") };
}

function quiet(file, start, dur) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostdin", "-ss", String(start), "-t", String(dur), "-i", file, "-vn", "-af", "volumedetect", "-f", "null", "-"], { encoding: "utf8" });
  const m = /mean_volume: (-?[0-9.]+)/.exec(r.stderr);
  return m ? Math.min(0, CLIP_MAX_DB - Number(m[1])) : 0;
}

function render(segs, out) {
  const fades = segs.slice(1).map((_, i) => (segs.length === 5 && i === 1 ? FADE_MEMORY : FADE));
  const total = segs.reduce((t, s) => t + s.dur, 0) - fades.reduce((t, x) => t + x, 0);
  const args = ["-v", "error", "-nostdin", "-y"];
  const f = [];
  segs.forEach((s, i) => {
    const p = probe(s.file);
    const start = s.fromEnd ? Math.max(0, p.dur - s.dur) : 0;
    // Clip hơi ngắn thì kéo chậm tối đa 20%, vẫn thiếu thì giữ yên hình cuối
    const slow = Math.min(1.2, Math.max(1, s.dur / (p.dur - start)));
    args.push("-i", s.file);
    f.push(`[${i}:v]trim=start=${start},setpts=(PTS-STARTPTS)*${slow},scale=${W}:${H}:force_original_aspect_ratio=increase:flags=lanczos,crop=${W}:${H},setsar=1,fps=${FPS},tpad=stop_mode=clone:stop_duration=${s.dur},trim=duration=${s.dur},setpts=PTS-STARTPTS,format=yuv420p,settb=AVTB[v${i}]`);
    const src = p.audio ? `[${i}:a]atrim=start=${start},asetpts=PTS-STARTPTS,atempo=${1 / slow},volume=${quiet(s.file, start, s.dur)}dB,` : "anullsrc=r=48000:cl=stereo,";
    f.push(`${src}aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,apad,atrim=duration=${s.dur},asetpts=PTS-STARTPTS[a${i}]`);
  });
  // Hòa hình và tiếng: chậm ở đầu và cuối, nhanh ở giữa, nên mắt ít nhận ra chỗ nối
  let v = "v0", c = "a0", t = segs[0].dur;
  fades.forEach((d, i) => {
    const n = i + 1;
    f.push(`[${v}][v${n}]xfade=transition=custom:duration=${d}:offset=${t - d}:expr='st(0,P*P*(3-2*P));A*ld(0)+B*(1-ld(0))'[xv${n}]`);
    f.push(`[${c}][a${n}]acrossfade=d=${d}:c1=qsin:c2=qsin[xa${n}]`);
    v = "xv" + n;
    c = "xa" + n;
    t += segs[n].dur - d;
  });
  f.push(`[${v}]null[v]`, `[${c}]anull[c]`);
  f.push(`[c]volume=${CLIP_VOLUME}[cv]`);
  if (music.length) {
    args.push("-stream_loop", "-1", "-i", path.join(dir("nhac"), music[Math.floor(Math.random() * music.length)]));
    f.push(`[${segs.length}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,atrim=duration=${total},asetpts=PTS-STARTPTS,loudnorm=I=${MUSIC_LUFS}:TP=-2:LRA=11,aresample=48000[m]`);
    f.push(`[cv][m]amix=inputs=2:duration=first:normalize=0[mix]`);
  } else f.push("[cv]anull[mix]");
  f.push(`[mix]afade=t=in:d=0.3,afade=t=out:st=${total - 1.5}:d=1.5,alimiter=limit=0.95[a]`);
  args.push("-filter_complex", f.join(";"), "-map", "[v]", "-map", "[a]", "-t", String(total),
    "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out);
  const r = spawnSync("ffmpeg", args, { encoding: "utf8" });
  if (r.status !== 0) {
    fs.rmSync(out, { force: true });
    throw new Error((r.stderr || String(r.error)).trim().split("\n").slice(-2).join(" "));
  }
}

// Tên ngắn: bỏ đuôi số dài mà Meta AI tự thêm
const short = (k) => k.replace(/\/$/, "").replace(VIDEO, "").replace(/_\d{10,}_.*$/, "").slice(0, 30).trim();
const used = new Map();
const cost = (c) => c.reduce((t, x, i) => t + (used.get(i + x.key) ?? 0), 0);
let num = again ? 0 : Math.max(0, ...list(OUT, VIDEO).map((f) => parseInt(f, 10) || 0));
let ok = 0;
for (let i = 0; i < want && left.length; i++) {
  // Ưu tiên clip ít được dùng nhất để các video khác nhau
  let min = Infinity, pool = [];
  for (const c of left) {
    const v = cost(c);
    if (v < min) { min = v; pool = [c]; } else if (v === min) pool.push(c);
  }
  const pick = again ? left[0] : pool[Math.floor(Math.random() * pool.length)];
  left = left.filter((c) => c !== pick);
  pick.forEach((x, j) => used.set(j + x.key, (used.get(j + x.key) ?? 0) + 1));
  const name = `${String(num + 1).padStart(3, "0")} ${pick.map((x) => short(x.key)).join(" + ")}.mp4`;
  process.stdout.write(`[${i + 1}/${want}] ${name} ... `);
  try {
    render(pick.flatMap((x) => x.segs), path.join(OUT, name));
    num++;
    ok++;
    done.add(keyOf(...pick));
    fs.writeFileSync(HISTORY, JSON.stringify([...done], null, 1));
    console.log("xong");
  } catch (e) {
    console.log("LỖI: " + e.message);
  }
}
console.log(`\nGhép được ${ok}/${want} video. Nằm trong: ${OUT}`);
if (ok < want) process.exitCode = 1;
