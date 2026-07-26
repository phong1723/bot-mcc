# AFK Bot cho Minecraft (mineflayer)

Bot này giả làm một người chơi để giữ server không bị host miễn phí
(Aternos, minehut, v.v.) tự tắt vì "không có ai online". Bot cũng tự
gửi lệnh `/register` và `/login` nếu server dùng plugin xác thực kiểu
AuthMe/LoginSecurity.

## Cài đặt

1. Cài Node.js (>= 18, khuyến nghị 20 trở lên): https://nodejs.org
2. Trong thư mục này, chạy:
   ```
   npm install mineflayer
   ```
3. Mở file `bot.js`, sửa phần `config`:
   - `host`: địa chỉ IP/domain server (VD: `myserver.aternos.me`)
   - `port`: cổng server (mặc định 25565)
   - `username`: tên bot sẽ hiện trong server
   - Nếu server bật online-mode (yêu cầu tài khoản Microsoft thật),
     bỏ comment 2 dòng `auth: 'microsoft'` và điền email tài khoản.

4. Sửa phần `auth` (đăng ký/đăng nhập):
   - `enabled: true` nếu server có plugin kiểu AuthMe yêu cầu `/register`
   - `password`: mật khẩu bot sẽ dùng để đăng ký/đăng nhập mỗi lần vào

5. Chạy bot:
   ```
   node bot.js
   ```

## Về phiên bản Minecraft 26.2 (Fabric)

Minecraft đã đổi sang cách đánh số phiên bản theo năm từ 2026
(26.1 "Tiny Takeover" → 26.1.x → 26.2 "Chaos Cubed", phát hành
16/6/2026). Vài lưu ý khi kết nối bot vào server 26.2:

- **Fabric chỉ là loader mod phía server** — giao thức mạng bot dùng để
  kết nối vẫn là giao thức Minecraft 26.2 gốc (trừ khi server cài mod
  tạo thêm kênh giao tiếp riêng mà bot không dùng tới). Vì vậy bot
  không cần "biết" server chạy Fabric hay Paper/Vanilla, chỉ cần đúng
  phiên bản giao thức.
- Gói `mineflayer` trên npm cập nhật hỗ trợ phiên bản mới có độ trễ so
  với ngày Mojang phát hành. Tại thời điểm viết script này, hỗ trợ đầy
  đủ cho 26.2 vẫn đang được cộng đồng PrismarineJS hoàn thiện (theo
  dõi issue "Support for java 26.2?" tại
  github.com/PrismarineJS/mineflayer/issues).
- Nếu chạy `node bot.js` mà thấy lỗi dạng
  `Error: unsupported protocol version: 26.2`, hãy thử lần lượt:
  1. `npm install mineflayer@latest` để chắc chắn dùng bản mới nhất
  2. Nếu vẫn lỗi, cài bản phát triển mới nhất trực tiếp từ GitHub:
     ```
     npm install github:PrismarineJS/mineflayer
     ```
     (bản này có thể chưa ổn định 100%)
  3. Kiểm tra lại issue nói trên xem cộng đồng đã merge hỗ trợ 26.2
     chính thức chưa, và cập nhật lại `npm install mineflayer@latest`
     khi có bản mới.

## Lưu ý quan trọng

- **Aternos và nhiều host free CẤM dùng bot để giữ server online 24/7**
  trong điều khoản dịch vụ — họ coi đây là "gian lận thời gian chờ".
  Nếu bị phát hiện, server có thể bị khóa hoặc xóa. Hãy đọc kỹ ToS
  của host bạn đang dùng trước khi chạy bot này liên tục.
- Nếu server bạn dùng online-mode=true (xác thực Microsoft), bot cần
  một tài khoản Minecraft thật (không dùng chung với tài khoản bạn
  đang chơi cùng lúc).
- Cơ chế /register: bot gửi `/register <mật khẩu> <mật khẩu>` ngay sau
  khi spawn. Nếu server báo "đã đăng ký" (already registered), bot tự
  chuyển sang gửi `/login <mật khẩu>`. Nếu plugin auth của server dùng
  cú pháp lệnh khác (VD: `/reg`, `/l`), sửa lại `registerCommand` và
  `loginCommand` trong `bot.js` cho khớp.
- Bot này chỉ di chuyển/nhảy/nhìn quanh để chống bị kick AFK, không
  tương tác gì khác. Bạn có thể mở rộng thêm hành vi trong hàm
  `startAntiAFK`.
- Để chạy bot 24/7 mà không cần giữ máy tính bật, bạn có thể deploy
  script này lên một VPS nhỏ hoặc dịch vụ như Railway/Render (dùng
  gói free có giới hạn).
