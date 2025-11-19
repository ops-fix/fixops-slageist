# System Heartbeat - The Awakening
FROM node:20-alpine

WORKDIR /app

# 安裝依賴
COPY package*.json ./
RUN npm install

# 複製源碼
COPY src ./src
COPY tsconfig.json ./

# 編譯 TypeScript
RUN npm run build

EXPOSE 3010

# 健康檢查
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3010/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# 喚醒系統！
CMD ["node", "dist/index.js"]
