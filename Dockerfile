# Stage 1: Build
FROM node:24-alpine AS builder
RUN apk update && apk upgrade --no-cache
WORKDIR /app

# Copy only package files first - this layer only rebuilds when dependencies change
ARG CACHEBUST=1
COPY app/package*.json ./
RUN npm ci --omit=dev --ignore-scripts

# Now copy the rest of the source code
COPY app/ ./

# Stage 2: Production image (smaller, no build tools)
FROM node:24-alpine
RUN apk update && apk upgrade --no-cache
WORKDIR /app

# Create a non-root user for security best practice
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

COPY --from=builder /app ./

USER appuser

EXPOSE 3000

# Basic container-level health check
HEALTHCHECK --interval=30s --timeout=3s CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

CMD ["node", "index.js"]
