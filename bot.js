/**
 * AFK Bot cho Minecraft - giữ server "sống" trên các host free (Aternos, v.v.)
 * bằng cách giả làm một người chơi thật đang hoạt động, tự /register và
 * /login khi server dùng plugin xác thực (AuthMe, LoginSecurity...).
 *
 * Cài đặt:
 *   npm install mineflayer
 *
 * LƯU Ý VỀ PHIÊN BẢN 26.2:
 *   Tính đến thời điểm viết script này, hỗ trợ chính thức cho Minecraft
 *   26.2 trong gói npm "mineflayer" vẫn đang được cập nhật (xem issue
 *   "Support for java 26.2?" trên GitHub PrismarineJS/mineflayer).
 *   Nếu bạn gặp lỗi "unsupported protocol version" hoặc bot bị kick
 *   ngay khi vào, hãy thử theo thứ tự:
 *     1) Cập nhật lên bản mineflayer mới nhất: npm install mineflayer@latest
 *     2) Nếu vẫn lỗi, cài bản phát triển mới nhất trực tiếp từ GitHub:
 *        npm install github:PrismarineJS/mineflayer
 *     3) Kiểm tra issue nói trên để xem tình trạng hỗ trợ 26.2 mới nhất.
 *   Fabric chỉ là loader để chạy mod phía server, giao thức mạng (protocol)
 *   vẫn là giao thức Minecraft 26.2 gốc trừ khi server cài mod tạo thêm
 *   plugin channel riêng - nên về cơ bản bot không cần biết server chạy
 *   Fabric hay Vanilla/Paper, chỉ cần đúng version giao thức là được.
 *
 * Chạy:
 *   node bot.js
 */

const mineflayer = require('mineflayer')

// ==== CẤU HÌNH - SỬA CÁC GIÁ TRỊ NÀY ====
const config = {
  host: 'YOUR_SERVER_IP',      // VD: 'myserver.aternos.me'
  port: 25565,                 // Cổng server, thường là 25565
  username: 'AFKBot',          // Tên bot (nếu server offline-mode)

  // Phiên bản server. Thử 'false' trước (tự nhận diện qua ping server).
  // Nếu báo lỗi "unsupported protocol version", thử ghi rõ: '26.2'
  version: false,

  // Nếu server yêu cầu tài khoản Microsoft thật:
  // auth: 'microsoft',
  // username: 'your-email@example.com',

  reconnectDelay: 10000,       // Thời gian chờ trước khi reconnect (ms)
  moveInterval: 15000,         // Chu kỳ di chuyển/nhảy để chống AFK kick (ms)
}

// ==== CẤU HÌNH ĐĂNG KÝ / ĐĂNG NHẬP (AuthMe, LoginSecurity, v.v.) ====
const auth = {
  enabled: true,               // Đặt false nếu server không yêu cầu /register
  password: 'MatKhauCuaBan123', // Mật khẩu đăng ký/đăng nhập cho bot
  registerDelay: 1500,         // Chờ bao lâu sau khi spawn rồi mới gửi lệnh (ms)
  registerCommand: (pw) => `/register ${pw} ${pw}`,
  loginCommand: (pw) => `/login ${pw}`,
}

function createBot () {
  const bot = mineflayer.createBot(config)
  let authHandled = false

  bot.once('spawn', () => {
    console.log(`[+] Bot đã vào server lúc ${new Date().toLocaleTimeString()}`)
    startAntiAFK(bot)

    if (auth.enabled) {
      // Gửi /register mặc định sau một khoảng trễ ngắn (chờ server load xong plugin auth)
      setTimeout(() => {
        if (!authHandled) {
          console.log('[*] Gửi lệnh /register...')
          bot.chat(auth.registerCommand(auth.password))
        }
      }, auth.registerDelay)
    }
  })

  if (auth.enabled) {
    // Lắng nghe thông báo từ server (AuthMe thường gửi qua message hệ thống,
    // không phải qua 'chat' player thường) để biết nên /register hay /login
    bot.on('message', (jsonMsg) => {
      const text = jsonMsg.toString().toLowerCase()

      if (text.includes('already registered') || text.includes('đã đăng ký') || text.includes('please login') || text.includes('vui lòng đăng nhập')) {
        authHandled = true
        console.log('[*] Tài khoản đã đăng ký -> gửi /login...')
        bot.chat(auth.loginCommand(auth.password))
      } else if (text.includes('successfully registered') || text.includes('đăng ký thành công') || text.includes('successfully logged in') || text.includes('đăng nhập thành công')) {
        authHandled = true
        console.log('[+] Xác thực thành công.')
      } else if (text.includes('please register') || text.includes('vui lòng đăng ký')) {
        // Server nhắc lại -> đảm bảo đã gửi /register
        if (!authHandled) {
          bot.chat(auth.registerCommand(auth.password))
        }
      }
    })
  }

  bot.on('kicked', (reason) => {
    console.log('[-] Bị kick:', reason)
  })

  bot.on('error', (err) => {
    console.log('[-] Lỗi:', err.message)
  })

  bot.on('end', () => {
    console.log(`[!] Mất kết nối. Thử kết nối lại sau ${config.reconnectDelay / 1000}s...`)
    setTimeout(createBot, config.reconnectDelay)
  })

  // Trả lời chat cơ bản (tùy chọn - có thể xóa nếu không cần)
  bot.on('chat', (username, message) => {
    if (username === bot.username) return
    if (message === '!ping') {
      bot.chat('pong')
    }
  })

  return bot
}

function startAntiAFK (bot) {
  setInterval(() => {
    try {
      // Nhìn quanh ngẫu nhiên
      const yaw = Math.random() * Math.PI * 2
      const pitch = (Math.random() - 0.5) * 0.5
      bot.look(yaw, pitch, true)

      // Nhảy nhẹ
      bot.setControlState('jump', true)
      setTimeout(() => bot.setControlState('jump', false), 500)

      // Đi lại một chút theo hướng ngẫu nhiên rồi dừng
      const dir = Math.random() < 0.5 ? 'forward' : 'back'
      bot.setControlState(dir, true)
      setTimeout(() => bot.setControlState(dir, false), 1000)
    } catch (e) {
      // im lặng bỏ qua lỗi nhỏ khi bot chưa spawn kịp
    }
  }, config.moveInterval)
}

createBot()
