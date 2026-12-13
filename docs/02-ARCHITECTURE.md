# 02 — Architecture

## Overview
```
Browser ──► Next.js (SSR/ISR/CSR) ──► Laravel REST API ──► MySQL / MariaDB
                │                          │──► Database/File (queue, cache) [Redis optional]
                │                          └──► Local/Public disk (cPanel) or S3/R2
```
Two separate deployables (or co-hosted on the buyer's cPanel: Laravel API + Next.js Node.js App). Next.js never talks to MySQL directly.

## Repo layout
```
/
├─ AGENTS.md
├─ docs/
├─ backend/                  # Laravel 11
│  ├─ app/
│  │  ├─ Actions/            # single-purpose business actions (e.g. CreateProject)
│  │  ├─ Http/
│  │  │  ├─ Controllers/Api/V1/
│  │  │  ├─ Requests/        # Form Requests (validation)
│  │  │  └─ Resources/       # API Resources (response shape)
│  │  ├─ Models/
│  │  ├─ Policies/           # authorization (owner-only access)
│  │  ├─ Services/           # MediaService, AnalyticsService (single-tenant)
│  │  └─ Jobs/               # ProcessImageVariants, ProcessVideo
│  ├─ database/{migrations,seeders,factories}
│  ├─ routes/api.php
│  └─ tests/{Feature,Unit}
└─ frontend/                 # Next.js 15
   └─ src/
      ├─ app/                # routes (see 05-FRONTEND.md)
      ├─ components/{ui,portfolio,dashboard,motion}
      ├─ lib/                # api client, utils, auth
      ├─ hooks/
      ├─ styles/
      ├─ types/api.ts        # mirrors API Resources
      └─ messages/en.json    # i18n strings
```

## Backend conventions
- Base path: `/api/v1`. JSON only. Snake_case keys.
- Auth: **Sanctum SPA cookie auth** (same top-level domain) for dashboard; public endpoints need no auth.
- IDs exposed publicly: use `ulid` or slug, never auto-increment ids in public URLs.
- Every owner-scoped model is scoped by `portfolio_id`/`user_id`; enforce with Policies + global scopes.
- Pagination: cursor or `?page=&per_page=` (max 50). Response envelope: `{ "data": ..., "meta": ..., "links": ... }`.
- Errors: Laravel standard validation shape (`message`, `errors{field:[...]}`), HTTP 422/401/403/404/429.
- Media processing runs via queued jobs (`database` queue by default for cPanel cron compatibility, or Redis if available) with a sync fallback when needed. Never block a request on heavy processing.
- Use Spatie Media Library **or** custom `media_assets` table (decision: custom table, see 03-DATABASE.md).
- Testing: Pest. Feature tests for every endpoint (happy path + authorization + validation).

## Frontend conventions
- App Router, Server Components by default; `"use client"` only for interactivity/motion.
- Public portfolio pages: **ISR** (`revalidate` + on-demand revalidation webhook from Laravel when owner publishes).
- Dashboard: client-side with TanStack Query; forms with React Hook Form + Zod.
- Styling: Tailwind + CSS variables for themes (`--accent`, `--bg`, `--fg`, `--font-display`).
- Animation: Framer Motion for UI, Lenis for smooth scroll, GSAP ScrollTrigger only for hero/scroll-story sequences.
- Images: `next/image` with CDN loader; videos: poster first, lazy-load player, HLS where available.

## Media pipeline
- **Images**: upload → store original → job generates `thumb(320)`, `md(960)`, `lg(1920)` as WebP/AVIF + blurhash (using PHP GD/Imagick so it works on standard cPanel).
- **Video**: Phase 1 = embed (YouTube/Vimeo URL parse + oEmbed thumbnail). Phase 2 = optional external/direct upload where FFmpeg or external storage is available.
- **Storage**: `public` disk (`storage/app/public`) by default for zero-config cPanel hosting; optional signed URLs for S3/R2.

## Environments & config
`.env` keys documented in each `.env.example`. Required: `APP_URL`, `FRONTEND_URL`, `SANCTUM_STATEFUL_DOMAINS`, `SESSION_DOMAIN`, DB_*, `QUEUE_CONNECTION=database`, `CACHE_STORE=file`, `FILESYSTEM_DISK=public`, mail settings (cPanel SMTP). Frontend: `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`, `REVALIDATE_SECRET`.

## Deployment (target — Buyer's cPanel)
- **Backend**: cPanel Apache/LiteSpeed + PHP 8.3 + MySQL/MariaDB + cPanel Cron (`* * * * * php artisan schedule:run` / `queue:work --stop-when-empty`).
- **Frontend**: cPanel "Setup Node.js App" (Next.js 15) on the buyer's primary domain (`/`), proxying `/api` (or `api.domain.com`) to Laravel.
- **Provisioning**: Per-client setup script/seeder (`php artisan craftfolio:setup`) configures the buyer's name, email, password, niche, and theme.
