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

The constraint was a single VPS and no infrastructure budget. Processing is handled in-house, and files live in S3-compatible storage.

The decisions below grew out of that.

## Stack

| | |
|---|---|
| **Frontend** | Next.js 16 (App Router, Turbopack), React 19, strict TypeScript, React Compiler, TanStack Query, Zustand, React Hook Form, Tailwind CSS 4 (CSS-first), SCSS modules, axios, jose, react-hotkeys-hook |
| **Backend** | NestJS 12 (modular monolith), PostgreSQL 17, Prisma 7 (`@prisma/adapter-pg` driver adapter), fluent-ffmpeg, helmet, class-validator |
| **Auth** | JWT in HttpOnly cookies (short access, long refresh), Argon2, reCAPTCHA, sign-in rate limiting, email confirmation, access checks in `proxy.ts` |
| **External** | Nodemailer + Mailgun, @react-email, Google reCAPTCHA |
| **Infrastructure** | Turborepo + bun workspaces, Docker Compose (db + backend + frontend), Next.js standalone, deployed via Dokploy, PWA on a hand-written service worker |

## Decisions I'm happy with

### Transcoding without a streaming server

On upload the backend reads the source resolution with `ffprobe` and picks only the profiles from the 360p–4K set that do not exceed the original — no upscaling ever. Each resolution is encoded sequentially into its own subdirectory (`videos/<quality>/<file>`), so the player switches quality by swapping a URL: no manifests, no separate streaming server.

The file content is matched against its declared type by signature. The upload response is returned as soon as the original is saved and encoding continues in the background. The client gets the file name and polls `GET /upload-file/status/:fileName`. Progress is computed across all resolutions — the current profile's share is added to the completed ones — so the bar grows monotonically instead of resetting on every pass. If ffmpeg fails, the status becomes `-1` and partial files are removed.

### Storage behind an interface

All files live in S3-compatible storage, accessed through the `StorageProvider` interface. The database keeps a `/uploads/...` path rather than a bucket address: the backend redirects to the storage, so the bucket can change without touching the data. Objects live in the `S3_PREFIX` folder, which lets several projects share one bucket.

Uploaded images are scaled down and re-encoded to WebP at quality 80. Files are deleted together with their records, and a nightly check against the database (`RECONCILIATION_ENABLED`) removes those nothing refers to once they are older than a day. Each database needs its own `S3_PREFIX`: otherwise the check would treat another database's files as orphans.

### Polling that stops itself

Processing status is a plain `useQuery` with a dynamic `refetchInterval`: the function reads the latest progress value and returns an interval while it is below 100, and `false` once finished or failed. Polling ends without `useEffect` timers or manual cleanup, and the publish form unlocks reactively.

### The player is a composition of hooks, not a monolith

Every responsibility is separate: `usePlayPause`, `useVideoProgress`, `useVideoVolume`, `useVideoQuality`, `useFullScreen`, `useVideoHotkeys`. All take a shared `ref` to the `<video>` element and compose in `useVideoPlayer`, so behaviour changes piece by piece.

Playback position survives quality changes: the hook stores `currentTime`, swaps `src` to another profile and restores the time. Visually it reads as a bitrate change, not a restart.

### Keyboard shortcuts that stay out of text input

Shortcuts (`space`, `←/→` seek, `↑/↓` volume, `m`, `f`, `t`) are declared through `react-hotkeys-hook`. Space is ignored while an interactive element has focus: otherwise it would pause the video instead of pressing a button, and get in the way of typing a comment. Arrows use `preventDefault` so the page does not scroll.

### Access checked before render, but never instead of the server

Both tokens live only in HttpOnly cookies and are never reachable from JS, passwords use Argon2. Tokens are bound to a database session: signing out ends it immediately, and a password change ends all of the user's sessions. Private sections (`/studio`, `/my`) are guarded in `proxy.ts`: the token is verified with `jose` and unauthorized users are redirected before the page renders. The source of truth stays on the API: studio resources are ownership-checked, and a foreign `id` returns 403.

### Server state is never duplicated into the store

Feed, videos, channels, playlists, comments, history — all of it lives in TanStack Query with key-based invalidation after mutations. Zustand is reserved for the session: user and `isLoggedIn`. Server entities are not copied into the store.

### PWA with separate caches and deliberate exclusions

A hand-written service worker (no workbox) keeps three versioned caches: the offline page, static assets (cache-first) and images (stale-while-revalidate). Cache size is capped and old caches are dropped on `activate`. Navigation always goes to the network and falls back to `/offline`: pages are not cached, so private sections do not stay on the device after sign-out.

`/api/` and `/uploads/` are excluded on purpose: API responses must stay fresh, and caching video files would blow through the storage quota and break the player's range requests.

## Features

**Viewer**
- Feed, trending, categories, full-text search, recommendations excluding already watched
- Player: quality switching that preserves position, seeking, volume, fullscreen and theater modes, ambient lighting
- Resume playback, default quality, data saver, downloads
- Search with date and duration filters and sorting
- Public and private playlists with reordering, likes, watch history, subscriptions
- Comments with replies and likes

**Creator**
- Video upload with transcoding and processing progress
- Studio: own videos with search and pagination, create, edit, hide, delete, thumbnails, tags and categories
- Removing comments under your own videos
- Your own hidden video opens by its usual link, everyone else gets a 404
- Channel: banner, avatar, subscriber count

**Shared**
- Sign-up and sign-in with reCAPTCHA, email confirmation, password recovery, account deletion
- English and Russian interface: taken from the browser, switched in the menu or settings
- Push notifications and emails in the user's language
- Emails about new videos and comment replies, profile visibility, feedback form
- Reports on videos and comments
- PWA: installable, offline page, static asset caching
- Responsive from mobile to desktop

**Administrator**
- Overview, reports, users, videos, categories and feedback at `/admin`
- Hiding and deleting videos, blocking users, verifying channels

## Architecture

A Turborepo + bun workspaces monorepo: two applications sharing tooling and a single `.env` for the production stack.

```
apps/
  backend/               # NestJS, modular monolith
    src/
      auth/              # JWT strategy, guards, HttpOnly cookies
      media/             # uploads, file checks, ffmpeg transcoding
      storage/           # file storage: S3
      video/             # videos, recommendations, studio/, comment/, like/
      channel/ user/ playlist/ category/ watch-history/ settings/ feedback/
      email/ push/ notification/  # @react-email templates, Web Push, sending notifications
      admin/ report/     # admin panel and reports
    prisma/schema/       # schema split by domain
  frontend/              # Next.js App Router
    src/
      app/               # routes in [locale]: (main) — public, my, studio, admin; auth; offline
      features/          # video-player, like, subscribe, report, push-notifications, switch-language…
      entities/          # video, channel, playlist, comment, user, session, category
      shared/            # api, config, i18n (en and ru messages), lib, ui
      proxy.ts           # private route protection
    public/sw.js         # service worker
  e2e/                   # Playwright browser tests
docker-compose.yml       # production: db + backend + frontend
docker-compose.dev.yml   # dev: PostgreSQL only
docker-compose.e2e.yml   # separate stand for browser tests
```

On the backend, business logic lives in services and Prisma is used directly — I did not add a repository wrapper layer, it would not have added anything. Incoming data is validated through class-validator DTOs; uploaded files are checked for target folder, type, size and content signature.

The frontend is layered as `app → features → entities → shared`: imports only go downwards, features do not know about each other, and only a slice's `index.ts` is visible from outside. `eslint-plugin-boundaries` enforces this.

### Known limitations

Transcoding runs inside the Node.js process, one video at a time, and assumes a single backend instance. The queue is stored in PostgreSQL, so processing continues after a restart. Processing in parallel on several servers would need a dedicated worker (for example BullMQ + Redis).

## Running locally

Requires [Bun](https://bun.sh) ≥ 1.5.0, Docker and ffmpeg.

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

The seeder leaves a database that already has videos alone. Reseeding with a wipe is explicit: `SEED_KEEP_DATA=false`.

Checks: `bun run typecheck && bun run lint && bun run test && bun run format:check`.

Browser tests: `bun run test:e2e`. They need Docker and Chrome. The command builds the application, starts a separate stand with a clean database, storage and mail server, runs the main scenarios and removes the stand. Your local database is not touched. `E2E_KEEP=1` keeps the stand for debugging: the site is at `localhost:13000`, emails at `localhost:18025`.

The full production stack runs from the repository root:

```bash
cp .env.example .env     # fill in the values
docker compose up -d --build
```

If the site and the API live on different subdomains, set `COOKIE_DOMAIN` to their shared domain: without it the frontend cannot see the session cookies.

The backend does not start without `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY` and `S3_SECRET_KEY`; `S3_REGION` and `S3_PREFIX` (`adamix` by default) are optional. Upload the demo clips from `apps/backend/uploads/videos` to the bucket once, as `videos/<quality>/placeholder.mp4` inside the `S3_PREFIX` folder. Images are uploaded as `public-read`, videos are private: the backend checks access and issues a link valid for 6 hours.

Optional features:

- **Push notifications.** Generate keys with `bunx web-push generate-vapid-keys` and set `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY`. Without them the switch in the settings is not shown. After changing the keys, users have to enable notifications again.
- **Admin panel.** List emails in `ADMIN_EMAILS`: on start the backend grants the role to accounts with these addresses once the email is confirmed. After that, roles can be granted at `/admin/users`.

Required variables: `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL`, `API_URL`, `RECAPTCHA_SECRET_KEY`, SMTP credentials, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` — see `.env.example` for the full list.

## Design

The layout and visual system are my own: a grid built on a scalable `rem` unit, glass surfaces, and ambient player lighting driven by the video frame.

---

Full case study: [adammount.org/projects/adamix](https://adammount.org/projects/adamix)

[GitHub](https://github.com/adammount) · [LinkedIn](https://www.linkedin.com/in/shamil-aydemirov-18a761429) · [adammount.org](https://adammount.org)
