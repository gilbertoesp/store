# Stage 1: Build
FROM oven/bun:1 AS base
WORKDIR /app

# Install dependencies
FROM base AS install
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# Build the application
FROM install AS build
COPY . .
RUN bun run build

# Stage 2: Production
FROM oven/bun:1 AS production
WORKDIR /app

# Install wget for health checks
RUN apt-get update && apt-get install -y wget && rm -rf /var/lib/apt/lists/*

# Create non-root user
RUN addgroup --system --gid 1001 bun && \
    adduser --system --uid 1001 bun

# Copy dependencies and built files
COPY --from=install /app/node_modules ./node_modules
COPY --from=install /app/package.json ./package.json
COPY --from=install /app/bun.lock ./bun.lock
COPY --from=build /app/dist ./dist
COPY --from=install /app/prisma ./prisma

# Generate Prisma client
RUN bun run prisma:generate

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3000

# Switch to non-root user
USER bun

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

# Run the application
CMD ["bun", "run", "dist/index.js"]