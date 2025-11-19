# AI Agent Service Dockerfile
FROM node:20-alpine

WORKDIR /app

# 複製 package.json 和安裝依賴
COPY package*.json ./
RUN npm install

# 複製源碼
COPY src ./src
COPY tsconfig.json ./

# 編譯 TypeScript
RUN npm run build

# 暴露端口
EXPOSE 3000

# 健康檢查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# 啟動應用
CMD ["node", "dist/index.js"]
