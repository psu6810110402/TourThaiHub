# Base stage
FROM node:20-alpine AS base
WORKDIR /app

# Development stage
FROM base AS development
# Copy entire monorepo structure
COPY package.json package-lock.json ./
COPY packages/ ./packages/
COPY backend/package.json ./backend/package.json
COPY frontend/package.json ./frontend/package.json
# Install all dependencies (including devDependencies)
RUN npm install
COPY frontend/ ./frontend/
# Build types package first
RUN npm run build --workspace=packages/types || true
EXPOSE 3010
CMD ["npm", "run", "dev", "--workspace=frontend"]

# Production build stage
FROM base AS builder
COPY package.json package-lock.json ./
COPY packages/ ./packages/
COPY frontend/ ./frontend/
RUN npm install
RUN npm run build --workspace=packages/types || true
RUN npm run build --workspace=frontend

# Production runtime stage
FROM base AS production
COPY --from=builder /app/package.json /app/package-lock.json ./
COPY --from=builder /app/packages/ ./packages/
COPY --from=builder /app/frontend/ ./frontend/
WORKDIR /app/frontend
RUN npm install --omit=dev
WORKDIR /app
USER root
EXPOSE 3010
CMD ["npm", "start", "--workspace=frontend"]
