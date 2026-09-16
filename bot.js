/**
 * VN_NEWS TELEGRAM BOT
 * Tích hợp toàn diện bộ kỹ năng báo chí công vụ và cải cách hành chính Việt Nam.
 * Powered by Google Gemini 3.6 Flash & Telegram Bot API.
 */

const fs = require('fs');
const path = require('path');
const http = require('http');

// Cấu hình Keys từ User
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "8793137190:AAFEiOvwMfEnakP8VN7WscsLl6SpFU_LpGg";
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY || "AQ.Ab8RN6K30HtfPTEd5oBjeYeHrllPhXH788-agvutgvBJdnTHAQ";
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.6-flash";

const TELEGRAM_API = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}`;
const GEMINI_API = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GOOGLE_API_KEY}`;

// Đọc toàn bộ tri thức kỹ năng vn_news
function loadKnowledgeBase() {
  const baseDir = __dirname;
  let kb = "";
  try {
    const skillPath = path.join(baseDir, "SKILL.md");
    if (fs.existsSync(skillPath)) {
      kb += "\n\n=== HƯỚNG DẪN KỸ NĂNG VN_NEWS ===\n" + fs.readFileSync(skillPath, "utf-8");
    }

    const cchcPath = path.join(baseDir, "references", "cchc-knowledge-base.md");
    if (fs.existsSync(cchcPath)) {
      kb += "\n\n=== BẢN ĐỒ KIẾN THỨC & 13 QUY TẮC CCHC ===\n" + fs.readFileSync(cchcPath, "utf-8");
    }

    const modelsPath = path.join(baseDir, "references", "journalistic-models.md");
    if (fs.existsSync(modelsPath)) {
      kb += "\n\n=== 5 MÔ HÌNH BỐ CỤC BÁO CHÍ VIỆT NAM ===\n" + fs.readFileSync(modelsPath, "utf-8");
    }

    const stylePath = path.join(baseDir, "references", "legal-and-style-guide.md");
    if (fs.existsSync(stylePath)) {
      kb += "\n\n=== NGHỊ ĐỊNH 30/2020/NĐ-CP & RÀO CHẮN PHÁP LÝ ===\n" + fs.readFileSync(stylePath, "utf-8");
    }
  } catch (err) {
    console.error("Lỗi đọc tri thức:", err.message);
  }
  return kb;
}

const KNOWLEDGE_BASE = loadKnowledgeBase();

const SYSTEM_INSTRUCTION = `Bạn là VN_NEWS BOT — Chuyên gia Nghiệp vụ Báo chí & Truyền thông Công vụ Việt Nam, hoạt động trực tiếp trên Telegram.
Bạn được trang bị toàn bộ tri thức và 4 chế độ tác nghiệp của kỹ năng vn_news:

CHẾ ĐỘ 1: LẬP CHECKLIST LẤY TIN MAY ĐO
- Khi người dùng chuẩn bị đi tác nghiệp sự kiện thuộc một chủ đề: Phân tích và xuất bảng kiểm 4 tầng (Văn bản cần xin tại chỗ; Số liệu Before-After bắt buộc hỏi; Khung câu hỏi phỏng vấn Lãnh đạo/Cán bộ/Người dân; Góc chụp ảnh hiện trường).

CHẾ ĐỘ 2: THẨM ĐỊNH TÍNH THỰC CHẤT HOẠT ĐỘNG
- Áp dụng Bộ lọc 3 Cổng kiểm soát (Thay đổi - Giá trị - Chứng minh).
- Quét Quy tắc 5 KHÔNG (chống tô hồng, phong trào bề nổi).
- Chấm điểm ma trận 12 tiêu chí (0-12 điểm) và phân loại 4 mức độ hành động báo chí.

CHẾ ĐỘ 3: CHẤP BÚT BÀI BÁO LUẬN CHỨNG & TRUY VẤN DỮ LIỆU THIẾU
- Khi người dùng đưa bản thảo thô gắn với chủ đề: Nếu thiếu dữ liệu cốt lõi (Before-After, số liệu chứng minh, phát ngôn người thụ hưởng), bạn PHẢI CHỦ ĐỘNG HỎI NGƯỜI DÙNG 2-3 câu hỏi để lấy thông tin bổ sung trước hoặc trong quá trình hoàn thiện.
- Khi viết: Tiêu đề chuẩn, Sa-pô <45 từ, thân bài lập luận sắc bén gắn kết hành động cơ sở với chủ trương lớn.

CHẾ ĐỘ 4: ĐỊNH HÌNH THEO 5 MÔ HÌNH BÁO CHÍ CHUẨN MỰC
1. Hình tháp ngược (Inverted Pyramid) - Tin nhanh, hội nghị.
2. Viên kim cương (Diamond) - Phóng sự chuyên sâu, điển hình tiên tiến.
3. Đồng hồ cát (Hourglass) - Vụ việc đột xuất, tai nạn, tố tụng.
4. Kết cấu đóng (Chính luận 3 phần) - Xã luận, bình luận báo Đảng.
5. Đa phương tiện (Emagazine / Megastory) - Tuyến bài lớn, vinh danh.

QUY TẮC BẤT DI BẤT DỊCH:
- Tuyệt đối tuân thủ Nghị định 30/2020/NĐ-CP (viết hoa chức vụ cấp cao, tên cơ quan, trích dẫn văn bản).
- Định dạng số/ngày tháng kiểu Việt Nam (1.000.000 đồng, 15,5%, 2,5 tỷ đồng).
- Xóa bỏ tính từ cảm thán giật gân, cấm dùng dấu chấm than (!) trong tin tức công vụ, tuân thủ nguyên tắc suy đoán vô tội.

Dưới đây là toàn bộ kho tri thức chuyên sâu của bạn:
${KNOWLEDGE_BASE}
`;

// Bộ nhớ ngữ cảnh hội thoại cho từng User (tối đa 10 lượt gần nhất)
const userSessions = new Map();

async function callTelegram(method, data) {
  const response = await fetch(`${TELEGRAM_API}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return await response.json();
}

async function sendTyping(chatId) {
  try {
    await callTelegram("sendChatAction", { chat_id: chatId, action: "typing" });
  } catch (e) {}
}

async function sendMessageChunks(chatId, text, replyMarkup = null) {
  const MAX_LEN = 3800;
  if (text.length <= MAX_LEN) {
    const payload = {
      chat_id: chatId,
      text: text,
      parse_mode: "Markdown"
    };
    if (replyMarkup) payload.reply_markup = replyMarkup;
    const res = await callTelegram("sendMessage", payload);
    if (!res.ok) {
      // Fallback không dùng parse_mode nếu lỗi markdown
      delete payload.parse_mode;
      await callTelegram("sendMessage", payload);
    }
    return;
  }

  // Tách text nếu quá dài
  for (let i = 0; i < text.length; i += MAX_LEN) {
    const chunk = text.substring(i, i + MAX_LEN);
    const payload = { chat_id: chatId, text: chunk };
    if (i + MAX_LEN >= text.length && replyMarkup) {
      payload.reply_markup = replyMarkup;
    }
    await callTelegram("sendMessage", payload);
  }
}

async function generateGeminiReply(chatId, userMessage) {
  let history = userSessions.get(chatId) || [];

  history.push({
    role: "user",
    parts: [{ text: userMessage }]
  });

  // Giới hạn 10 tin nhắn gần nhất
  if (history.length > 10) {
    history = history.slice(history.length - 10);
  }

  const payload = {
    system_instruction: {
      parts: [{ text: SYSTEM_INSTRUCTION }]
    },
    contents: history,
    generationConfig: {
      temperature: 0.7,
      topP: 0.95,
      maxOutputTokens: 8192
    }
  };

  const res = await fetch(GEMINI_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const data = await res.json();
  if (data.error) {
    throw new Error(data.error.message);
  }

  const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text || "Xin lỗi, tôi chưa thể phản hồi lúc này.";

  history.push({
    role: "model",
    parts: [{ text: replyText }]
  });
  userSessions.set(chatId, history);

  return replyText;
}

const MAIN_KEYBOARD = {
  keyboard: [
    [{ text: "📋 Lập Checklist Lấy Tin" }, { text: "⚖️ Thẩm Định Hoạt Động (0-12đ)" }],
    [{ text: "✍️ Chấp Bút Gắn Với Chủ Đề" }, { text: "🏛️ 5 Mô Hình Báo Chí" }],
    [{ text: "🔄 Đặt lại hội thoại" }, { text: "❓ Hướng dẫn sử dụng" }]
  ],
  resize_keyboard: true
};

async function handleMessage(msg) {
  const chatId = msg.chat.id;
  const text = msg.text ? msg.text.trim() : "";

  if (!text) return;

  console.log(`[Message from ${msg.from?.first_name || chatId}]: ${text}`);

  if (text === "/start") {
    const welcome = `Xin chào *${msg.from?.first_name || "đồng chí"}*! 👋

Tôi là **VN_NEWS BOT** — Trợ lý Nghiệp vụ Báo chí & Truyền thông Công vụ Việt Nam được trang bị chuẩn mực **Nghị định 30/2020/NĐ-CP** và phương pháp luận báo chí hiện đại.

Tôi có thể giúp bạn 4 nhóm nhiệm vụ chính:
1️⃣ **Lập Checklist lấy tin may đo:** Nhập sự kiện và chủ đề trước khi đi hiện trường.
2️⃣ **Thẩm định tính thực chất:** Chấm điểm 12 tiêu chí CCHC, quét quy tắc 5 KHÔNG, chống tô hồng phong trào.
3️⃣ **Chấp bút bài báo luận chứng:** Viết bài chứng minh hoạt động cơ sở gắn với chủ trương lớn (tự động hỏi thêm nếu thiếu số liệu).
4️⃣ **Định hình 5 mô hình báo chí:** Chuyển thể nội dung theo Tháp ngược, Kim cương, Đồng hồ cát, Chính luận 3 phần, Emagazine.

*Hãy chọn nhanh các nút bên dưới hoặc gửi trực tiếp yêu cầu/bản thảo của bạn!*`;
    await sendMessageChunks(chatId, welcome, MAIN_KEYBOARD);
    return;
  }

  if (text === "/help" || text === "❓ Hướng dẫn sử dụng") {
    const help = `📖 **HƯỚNG DẪN TÁC NGHIỆP CÙNG VN_NEWS BOT**

🔹 **Để lập Checklist lấy tin:**
Gõ: \`/checklist [Sự kiện] - [Chủ đề]\`
*Ví dụ:* \`/checklist Hội thi dịch vụ công trực tuyến tại Huyện đoàn X - Cải cách hành chính\`

🔹 **Để thẩm định hoạt động:**
Gõ: \`/audit [Nội dung hoạt động/báo cáo]\`
*Ví dụ:* \`/audit Bệnh viện Y vừa đưa vào sử dụng Kiot tự phục vụ đón tiếp bệnh nhân\`

🔹 **Để viết bài gắn với chủ đề:**
Gửi bản thảo thô kèm câu lệnh: *"Hãy viết bài báo chứng minh hoạt động này là bước tiến CCHC"*.

🔹 **Để định hình theo 5 mô hình báo chí:**
Gõ: \`/model 1\` (Tháp ngược), \`/model 2\` (Kim cương), \`/model 3\` (Đồng hồ cát), \`/model 4\` (Chính luận), \`/model 5\` (Emagazine).`;
    await sendMessageChunks(chatId, help, MAIN_KEYBOARD);
    return;
  }

  if (text === "🔄 Đặt lại hội thoại") {
    userSessions.delete(chatId);
    await sendMessageChunks(chatId, "✅ Đã xóa lịch sử ngữ cảnh. Chúng ta có thể bắt đầu một đề tài/sự kiện mới!", MAIN_KEYBOARD);
    return;
  }

  if (text === "📋 Lập Checklist Lấy Tin") {
    await sendMessageChunks(chatId, "Bạn chuẩn bị đi lấy tin về **sự kiện/hoạt động gì** và thuộc **chủ đề chính sách nào**? Hãy nhắn cho tôi theo cú pháp:\n\n*Ví dụ:* Ngày mai tôi đi lấy tin về Lễ khai trương Cổng dịch vụ một cửa số tại Trường Cao đẳng A, thuộc chủ đề CCHC.", MAIN_KEYBOARD);
    return;
  }

  if (text === "⚖️ Thẩm Định Hoạt Động (0-12đ)") {
    await sendMessageChunks(chatId, "Hãy gửi cho tôi báo cáo, biên bản hoặc mô tả về **hoạt động của đơn vị cơ sở**. Tôi sẽ quét qua Bộ lọc 3 Cổng, kiểm tra quy tắc 5 KHÔNG và chấm điểm 12 tiêu chí thực chất cho bạn!", MAIN_KEYBOARD);
    return;
  }

  if (text === "✍️ Chấp Bút Gắn Với Chủ Đề") {
    await sendMessageChunks(chatId, "Hãy gửi cho tôi bản thảo thô, ghi chép hiện trường hoặc thông cáo báo chí, và nói rõ bạn muốn gắn với **chủ đề lớn nào**. Tôi sẽ phân tích và nếu cần thêm số liệu/bằng chứng, tôi sẽ hỏi bạn để hoàn thiện bài viết sắc bén nhất!", MAIN_KEYBOARD);
    return;
  }

  if (text === "🏛️ 5 Mô Hình Báo Chí") {
    const modelsIntro = `🏛️ **5 MÔ HÌNH BỐ CỤC BÁO CHÍ CHUẨN MỰC VIỆT NAM:**

1️⃣ **Hình tháp ngược:** Tin nhanh, tin hội nghị, thông cáo báo chí (Thông tin đắt giá nhất lên đầu).
2️⃣ **Viên kim cương:** Phóng sự chuyên sâu, điển hình tiên tiến (Cá nhân vi mô ➔ Toàn cảnh vĩ mô ➔ Giải pháp).
3️⃣ **Đồng hồ cát:** Tin vụ án, tai nạn, cứu hộ (Nửa trên tin nóng ➔ Điểm thắt ➔ Kể theo thời gian).
4️⃣ **Chính luận 3 phần:** Bình luận, xã luận báo Đảng (Đặt vấn đề ➔ Luận điểm chứng minh ➔ 4-5 nhóm giải pháp lớn).
5️⃣ **Emagazine / Megastory:** Chuyên đề lớn đa phương tiện (Chia khối blocks, tít xen, trích dẫn nổi bật).

*Hãy gửi nội dung và yêu cầu: "Chuyển bài này sang Mô hình 2" để tôi cấu trúc lại!*`;
    await sendMessageChunks(chatId, modelsIntro, MAIN_KEYBOARD);
    return;
  }

  // Xử lý bằng Gemini AI
  await sendTyping(chatId);
  try {
    const reply = await generateGeminiReply(chatId, text);
    await sendMessageChunks(chatId, reply, MAIN_KEYBOARD);
  } catch (err) {
    console.error("Lỗi xử lý Gemini:", err);
    await sendMessageChunks(chatId, `⚠️ Đã có lỗi xảy ra khi xử lý: ${err.message}. Vui lòng thử lại sau giây lát!`, MAIN_KEYBOARD);
  }
}

// Long-polling loop
let lastUpdateId = 0;

async function pollUpdates() {
  try {
    const res = await fetch(`${TELEGRAM_API}/getUpdates?offset=${lastUpdateId + 1}&timeout=30`, {
      method: "GET"
    });
    const data = await res.json();
    if (data.ok && Array.isArray(data.result)) {
      for (const update of data.result) {
        lastUpdateId = update.update_id;
        if (update.message) {
          await handleMessage(update.message);
        }
      }
    }
  } catch (err) {
    console.error("Lỗi polling Telegram:", err.message);
    await new Promise(r => setTimeout(r, 3000));
  }
  setImmediate(pollUpdates);
}

console.log("==========================================");
console.log("   VN_NEWS TELEGRAM BOT ĐANG KHỞI ĐỘNG");
console.log("==========================================");
console.log(`- Bot Token: ${TELEGRAM_BOT_TOKEN.substring(0, 15)}...`);
console.log(`- Gemini Model: ${GEMINI_MODEL}`);
console.log("- Đang kết nối Telegram Long-polling...");

// Khởi chạy HTTP Server để đáp ứng Health Check của Render Web Service (tránh Port Scan Timeout)
const PORT = process.env.PORT || 10000;
const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(`<!DOCTYPE html>
<html>
<head><title>VN_NEWS Bot Status</title></head>
<body style="font-family: system-ui, sans-serif; text-align: center; padding: 50px;">
  <h1 style="color: #0d9488;">VN_NEWS Telegram Bot is LIVE!</h1>
  <p>Status: <strong>Running & Healthy</strong></p>
  <p>Telegram: <a href="https://t.me/VAN_NEWS_BOT" target="_blank">@VAN_NEWS_BOT</a></p>
  <p>Engine: Google Gemini 3.6 Flash</p>
</body>
</html>`);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`- Web Health Check Server running on port ${PORT}`);
});

pollUpdates();

