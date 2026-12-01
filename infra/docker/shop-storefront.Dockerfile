# syntax=docker/dockerfile:1.7
# The shop's Next.js storefront. Build context MUST be the repo root; it installs from the shop's
# own pnpm root and lockfile under apps/shop.
#   docker build -f infra/docker/shop-storefront.Dockerfile .

FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@10.26.0 --activate
WORKDIR /repo/apps/shop

# ---- deps: cached until a package.json or the shop lockfile changes ----
FROM base AS deps
COPY apps/shop/package.json apps/shop/pnpm-lock.yaml apps/shop/pnpm-workspace.yaml ./
COPY apps/shop/backend/package.json backend/
COPY apps/shop/storefront/package.json storefront/
RUN pnpm install --frozen-lockfile --filter @ihp/storefront...

# ---- build: pages are prerendered from the live shop API, so it must be up and public ----
FROM deps AS runner
COPY apps/shop/storefront storefront/
# Baked into the client bundle; Railway only passes build-time values declared here.
ARG MEDUSA_BACKEND_URL NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY NEXT_PUBLIC_STRIPE_KEY \
    NEXT_PUBLIC_BASE_URL NEXT_PUBLIC_DEFAULT_REGION
ENV NEXT_TELEMETRY_DISABLED=1
RUN cd storefront && pnpm build

ENV NODE_ENV=production PORT=8000 HOSTNAME=0.0.0.0
WORKDIR /repo/apps/shop/storefront
EXPOSE 8000
CMD ["sh", "-c", "exec node_modules/.bin/next start -p ${PORT}"]
