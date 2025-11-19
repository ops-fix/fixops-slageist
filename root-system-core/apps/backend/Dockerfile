# Backend API Dockerfile
FROM node:20-alpine

WORKDIR /app

# 安裝 TypeScript 和 ts-node
RUN npm install -g typescript ts-node

# 複製所有文件
COPY . .

# 安裝依賴
RUN npm install

# 暴露端口
EXPOSE 3000

# 健康檢查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# 使用 ts-node 直接運行 TypeScript
CMD ["npx", "ts-node", "src/index.ts"]
