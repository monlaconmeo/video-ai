# Hướng dẫn làm video quảng cáo Reel 20 giây bằng AI + Remotion

Ví dụ thực tế: video **"Emotional Support Predator"**, búp bê móc len 10 inch, file `out/predator-reel.mp4`.
Thông số: dọc 9:16 (1080×1920), 30 fps, dài 20 giây, đăng Reels / TikTok / Shorts.

---

## Tổng quan quy trình (5 bước)

1. **Chuẩn bị ảnh sản phẩm** (chụp thật hoặc tạo bằng AI).
2. **Viết kịch bản**: chia 20 giây thành 4–5 cảnh, mỗi cảnh có một cảm xúc rõ ràng.
3. **Tạo clip AI** từ ảnh bằng công cụ image-to-video (Kling, Veo, Runway, Seedance…).
4. **Chuẩn bị âm thanh**: nhạc nền và giọng đọc.
5. **Ghép và render bằng Remotion**: chỉ cần sửa file cấu hình, rồi chạy một lệnh để ra file MP4.

---

## Bước 1: Chuẩn bị ảnh sản phẩm

- Chụp 5–8 ảnh sản phẩm ở nhiều góc, nền gọn, ánh sáng đẹp. Có thể tạo thêm ảnh bối cảnh bằng AI ảnh (Nano Banana, GPT Image…).
- Lưu vào thư mục riêng của video, ví dụ `predator/`.
- Ảnh nên dọc 9:16 hoặc vuông, để làm clip dọc không bị cắt mất sản phẩm.

## Bước 2: Viết kịch bản (storyboard)

Kịch bản đi theo câu chuyện cảm xúc, **không** làm kiểu bán hàng khô khan. Mẫu đã dùng:

| Giây | Cảnh | Nội dung | Hiệu ứng |
|---|---|---|---|
| 0–6 | Clip 1 | Mở đầu, chữ: *"Some brothers you never stop missing."* | Hình thường |
| 5–10 | Clip 2 | Hồi ức | Mờ dần vào, tông sepia, hạt phim |
| 10–14 | Clip 3 | Hồi ức, giọng đọc: *"They told me… you can feel scared, and still be brave."* | Tông sepia, hạt phim |
| 13–17 | Clip 4 | Quay về hiện tại | Mờ dần vào |
| 17–20 | Clip 5 | Cận sản phẩm, thẻ kết: tên, mô tả, website | Clip vuông, nền mờ |

Mẹo:
- **3 giây đầu** phải có câu hook để người xem dừng lướt.
- Mỗi cảnh chỉ dài 3–6 giây.
- Cảnh cuối luôn là **sản phẩm + tên + link mua**.

## Bước 3: Tạo clip AI (image-to-video)

- Đưa từng ảnh vào công cụ image-to-video, viết prompt mô tả chuyển động và góc máy. Ví dụ: *"slow push-in, soft warm light, the crochet doll sits on a windowsill, gentle wind"*.
- Mỗi clip dài khoảng 5 giây, tỉ lệ 9:16. Riêng clip sản phẩm cuối có thể làm vuông 1:1.
- Đổi tên clip thành `1.mp4`, `2.mp4`, … `5.mp4` theo thứ tự cảnh, rồi bỏ vào `predator/clips/`.
- Clip ngắn hơn thời lượng cảnh cũng không sao: chương trình tự làm chậm lại (tối đa còn 0.5x) cho đủ.

## Bước 4: Âm thanh

- **Nhạc nền**: một bản nhạc buồn, cảm xúc, lưu thành `predator/music.mp3`. Nên dùng nhạc có bản quyền hoặc nhạc miễn phí bản quyền.
- **Giọng đọc** (không bắt buộc): tạo bằng AI text-to-speech (ElevenLabs…), lưu thành `predator/voice.mp3`.
- Chương trình tự giảm nhạc ở đầu và cuối, tăng nhạc ở đoạn cao trào, và tự bỏ qua nếu thiếu file nhạc hoặc giọng đọc.

## Bước 5: Ghép video bằng Remotion

### 5.1 Cài đặt (chỉ làm lần đầu)

1. Cài **Node.js** (bản LTS) từ nodejs.org.
2. Mở terminal trong thư mục dự án `video-ai` và chạy:
   ```
   npm install
   ```

### 5.2 Sửa nội dung video

Toàn bộ nội dung nằm trong **một file**: `src/predator/config.ts`.

- `SCENES`: danh sách clip. Mỗi clip có các thông số:
  - `file`: tên file clip
  - `start`: giây bắt đầu
  - `dur`: dài bao lâu
  - `fadeIn`: số giây mờ dần vào
  - `flashback`: `true` để bật tông hồi ức (sepia + hạt phim)
  - `square`: `true` để giữ nguyên clip vuông, phía sau có nền mờ
- `TEXT`: chữ mở đầu, câu trích dẫn và thẻ kết (tên sản phẩm, mô tả, website), kèm giây hiện và giây tắt của từng dòng.
- `AUDIO`: tên file nhạc và giọng đọc, giây bắt đầu giọng đọc, âm lượng nhạc (`musicVolume`), âm lượng tiếng gốc của clip (`clipVolume`, đặt 0 để tắt).

Muốn làm video cho sản phẩm khác: thay clip, nhạc và giọng đọc trong thư mục `predator/`, rồi sửa chữ và thời gian trong `config.ts`. Không cần sửa code.

### 5.3 Xem trước

```
npm run studio
```
Trình duyệt sẽ mở Remotion Studio. Chọn **PredatorReel** để xem từng khung hình và chỉnh thời gian cho khớp.

### 5.4 Xuất video

```
npm run render:predator
```
Kết quả nằm ở `out/predator-reel.mp4`, sẵn sàng đăng.

---

## Hiệu ứng có sẵn trong mẫu

- Zoom rất chậm (1.0 → 1.06) để cảnh nào cũng có chuyển động.
- Tông hồi ức: sepia, hạt phim, viền tối, thỉnh thoảng nháy tối nhẹ như phim cũ.
- Chữ mờ dần vào và trượt nhẹ lên, chữ có bóng đổ để dễ đọc trên mọi nền.
- Thẻ kết: tên sản phẩm, mô tả, rồi nút website lần lượt hiện ra.
- Clip vuông: nền là chính clip đó làm mờ, không có viền đen.
- Âm thanh: tiếng clip vào/ra mượt, nhạc lên ở cao trào, khung cuối tối dần.

## Checklist trước khi đăng

- [ ] Câu hook xuất hiện trong 3 giây đầu
- [ ] Chữ không bị che bởi giao diện TikTok/Reels (tránh mép dưới cùng và cạnh phải)
- [ ] Tên sản phẩm và link đúng chính tả
- [ ] Nhạc không quá to, vẫn nghe rõ giọng đọc
- [ ] Đã xem lại toàn bộ video trên điện thoại

---

## Mẫu thứ hai: video bán hàng NOVA (không cần clip AI)

Dự án còn một mẫu **ReelAd** dài 15 giây, cho bình giữ nhiệt NOVA. Mẫu này làm hoàn toàn bằng chữ và đồ họa: hook, tên sản phẩm, 3 lợi ích, giá cũ/giá mới, % giảm và nút đặt hàng.
- Sửa nội dung trong `src/config.ts` (tên, lợi ích, giá, số điện thoại, màu sắc).
- Xuất video bằng lệnh `npm run render`, kết quả là `out/reel.mp4`.
