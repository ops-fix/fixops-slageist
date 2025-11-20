# ============================================
# AI Architect Platform - Multi-stage Docker Build
# 智能超自動化治理平台容器化配置
# ============================================

# ============================================
# 階段 1: 建構環境
# ============================================
FROM node:25-alpine AS builder

# 設定工作目錄
WORKDIR /app

# 安裝建構依賴
RUN apk add --no-cache git python3 make g++

# 複製 package 檔案
COPY package*.json ./
COPY tsconfig*.json ./
COPY vite.config.ts ./
COPY tailwind.config.js ./

# 安裝相依性 (使用 npm ci 確保一致性)
RUN npm ci --only=production && npm cache clean --force

# 複製原始碼
COPY src/ ./src/
COPY public/ ./public/
COPY scripts/ ./scripts/

# 複製治理相關檔案
COPY governance/ ./governance/
COPY registry/ ./registry/
COPY templates/ ./templates/
COPY policies/ ./policies/

# 複製配置檔案
COPY Makefile ./
COPY *.md ./

# 建構應用程式
RUN npm run build

# 生成供應鏈安全檔案
RUN npm run sbom || echo "SBOM generation skipped"

# ============================================
# 階段 2: 生產環境
# ============================================
FROM node:25-alpine AS production

# 安裝運行時依賴
RUN apk add --no-cache \
    dumb-init \
    nginx \
    curl \
    jq \
    git \
    make \
    && rm -rf /var/cache/apk/*

# 創建非 root 使用者
RUN addgroup -g 1001 -S appgroup && \
    adduser -S appuser -u 1001 -G appgroup

# 設定工作目錄
WORKDIR /app

# 複製建構產物
COPY --from=builder --chown=appuser:appgroup /app/dist ./dist
COPY --from=builder --chown=appuser:appgroup /app/node_modules ./node_modules
COPY --from=builder --chown=appuser:appgroup /app/package*.json ./

# 複製治理執行檔案
COPY --from=builder --chown=appuser:appgroup /app/governance ./governance
COPY --from=builder --chown=appuser:appgroup /app/registry ./registry
COPY --from=builder --chown=appuser:appgroup /app/Makefile ./

# 複製 Nginx 配置
COPY deployment/nginx.conf /etc/nginx/nginx.conf

# 創建必要目錄
RUN mkdir -p /app/logs /app/tmp /app/artifacts && \
    chown -R appuser:appgroup /app

# 健康檢查
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:3000/health || exit 1

# 暴露端口
EXPOSE 3000 9090

# 切換到非 root 使用者
USER appuser

# 設定環境變數
ENV NODE_ENV=production \
    PORT=3000 \
    GOVERNANCE_ENGINE_ENABLED=true \
    AUTO_REPAIR_ENABLED=true \
    METRICS_ENABLED=true

# 啟動腳本
COPY --chown=appuser:appgroup scripts/docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

# 使用 dumb-init 作為 PID 1
ENTRYPOINT ["/usr/bin/dumb-init", "--"]
CMD ["/docker-entrypoint.sh"]

# ============================================
# 階段 3: 開發環境 (可選)
# ============================================
FROM node:25-alpine AS development

# 安裝開發工具
RUN apk add --no-cache git vim curl jq make

WORKDIR /app

# 複製所有檔案
COPY package*.json ./
RUN npm install

# 開發環境配置
ENV NODE_ENV=development \
    DEV_MODE=true \
    HOT_RELOAD=true

EXPOSE 3000 9090

CMD ["npm", "run", "dev"]

# ============================================
# 標籤和元數據
# ============================================
LABEL maintainer="Platform Engineering Team" \
      version="2.0.0" \
      description="AI Architect Platform - 智能超自動化治理平台" \
      org.opencontainers.image.title="ai-architect-platform" \
      org.opencontainers.image.description="智能超自動化治理平台" \
      org.opencontainers.image.version="2.0.0" \
      org.opencontainers.image.vendor="Platform Engineering Team" \
      org.opencontainers.image.licenses="Apache-2.0" \
      org.opencontainers.image.source="https://github.com/root-gov-dev/ArchitectSparkPrototypeDev"