# AGENTS.md — Read This First

You are an AI coding agent working on **CraftFolio** (working name): a self-hosted, single-tenant portfolio platform for **video editors** and **graphic designers**, sold per-client and deployed to the buyer's **cPanel** hosting.

## Read order (mandatory)
1. `docs/01-PRODUCT.md` — what we build and why
2. `docs/02-ARCHITECTURE.md` — stack, repo layout, conventions
3. `docs/03-DATABASE.md` — MySQL schema (source of truth for data)
4. `docs/04-API.md` — REST contract between Laravel and Next.js
5. `docs/05-FRONTEND.md` — routes, components, rendering strategy
6. `docs/06-DESIGN-SYSTEM.md` — visual language and motion rules
7. `docs/07-ROADMAP.md` — phases and tasks; pick work from here

## Stack (do not change without asking)
- Backend: Laravel 11, PHP 8.3, MySQL 8 (or MariaDB 10.6+ on cPanel), Laravel Sanctum (auth), Database/File queue & cache by default (Redis optional)
- Frontend: Next.js 15 (App Router), TypeScript (strict), Tailwind CSS, Framer Motion, Lenis
- Repo: monorepo — `/backend`, `/frontend`, `/docs`

## Golden rules
1. **Docs are the contract.** If code and docs disagree, stop and flag it. If you change behavior, update the docs in the same change.
2. **Schema changes only via Laravel migrations.** Never edit the DB by hand. Update `docs/03-DATABASE.md` too.
3. **API changes** must update `docs/04-API.md` and the TypeScript types in `frontend/src/types/api.ts`.
4. **Thin controllers.** Validation in Form Requests, output via API Resources, business logic in Action/Service classes.
5. **No `any`** in TypeScript. No inline secrets. Use `.env`.
6. **Performance is a feature.** Portfolios are media-heavy: lazy-load, use responsive images, never ship unoptimized video.
7. **Accessibility:** keyboard navigable, alt text required for images, `prefers-reduced-motion` respected.
8. Small, reviewable commits. One task from the roadmap per PR.

## Commands
```bash
# backend
cd backend && composer install && cp .env.example .env && php artisan key:generate
php artisan migrate --seed
php artisan serve            # http://localhost:8000
php artisan test             # must pass before finishing a task
./vendor/bin/pint            # code style

# frontend
cd frontend && npm install && cp .env.example .env.local
npm run dev                  # http://localhost:3000
npm run lint && npm run typecheck && npm test
```

## Definition of done
- Feature works end-to-end (DB → API → UI)
- Tests added (Pest/PHPUnit for backend, Vitest/Playwright for critical flows)
- Lint, typecheck, tests pass
- Docs updated
- Works on mobile (360px) and desktop (1440px)

## When unsure
Ask the human. Do not invent product requirements. List assumptions explicitly in your PR description.
