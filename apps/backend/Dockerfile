# --- Backend Dockerfile (production-like)
# Build stage
FROM node:20-alpine AS builder
WORKDIR /repo
RUN corepack enable

# Copy workspace manifests
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json turbo.json ./
COPY apps ./apps
COPY packages ./packages

# Install all deps, build, and deploy the backend
RUN pnpm install --frozen-lockfile
RUN pnpm --filter backend build
# Configure pnpm deploy behavior for monorepo in this container
RUN pnpm config set inject-workspace-packages true \
 && pnpm config set force-legacy-deploy true
RUN pnpm deploy --filter backend --prod /prod/backend

# --- Runtime stage
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

# Copy the deployed production-ready files
COPY --from=builder /prod/backend .

EXPOSE 5010

# Default command
CMD ["node", "dist/main.js"]
