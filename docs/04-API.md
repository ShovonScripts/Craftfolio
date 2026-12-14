# 04 — REST API Contract (v1)

Base: `/api/v1`. JSON. Auth = Sanctum cookie session (dashboard). Public endpoints are unauthenticated and cacheable.
Success: `{ "data": ... }` (+ `meta`/`links` for lists). Errors: standard Laravel validation shape.

## Web Installer (stateless, locked once installed)
| Method | Path | Notes |
|---|---|---|
| GET | `/install/status` | returns `{ installed, requirements, niches, themes }` |
| POST | `/install/test-db` | tests MySQL/MariaDB credentials before installing (403 once locked) |
| POST | `/install/run` | writes `.env`, migrates, seeds, provisions owner & writes lock file (403 once locked) |

## Health & Auth
| Method | Path | Notes |
|---|---|---|
| GET | `/health` | health check (`{ status: "ok", version: "v1" }`) |
| GET | `/sanctum/csrf-cookie` | call before login |
| POST | `/auth/login` | email, password (owner login only; no public registration) |
| POST | `/auth/logout` | |
| POST | `/auth/forgot-password`, `/auth/reset-password` | |
| PATCH | `/auth/password` | authenticated owner password change (`current_password`, `password`, `password_confirmation`) |
| GET | `/me` | owner + portfolio summary |

## Setup & portfolio (owner)
| Method | Path | Notes |
|---|---|---|
| POST | `/portfolio` | initial setup (if not yet seeded): niche, display_name, theme |
| GET | `/portfolio` | full owner view |
| PATCH | `/portfolio` | profile, settings, seo |
| POST | `/portfolio/publish` · `/portfolio/unpublish` | triggers Next.js revalidation |
| GET | `/portfolio/presets` | lists available niche starter content packs |
| POST | `/portfolio/apply-preset` | `{ preset?, replace? }` populates starter projects, services, skills, testimonials |
| GET/PUT | `/portfolio/sections` | PUT = reorder + toggle + content (array) |

## Projects (owner)
| Method | Path |
|---|---|
| GET | `/projects` (filters: type, category, published) |
| POST | `/projects` |
| GET/PATCH/DELETE | `/projects/{ulid}` |
| PUT | `/projects/reorder` body: `{ "order": ["ulid", ...] }` |
| POST | `/projects/{ulid}/media` attach media `{media_id, caption?}` |
| PUT | `/projects/{ulid}/media/reorder` |
| DELETE | `/projects/{ulid}/media/{media_id}` |
| POST/PATCH/DELETE | `/projects/{ulid}/before-after[/{id}]` |

## Media (owner)
| Method | Path | Notes |
|---|---|---|
| POST | `/media/uploads/sign` | returns signed URL (S3/R2) or local upload endpoint |
| POST | `/media` | multipart (local) or `{ path, ... }` after direct upload; returns asset with `status` |
| GET | `/media/{ulid}` | poll `status` until `ready` |
| DELETE | `/media/{ulid}` | |
| POST | `/media/oembed` | `{url}` → `{provider, thumbnail_url, title, embed_url}` |

## Other owner resources (standard CRUD + `PUT /{resource}/reorder`)
`/categories`, `/services`, `/testimonials`, `/clients`, `/skills`, `/social-links`
`/tags` (CRUD only: `GET/POST /tags`, `PATCH/DELETE /tags/{id}`)

## Messages & analytics (owner)
| Method | Path |
|---|---|
| GET | `/messages`, `PATCH /messages/{id}` (mark read), `DELETE /messages/{id}` |
| GET | `/analytics/summary?range=7d|30d|90d` |
| GET | `/analytics/top-projects?range=` |

## Public (no auth, cacheable — single-tenant site)
| Method | Path | Notes |
|---|---|---|
| GET | `/public/portfolio` | portfolio + sections + theme + social + services + testimonials + clients + skills (published only) |
| GET | `/public/portfolio/projects` | list; `?category=&type=&featured=&page=` |
| GET | `/public/portfolio/projects/{slug}` | full project w/ media, before/after |
| POST | `/public/portfolio/contact` | throttle 5/min/IP + honeypot field `website` must be empty |
| POST | `/public/portfolio/events` | analytics beacon; throttle; body `{type, project_slug?}` |
| GET | `/public/sitemap` | project slugs for sitemap generation |
| GET | `/public/niches`, `/public/themes` | for setup / theme switching |

## Key response shapes
```jsonc
// Project (public list item)
{ "ulid":"01H...", "title":"Brand Film – Aura", "slug":"brand-film-aura", "type":"video",
  "summary":"…", "category":{"name":"Commercial","slug":"commercial"},
  "cover":{"url":"…","blurhash":"L6PZ…","width":1920,"height":1080,"alt":"…"},
  "preview":{"url":"…mp4"} , "is_featured":true, "year":2025 }

// MediaAsset
{ "ulid":"…","kind":"image","status":"ready","alt_text":"…","width":3000,"height":2000,
  "blurhash":"…","urls":{"thumb":"…","md":"…","lg":"…","original":"…"} }
```

## Revalidation hook
On publish/unpublish and any change to public content, Laravel dispatches `RevalidateFrontend` job → `POST {FRONTEND_URL}/api/revalidate` with header `x-revalidate-secret` and `{ "tags": ["portfolio"] }`.

## Rate limits
Auth: 10/min · Contact: 5/min/IP · Events: 60/min/IP · General API: 120/min/user · Uploads: 30/min/user.
