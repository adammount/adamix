# syntax=docker/dockerfile:1
FROM oven/bun:1.5.0-alpine AS manifests

WORKDIR /repo
ENV BUN_INSTALL_CACHE_DIR=/bun-cache
RUN apk add --no-cache openssl

COPY package.json bun.lock ./
COPY apps/backend/package.json apps/backend/package.json
COPY apps/frontend/package.json apps/frontend/package.json
COPY apps/e2e/package.json apps/e2e/package.json

FROM manifests AS deps

RUN --mount=type=cache,id=adamix-bun,target=/bun-cache \
	bun install --frozen-lockfile --filter @adamix/backend

FROM manifests AS prod-deps

RUN --mount=type=cache,id=adamix-bun,target=/bun-cache \
	bun install --production --filter @adamix/backend \
	&& mkdir -p apps/backend/node_modules

FROM node:24-alpine AS builder

WORKDIR /repo
COPY --from=deps /repo ./
COPY apps/backend ./apps/backend

WORKDIR /repo/apps/backend
RUN npm run build

FROM node:24-alpine AS runner

RUN apk add --no-cache openssl ffmpeg

ENV NODE_ENV=production
WORKDIR /repo/apps/backend

RUN chown -R node:node /repo

COPY --from=prod-deps /repo/node_modules /repo/node_modules
COPY --from=prod-deps /repo/apps/backend/node_modules ./node_modules
COPY apps/backend/package.json apps/backend/prisma.config.ts ./
COPY apps/backend/prisma ./prisma
COPY --from=builder /repo/apps/backend/dist ./dist

USER node

EXPOSE 4200

CMD ["sh", "-c", "/repo/node_modules/.bin/prisma db push && (node dist/seeder/seeder || echo 'Seed failed, continuing') && exec node dist/src/main"]
