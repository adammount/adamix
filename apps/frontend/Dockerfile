# syntax=docker/dockerfile:1
FROM oven/bun:1.5.0-alpine AS deps

WORKDIR /repo
ENV BUN_INSTALL_CACHE_DIR=/bun-cache

COPY package.json bun.lock ./
COPY apps/backend/package.json apps/backend/package.json
COPY apps/frontend/package.json apps/frontend/package.json
COPY apps/e2e/package.json apps/e2e/package.json
RUN --mount=type=cache,id=adamix-bun,target=/bun-cache \
	bun install --frozen-lockfile --filter @adamix/frontend

FROM node:24-alpine AS builder

WORKDIR /repo
COPY --from=deps /repo ./
COPY apps/frontend ./apps/frontend

ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_RECAPTCHA_SITE_KEY
ARG SERVER_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
	NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
	NEXT_PUBLIC_RECAPTCHA_SITE_KEY=$NEXT_PUBLIC_RECAPTCHA_SITE_KEY \
	SERVER_URL=$SERVER_URL \
	NEXT_TELEMETRY_DISABLED=1

WORKDIR /repo/apps/frontend
RUN --mount=type=cache,id=adamix-next,target=/repo/apps/frontend/.next/cache \
	npm run build

FROM node:24-alpine AS runner

ENV NODE_ENV=production \
	NEXT_TELEMETRY_DISABLED=1 \
	PORT=3000 \
	HOSTNAME=0.0.0.0
WORKDIR /app

COPY --from=builder /repo/apps/frontend/public ./apps/frontend/public
COPY --from=builder --chown=node:node /repo/apps/frontend/.next/standalone ./
COPY --from=builder --chown=node:node /repo/apps/frontend/.next/static ./apps/frontend/.next/static

USER node

EXPOSE 3000

CMD ["node", "apps/frontend/server.js"]
