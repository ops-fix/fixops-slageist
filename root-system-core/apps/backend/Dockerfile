# Backend API Dockerfile
FROM node:20-alpine

WORKDIR /app

# Backend 是純 Node.js，不需要構建步驟
COPY src ./src
COPY package*.json ./

# 暴露端口
EXPOSE 3000

# 健康檢查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/api/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# 直接運行源碼（不需要 TypeScript 編譯）
CMD ["node", "src/index.js"]
