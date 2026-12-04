// Xuất tất cả tổ hợp HOOK--THÂN--KẾT của video Predator ra thư mục out/predator/
// Chạy: npm run render:predator
// Chỉ xuất một số video: npm run render:predator -- cua-so   (lọc theo chữ có trong tên)
import { execSync } from "node:child_process";

const filter = process.argv[2] ?? "";
const list = execSync("npx remotion compositions src/index.ts -q", { encoding: "utf8" })
  .split(/\s+/)
  .filter((id) => id.includes("--") && id.includes(filter));

if (list.length === 0) {
  console.log("Không có video nào khớp.");
  process.exit(1);
}
console.log(`Sẽ xuất ${list.length} video:\n  ${list.join("\n  ")}\n`);
for (const id of list) {
  console.log(`=== ${id}`);
  const cmd = `npx remotion render src/index.ts ${id} out/predator/${id}.mp4`;
  try {
    execSync(cmd, { stdio: "inherit" });
  } catch {
    console.log(`Lỗi khi xuất ${id}, thử lại lần nữa...`);
    execSync(cmd, { stdio: "inherit" });
  }
}
console.log(`\nXong. Video nằm trong out/predator/`);
