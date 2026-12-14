# 03 — Database Schema (MySQL 8, utf8mb4)

Conventions: `id` BIGINT UNSIGNED PK; public-facing `ulid` CHAR(26) UNIQUE where noted; `created_at`/`updated_at` on all tables; soft deletes (`deleted_at`) on `projects`, `portfolios`. Foreign keys with `ON DELETE CASCADE` unless noted. Enums stored as VARCHAR + PHP backed enums.

## Entity relationship (summary)
Single-tenant per installation: one `users` (owner) record and one `portfolios` record per buyer's site.

```
users 1─1 portfolios 1─* sections
                     1─* projects 1─* project_media *─1 media_assets
                     │            1─* before_after_pairs
                     │            *─* tags (project_tag)
                     │            *─1 categories
                     1─* services, testimonials, clients, social_links, skills
                     1─* contact_messages
                     1─* analytics_events
niches (video_editor, graphic_designer, …) ◄─ portfolios.niche_id
themes ◄─ portfolios.theme_id
```

## Tables

### users
| column | type | notes |
|---|---|---|
| id, ulid | | |
| name | varchar(120) | |
| email | varchar(190) unique | |
| email_verified_at | timestamp null | |
| password | varchar(255) | |
| role | varchar(20) default 'owner' | `owner`, `admin` |
| remember_token | | |

### niches  (seeded; makes the platform niche-agnostic)
`id, key (unique: video_editor|graphic_designer), label, default_sections JSON, project_types JSON, icon`

### themes  (seeded)
`id, key (unique), name, config JSON (default colors, fonts, motion level), is_active`

### portfolios
| column | type | notes |
|---|---|---|
| id, ulid | | |
| user_id | FK unique | single owner per installation |
| niche_id | FK | |
| theme_id | FK | |
| display_name | varchar(120) | buyer's name / brand |
| headline | varchar(160) | e.g. "Cinematic Video Editor" |
| bio | text | |
| avatar_media_id | FK media_assets null | |
| location, email_public, phone_public | varchar null | |
| availability | varchar(20) | `available`, `busy`, `closed` |
| showreel_url | varchar(500) null | |
| showreel_media_id | FK null | |
| settings | JSON | accent color, fonts, cursor on/off, motion level |
| seo | JSON | title, description, og_media_id, favicon_url |
| is_published | bool default false | |
| published_at | timestamp null | |

### sections
`id, portfolio_id, type (hero|showreel|featured|work|about|services|testimonials|clients|contact), position int, is_visible bool, content JSON`
Unique `(portfolio_id, type)`.

### categories
`id, portfolio_id, name, slug, position` — unique `(portfolio_id, slug)`

### projects
| column | type | notes |
|---|---|---|
| id, ulid | | |
| portfolio_id | FK | |
| category_id | FK null (SET NULL) | |
| type | varchar(20) | `video`, `gallery`, `case_study` |
| title | varchar(160) | |
| slug | varchar(180) | unique per portfolio |
| summary | varchar(300) null | |
| description | longtext null | rich text (sanitized HTML or JSON) |
| client_name | varchar(120) null | |
| role | varchar(120) null | "Editor, Colorist" |
| year | smallint null | |
| tools | JSON null | ["Premiere Pro","After Effects"] |
| video_provider | varchar(20) null | `youtube`, `vimeo`, `upload` |
| video_url | varchar(500) null | |
| cover_media_id | FK media_assets null | |
| preview_media_id | FK null | muted hover-loop (video) |
| is_featured | bool | |
| is_published | bool | |
| position | int | drag-and-drop order |
| views_count | int unsigned default 0 | denormalized |
Index: `(portfolio_id, is_published, position)`.

### media_assets
`id, ulid, portfolio_id, kind (image|video|file), disk, path, original_name, mime, size_bytes, width, height, duration_sec null, blurhash null, alt_text null, variants JSON (thumb/md/lg → path), status (pending|processing|ready|failed), meta JSON`

### project_media
`id, project_id, media_asset_id, position, caption null` — gallery/case-study images & videos.

### before_after_pairs
`id, project_id, before_media_id, after_media_id, label_before default 'Before', label_after default 'After', position`

### tags / project_tag
`tags(id, portfolio_id, name, slug)`; `project_tag(project_id, tag_id)` PK composite.

### services
`id, portfolio_id, title, description, price_from decimal(10,2) null, currency char(3), unit varchar(30) null ("per video"), icon null, position, is_visible`

### testimonials
`id, portfolio_id, author_name, author_role, author_company, avatar_media_id null, quote text, rating tinyint null, position, is_visible`

### clients
`id, portfolio_id, name, logo_media_id null, url null, position`

### skills
`id, portfolio_id, name, level tinyint null (0-100), group varchar null ("Software"), position`

### social_links
`id, portfolio_id, platform (youtube|vimeo|instagram|behance|dribbble|linkedin|x|tiktok|website|…), url, position`

### contact_messages
`id, portfolio_id, name, email, subject null, message text, ip_hash, user_agent, is_read bool, created_at, updated_at`

### analytics_events
`id, portfolio_id, project_id null, type (page_view|project_view|contact_submit|link_click|showreel_play), visitor_hash (daily-salted hash, no raw IP), referrer null, country char(2) null, device varchar(20) null, created_at, updated_at`
Indexes: `(portfolio_id, type, created_at)`. Aggregate nightly into `analytics_daily` (portfolio_id, date, type, count) later.

## Seed data (required)
- niches: `video_editor`, `graphic_designer`, `photographer`, `motion_designer`, `ui_ux_designer`, `3d_artist` with default sections & project types
- themes: `noir`, `studio`, `neon`
- owner user + starter portfolio (configurable via `craftfolio:setup` or `.env` seed values for each buyer)
