# CraftFolio (working name)

Self-hosted, single-tenant, cPanel-ready portfolio platform for **video editors** and **graphic designers**. Built with a **Laravel 11** REST API and a **Next.js 15** (App Router, TypeScript, Tailwind CSS) frontend.

**AI agents: start with [AGENTS.md](./AGENTS.md).**
**Documentation:** see [/docs](./docs).

## Monorepo Structure

```text
/
├─ AGENTS.md          # Mandatory agent rules and read order
├─ docs/              # Product, architecture, DB, API, frontend, design, roadmap
├─ backend/           # Laravel 11 REST API (PHP 8.2+, Sanctum, MySQL/MariaDB)
└─ frontend/          # Next.js 15 App Router (TypeScript, Tailwind CSS)
```

## Quick Start

### 1. Backend (`/backend`)
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
# Configure MySQL/MariaDB in .env (default DB: craftfolio)
php artisan migrate --seed
php artisan serve            # http://localhost:8000
```

### 2. Frontend (`/frontend`)
```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev                  # http://localhost:3000
```

## Checks & Tests
```bash
# Backend
cd backend && php artisan test && ./vendor/bin/pint --test

# Frontend
cd frontend && npm run lint && npm run typecheck && npm test
```
