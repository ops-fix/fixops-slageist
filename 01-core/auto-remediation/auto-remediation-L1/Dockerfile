# Multi-stage build for Auto-Remediation Engine

# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci --only=production && \
    npm cache clean --force

# Copy source code
COPY src/ ./src/

# Build TypeScript
RUN npm run build

# Stage 2: Runtime
FROM node:20-alpine

LABEL org.opencontainers.image.title="Auto-Remediation Engine"
LABEL org.opencontainers.image.description="Autonomous self-healing system for CI/CD"
LABEL org.opencontainers.image.version="1.0.0"
LABEL org.opencontainers.image.vendor="Platform Core Team"
LABEL org.opencontainers.image.licenses="Apache-2.0"

# Install git (required for remediation)
RUN apk add --no-cache git

# Create app user
RUN addgroup -g 1001 -S appuser && \
    adduser -u 1001 -S appuser -G appuser

WORKDIR /app

# Copy built files from builder
COPY --from=builder --chown=appuser:appuser /app/node_modules ./node_modules
COPY --from=builder --chown=appuser:appuser /app/dist ./dist
COPY --chown=appuser:appuser package*.json ./

# Switch to non-root user
USER appuser

# Expose port
EXPOSE 3015

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD node -e "require('http').get('http://localhost:3015/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start application
CMD ["node", "dist/index.js"]
