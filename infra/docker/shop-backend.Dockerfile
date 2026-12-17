# syntax=docker/dockerfile:1.7
# The Medusa shop API. Build context MUST be the repo root; the shop has its own pnpm root and
# lockfile under apps/shop, so nothing from the main workspace is installed.
#   docker build -f infra/docker/shop-backend.Dockerfile .

FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@10.26.0 --activate
WORKDIR /repo/apps/shop

# ---- deps: cached until a package.json or the shop lockfile changes ----
FROM base AS deps
COPY apps/shop/package.json apps/shop/pnpm-lock.yaml apps/shop/pnpm-workspace.yaml ./
COPY apps/shop/backend/package.json backend/
COPY apps/shop/storefront/package.json storefront/
RUN pnpm install --frozen-lockfile --filter @ihp/shop-backend...

# ---- build: medusa build compiles the server into backend/.medusa/server ----
FROM deps AS build
COPY apps/shop/backend backend/
RUN cd backend && pnpm exec medusa build && \
    # The compiled server has no install of its own; the build's links resolve from here.
    ln -s ../../node_modules .medusa/server/node_modules

FROM build AS runner
ENV NODE_ENV=production PORT=9100
WORKDIR /repo/apps/shop/backend/.medusa/server
# Without SHOP_S3_BUCKET uploads land in ./static, which a redeploy wipes unless a volume is mounted there.
RUN mkdir -p static
EXPOSE 9100
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||9100)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
# Migrations are idempotent, so every deploy brings the schema up to the code it ships.
CMD ["sh", "-c", "../../node_modules/.bin/medusa db:migrate && exec ../../node_modules/.bin/medusa start --port ${PORT}"]
