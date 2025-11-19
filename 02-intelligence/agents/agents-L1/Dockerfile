FROM node:18-alpine

WORKDIR /app

# 複製 package.json
COPY package*.json ./

# 安裝依賴
RUN npm install

# 複製源代碼
COPY src/ ./src/
COPY tsconfig.json ./

# 構建TypeScript
RUN npm run build

# 暴露端口
EXPOSE 3002

# 健康檢查
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD curl -f http://localhost:3002/health || exit 1

# 啟動服務
CMD ["npm", "start"]