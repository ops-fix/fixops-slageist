<<<<<<< HEAD
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm ci --only=production

# Copy source code
COPY src/ ./src/
COPY tsconfig.json ./

# Build TypeScript
RUN npm install -g typescript
RUN npm run build

# Cleanup
RUN npm prune --production

EXPOSE 3012

USER node

CMD ["npm", "start"]
=======
# Heart Service - Execution Engine
FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install --production

# Copy source code
COPY src ./src

EXPOSE 3012

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3012/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start the heart engine
CMD ["node", "src/heart-engine.js"]
>>>>>>> 6c0750051018a9416f55d54c1e13fe333de7bff6
