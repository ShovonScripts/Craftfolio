# 07 — Roadmap & Task Backlog

Pick the **first unchecked task** in the earliest unfinished phase. One task = one PR. Mark done by checking the box.

## Phase 0 — Foundation
- [x] Monorepo scaffold: `/backend` (Laravel 11), `/frontend` (Next.js 15 + TS + Tailwind), root README
- [x] Local dev environment (MySQL 8 / MariaDB, PHP 8.3, database queue, Mailpit/SMTP; optional Docker Compose)
- [x] CI (GitHub Actions): backend tests + pint, frontend lint/typecheck/build
- [x] Sanctum SPA auth wired between Next.js and Laravel (CSRF + cookies, CORS)
- [x] Shared conventions: API Resource base, error handler, Pest setup, ESLint/Prettier

## Phase 1 — MVP (core value, cPanel-ready)
- [x] Migrations + models + seeders for all tables in `03-DATABASE.md`
- [x] Client provisioning command (`php artisan craftfolio:setup`) to configure buyer name, email, password, niche & theme
- [ ] Owner auth endpoints + login / forgot-password UI (no public registration)
- [ ] Initial setup / profile wizard (`/setup`)
- [ ] Media service: image upload, queued variants (GD/Imagick, database queue) + blurhash, `media_assets` API
- [ ] oEmbed endpoint for YouTube/Vimeo
- [ ] Projects CRUD + categories/tags + reorder + attach media
- [ ] Before/After pairs CRUD
- [ ] Sections builder API + UI
- [ ] Services, testimonials, clients, skills, social links CRUD
- [ ] Public API endpoints + feature tests (published-only visibility)
- [ ] Public portfolio pages at `/` & `/work`: theme `noir` complete (Hero, Showreel, Work, About, Services, Testimonials, Contact)
- [ ] Project detail page (`/work/[slug]`) + BeforeAfterSlider + Lightbox
- [ ] Contact form + email notification (cPanel SMTP) + spam protection
- [ ] Publish/unpublish + on-demand revalidation
- [ ] SEO: metadata, OG, sitemap, JSON-LD
- [ ] Basic analytics events + dashboard summary
- [ ] Dashboard polish: empty states, skeletons, toasts, mobile layout
- [ ] cPanel deployment guide & build/package script (export/package for client delivery)

## Phase 2 — Wow factor
- [ ] Themes `studio` and `neon`
- [ ] Hover video previews, custom cursor, magnetic buttons, page transitions, Lenis
- [ ] Optional direct video upload / preview loop (for environments with FFmpeg or external storage)
- [ ] OG image auto-generation
- [ ] Lighthouse pass ≥ 90 on demo portfolios; a11y audit

## Phase 3 — Growth & Packaging
- [ ] Bangla (bn) locale
- [ ] One-click / web-based cPanel installer wizard (for non-CLI cPanel setups)
- [ ] Portfolio preset templates / starter content packs per niche

## Phase 4 — New niches
- [ ] Add niches via seeders + config (photographer, motion designer, UI/UX, 3D artist) — no core refactor allowed; if refactor is required, document why

## Open questions for the human
1. Final product name
2. cPanel hosting details: do your target buyers' cPanels support **Node.js App** (for Next.js SSR/ISR), or should we also support a **static export / pure client-fetch** fallback for basic PHP-only cPanel?
3. Preferred email setup in cPanel (local cPanel SMTP vs Resend/Mailgun)
