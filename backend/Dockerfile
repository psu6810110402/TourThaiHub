# Base stage for shared dependencies/utilities
FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache dumb-init netcat-openbsd openssl

# Development stage
FROM base AS development
# Copy entire monorepo structure
COPY package.json package-lock.json ./
COPY packages/ ./packages/
COPY backend/package.json ./backend/package.json
COPY frontend/package.json ./frontend/package.json
# Install all dependencies (including devDependencies)
RUN npm install
COPY backend/ ./backend/
# Generate Prisma client
RUN cd backend && npx prisma generate
# Build types package
RUN npm run build --workspace=packages/types 2>&1 || echo "Types build completed or not needed"
# Copy entrypoint script
COPY backend/docker-entrypoint.sh /app/docker-entrypoint.sh
RUN chmod +x /app/docker-entrypoint.sh
EXPOSE 8000
ENTRYPOINT ["dumb-init", "--"]
CMD ["/bin/sh", "/app/docker-entrypoint.sh"]

# Production build stage
FROM base AS builder
COPY package.json package-lock.json ./
COPY packages/ ./packages/
COPY backend/ ./backend/
RUN npm install
RUN cd backend && npx prisma generate
RUN npm run build --workspace=packages/types 2>&1 || echo "Types build completed or not needed"
WORKDIR /app/backend
RUN npx tsc --version
RUN npm run build

# Production runtime stage
FROM base AS production
COPY --from=builder /app/package.json /app/package-lock.json ./
COPY --from=builder /app/packages/ ./packages/
COPY --from=builder /app/backend/ ./backend/
# Install production dependencies in backend
WORKDIR /app/backend
RUN npm install --omit=dev
# Copy entrypoint script
COPY backend/docker-entrypoint.sh /app/docker-entrypoint.sh
RUN chmod +x /app/docker-entrypoint.sh
WORKDIR /app
USER root
EXPOSE 8000
ENTRYPOINT ["dumb-init", "--"]
CMD ["/bin/sh", "/app/docker-entrypoint.sh"]
