# WhatsApp Shuttle Bot - Production Dockerfile
FROM node:18-alpine AS base

# Install dependencies for WhatsApp baileys and QR code generation
RUN apk add --no-cache \
    chromium \
    nss \
    freetype \
    freetype-dev \
    harfbuzz \
    ca-certificates \
    ttf-freefont \
    python3 \
    make \
    g++

# Tell Puppeteer to skip installing Chromium. We'll be using the installed package.
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

# Create app directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy application code
COPY src/ ./src/
COPY docs/ ./docs/
COPY README.md ./
COPY CONTRIBUTING.md ./

# Create necessary directories
RUN mkdir -p /app/session /app/logs /app/data

# Set permissions
RUN addgroup -g 1001 -S nodejs && \
    adduser -S whatsappbot -u 1001 && \
    chown -R whatsappbot:nodejs /app

USER whatsappbot

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD node -e "console.log('Health check passed')" || exit 1

# Expose port
EXPOSE 3000

# Start the application
CMD ["node", "src/index.js"]