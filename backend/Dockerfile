# ==========================================
# Stage 1: Build Backend Application
# ==========================================
FROM node:20-alpine AS builder

WORKDIR /app

# Install OpenSSL required for Prisma
RUN apk add --no-cache openssl

# Copy package descriptors and Prisma schema
COPY package*.json ./
COPY tsconfig.json ./
COPY prisma ./prisma/

# Install dependencies and generate Prisma Client
RUN npm ci
RUN npx prisma generate

# Copy source files and compile TypeScript
COPY src ./src
RUN npm run build

# ==========================================
# Stage 2: Production Runner
# ==========================================
FROM node:20-alpine AS runner

WORKDIR /app

# Install OpenSSL and curl for Prisma & health checks
RUN apk add --no-cache openssl curl

# Set production environment
ENV NODE_ENV=production

# Copy package descriptors and prisma schema
COPY package*.json ./
COPY prisma ./prisma/

# Install production dependencies only
RUN npm ci --only=production
RUN npx prisma generate

# Copy compiled JavaScript from builder
COPY --from=builder /app/dist ./dist

# Copy entrypoint script
COPY docker-entrypoint.sh ./
RUN chmod +x docker-entrypoint.sh

# Expose API port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=10s --timeout=5s --start-period=15s --retries=3 \
  CMD curl -f http://127.0.0.1:5000/api/health || exit 1

ENTRYPOINT ["./docker-entrypoint.sh"]
