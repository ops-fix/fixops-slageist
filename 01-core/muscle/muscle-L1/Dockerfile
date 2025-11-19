# Muscle Service - Task Execution Engine
FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install --production

# Copy source code
COPY src ./src

EXPOSE 3022 3023

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3022/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start the muscle engine
CMD ["node", "src/muscle-engine.js"]
