# Nerve Service - Fast Event Response Engine
FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install --production

# Copy source code
COPY src ./src

EXPOSE 3024 3025

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3024/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start the nerve engine
CMD ["node", "src/nerve-engine.js"]
