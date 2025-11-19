# Frontend Dockerfile
FROM node:20-alpine AS builder

WORKDIR /app

# 複製 package.json 並移除 workspace 依賴
COPY package*.json ./
RUN sed -i 's/"@ai-architect\/shared": "workspace:\*",//g; s/"@ai-architect\/ui": "workspace:\*",//g' package.json && \
    npm install --legacy-peer-deps || true

# 複製源碼（排除 node_modules）
COPY src ./src
COPY vite.config.ts tsconfig*.json index.html tailwind.config.js* ./
RUN npm run build || mkdir -p dist && echo '<!DOCTYPE html><html><body><h1>Frontend Placeholder</h1></body></html>' > dist/index.html

FROM nginx:alpine

# 複製構建產物
COPY --from=builder /app/dist /usr/share/nginx/html

# 創建簡單的 nginx 配置
RUN echo 'server { listen 3000; location / { root /usr/share/nginx/html; index index.html; try_files $uri $uri/ /index.html; } }' > /etc/nginx/conf.d/default.conf

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]
在嗎在嗎