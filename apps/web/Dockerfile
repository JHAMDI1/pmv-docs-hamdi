# --- Web Dockerfile (Next.js 16)
# Build stage
FROM node:20-alpine AS builder
WORKDIR /repo
RUN corepack enable


# Copy workspace manifests
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json turbo.json ./
COPY apps ./apps
COPY packages ./packages


# Install and build web
RUN pnpm install --frozen-lockfile


# Declare build-time args
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_API_URL


# Set them as env vars for the build command
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_TELEMETRY_DISABLED=1


# Build the project (Generates .next in /repo/apps/web/.next)
RUN pnpm --filter web build


# Configure pnpm deploy behavior
RUN pnpm config set inject-workspace-packages true \
 && pnpm config set force-legacy-deploy true


# Create a production-ready bundle (Copies deps and source, BUT IGNORES .next)
RUN pnpm deploy --filter web --prod /prod/web


# --- Runtime stage
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1


# 1. Copy the deployed base (package.json + node_modules)
COPY --from=builder /prod/web .


# 2. CRITICAL FIX: Explicitly copy the build artifacts from the source location
# This ensures the fresh build containing /test-search is actually present
COPY --from=builder /repo/apps/web/.next ./.next


# 3. Copy public assets
COPY --from=builder /repo/apps/web/public ./public


EXPOSE 3000
CMD ["node", "node_modules/next/dist/bin/next", "start", "-p", "3000"]
