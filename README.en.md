# Adamix

[Русский](./README.md) · **English**

Video hosting: upload and transcoding into multiple resolutions, channels, playlists, creator studio. A self-hosted YouTube alternative running on a single VPS.

[![Live Demo](https://img.shields.io/badge/Live_Demo-adamics.uk-0A84FF?style=for-the-badge)](https://adamics.uk)
[![Case study](https://img.shields.io/badge/Case_study-adammount.org-1C1C1E?style=for-the-badge)](https://adammount.org/projects/adamix)
[![Source](https://img.shields.io/badge/Source-GitHub-181717?style=for-the-badge&logo=github)](https://github.com/adammount/adamix)

> **Test account:** `maddixmusic@test.com` / `123456`
> Any seeded channel follows the `<slug>@test.com` pattern with the same password — e.g. `johnsummit@test.com`, `novasessions@test.com`.

![Demo](./assets/demo.gif)

## What's inside

A portfolio project built around a domain where the frontend is more than forms and tables, and the backend is more than CRUD.

The difficulty here comes down to two things: heavy files and time. Video has to be accepted, re-encoded into several resolutions, and the user has to see progress while that happens. On the client — a player that switches quality without losing position and stays out of the way while you type a comment.

The constraint was a single VPS with no cloud services and no infrastructure budget. Storage and processing are handled in-house.

The decisions below grew out of that.

## Stack

| | |
|---|---|
| **Frontend** | Next.js 16 (App Router, Turbopack), React 19, strict TypeScript, TanStack Query, Redux Toolkit, React Hook Form, Tailwind CSS 4 (CSS-first), SCSS modules, axios, jose, react-hotkeys-hook |
| **Backend** | NestJS 11 (modular monolith), PostgreSQL 17, Prisma 7 (`@prisma/adapter-pg` driver adapter), fluent-ffmpeg, helmet, class-validator |
| **Auth** | JWT (short-lived access, refresh in an HttpOnly cookie), Argon2, reCAPTCHA, email confirmation, edge checks in middleware |
| **External** | Nodemailer + Mailgun, @react-email, Google reCAPTCHA |
| **Infrastructure** | Turborepo + bun workspaces, Docker Compose (db + backend + frontend), Next.js standalone, deployed via Dokploy, PWA on a hand-written service worker |

## Decisions I'm happy with

### Transcoding without a streaming server

On upload the backend reads the source resolution with `ffprobe` and picks only the profiles from the 360p–4K set that do not exceed the original — no upscaling ever. Each resolution is encoded sequentially into its own subdirectory (`uploads/videos/<quality>/<file>`), so the player switches quality by swapping a URL: no manifests, no separate streaming server.

The upload response is returned as soon as the original is saved and encoding continues in the background. The client gets the file name and polls `GET /upload-file/status/:fileName`. Progress is computed across all resolutions — the current profile's share is added to the completed ones — so the bar grows monotonically instead of resetting on every pass.

### Polling that stops itself

Processing status is a plain `useQuery` with a dynamic `refetchInterval`: the function reads the latest progress value and returns an interval while it is below 100, and `false` once finished. Polling ends without `useEffect` timers or manual cleanup, and the publish form unlocks reactively. The success toast is loaded through a dynamic `import()` so `react-hot-toast` stays out of the upload page bundle.

### The player is a composition of hooks, not a monolith

Every responsibility is separate: `usePlayPause`, `useVideoProgress`, `useVideoVolume`, `useVideoQuality`, `useFullScreen`, `useSkipTime`, `useVideoHotkeys`. All take a shared `ref` to the `<video>` element and compose in `useVideoPlayer`, so behaviour changes piece by piece.

Playback position survives quality changes: the hook stores `currentTime`, swaps `src` to another profile and restores the time. Visually it reads as a bitrate change, not a restart.

### Keyboard shortcuts that stay out of text input

Space is handled by a dedicated `keydown` listener that inspects `target`: if focus sits in an `input`, `textarea` or `contenteditable`, the event is ignored — otherwise typing a comment would pause the video. The rest (`←/→` seek, `↑/↓` volume, `m`, `f`, `t`) are declared through `react-hotkeys-hook` with `preventDefault` on arrows so the page does not scroll.

### Access checked before render, but never instead of the server

The refresh token lives only in an HttpOnly cookie and is never reachable from JS, the access token is short-lived, passwords use Argon2. Private sections (`/studio`, `/my`) are guarded in Next.js middleware: the token is verified with `jose` on the edge and unauthorized users are redirected before the page renders. The source of truth stays on the API: studio resources are ownership-checked, and a foreign `id` returns 403.

### Server state is never duplicated into the store

Feed, videos, channels, playlists, comments, history — all of it lives in TanStack Query with key-based invalidation after mutations. Redux Toolkit is reserved for the session: user, `isLoggedIn`, access token. Server entities are not copied into the store.

### PWA with separate caches and deliberate exclusions

A hand-written service worker (no workbox) splits traffic across three versioned caches — static, images, runtime — served stale-while-revalidate, dropping old caches on `activate`. Offline navigation falls back to a cached page or `/offline`.

`/api/` and `/uploads/` are excluded on purpose: API responses must stay fresh, and caching video files would blow through the storage quota and break the player's range requests.

## Features

**Viewer**
- Feed, trending, categories, full-text search, recommendations excluding already watched
- Player: quality switching that preserves position, seeking, volume, fullscreen and theater modes, ambient lighting
- Playlists, likes, watch history, subscriptions, comments

**Creator**
- Video upload with transcoding and processing progress
- Studio: own videos with search and pagination, create, edit, delete, thumbnails and tags
- Channel: banner, avatar, subscriber count

**Shared**
- Sign-up and sign-in with reCAPTCHA, email confirmation, profile and channel settings
- PWA: installable, offline page, static asset caching
- Responsive from mobile to desktop

## Architecture

A Turborepo + bun workspaces monorepo: two applications sharing tooling and a single `.env` for the production stack.

```
apps/
  backend/               # NestJS, modular monolith
    src/
      auth/              # JWT strategy, guards, refresh tokens
      media/             # uploads, ffmpeg transcoding, validation pipes
      video/             # public videos, studio/ (author CRUD), comment/
      channel/ user/ playlist/ category/ watch-history/ settings/
      email/             # @react-email templates
    prisma/schema/       # schema split by domain
  frontend/              # Next.js App Router
    src/
      app/               # (public) / auth / my / studio / offline
      components/ui/     # video-player (hook composition), video-card, ...
      services/          # API access layer
      server-actions/    # route protection middleware (edge)
      store/             # Redux Toolkit: session only
    public/sw.js         # service worker
docker-compose.yml       # production: db + backend + frontend
docker-compose.dev.yml   # dev: PostgreSQL only
```

On the backend, business logic lives in services and Prisma is used directly — I did not add a repository wrapper layer, it would not have added anything. Incoming data is validated through class-validator DTOs; uploaded files pass through pipes checking their type and target folder.

### Known limitations

Transcoding runs inside the Node.js process and progress is kept in memory (a `Map`). That works for a single instance, but the state does not survive a restart and does not scale horizontally. The next step is moving the work into a queue (BullMQ + Redis) with a dedicated worker and status stored in the database; that is also the right moment to switch storage to an S3-compatible service behind a CDN.

## Running locally

Requires [Bun](https://bun.sh) ≥ 1.2.8, Docker and ffmpeg.

```bash
git clone https://github.com/adammount/adamix.git
cd adamix
bun install

# 1. Start PostgreSQL
bun run db:dev

# 2. Create .env files from the examples and fill in the values
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env

# 3. Apply the schema and seed demo data
cd apps/backend && bun run db:reset && bun run seed:run && cd ../..

# 4. Start backend (4200) and frontend (3000)
bun run dev
```

The full production stack runs from the repository root:

```bash
cp .env.example .env     # fill in the values
docker compose up -d --build
```

Required variables: `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL`, `API_URL`, `RECAPTCHA_SECRET_KEY`, SMTP credentials, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` — see `.env.example` for the full list.

## Design

The layout and visual system are my own: a grid built on a scalable `rem` unit, glass surfaces, and ambient player lighting driven by the video frame.

---

Full case study: [adammount.org/projects/adamix](https://adammount.org/projects/adamix)

[GitHub](https://github.com/adammount) · [LinkedIn](https://www.linkedin.com/in/shamil-aydemirov-18a761429) · [adammount.org](https://adammount.org)
