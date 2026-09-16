FROM node:20-alpine

# Thư mục làm việc
WORKDIR /app

# Sao chép package.json
COPY package.json ./

# Cài đặt thư viện (nếu có)
RUN npm install --omit=dev 2>/dev/null || true

# Sao chép toàn bộ mã nguồn và tài liệu tri thức
COPY . .

# Render Web Service lắng nghe PORT (mặc định 10000)
EXPOSE 10000

ENV PORT=10000
ENV NODE_ENV=production

# Khởi chạy bot
CMD ["node", "bot.js"]
