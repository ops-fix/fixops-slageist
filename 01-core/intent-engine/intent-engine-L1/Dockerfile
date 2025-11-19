# Intent Engine Service - Natural Language Intent Recognition
FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install --production

# Copy source code
COPY src ./src

EXPOSE 3028 3029

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3028/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start the intent engine
CMD ["node", "src/intent-engine.js"]
