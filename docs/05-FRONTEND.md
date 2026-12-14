# 05 — Frontend Spec (Next.js 15, App Router, TypeScript)

## Routes
```
app/
├─ page.tsx                         # PUBLIC portfolio home (ISR — sections rendered per portfolio.sections order)
├─ work/
│  ├─ page.tsx                      # all projects, filters
│  └─ [slug]/page.tsx               # project detail (video player / gallery / case study)
├─ (auth)/login, forgot-password, reset-password
├─ install/                         # non-CLI cPanel web installer wizard (locked once installed)
├─ setup/                           # initial client setup wizard (niche → theme → profile) if not yet configured
├─ dashboard/                       # CSR, auth-guarded (client-side via DashboardLayout)
│  ├─ page.tsx                      # overview + analytics summary + quick jump
│  ├─ portfolio/                    # redirects to /dashboard/sections
│  ├─ profile/                      # name, headline, bio, avatar, showreel
│  ├─ projects/                     # editor with categories, cover/gallery upload, before/after
│  ├─ services/ skills/ testimonials/ clients/ social/
│  ├─ appearance/                   # themes, accent color, motion, sound settings, starter packs
│  ├─ sections/                     # sections builder (order, visibility, headings)
│  ├─ messages/                     # contact inbox (filter, reply, mark read)
│  ├─ settings/                     # SEO, metadata preview & account password change
│  └─ manual/                       # client-facing admin user manual
├─ api/revalidate/route.ts          # on-demand ISR (checks x-revalidate-secret)
├─ sitemap.ts, robots.ts
└─ not-found.tsx
```

## Rendering strategy
| Area | Strategy |
|---|---|
| Public portfolio (`/`, `/work`, `/work/[slug]`) | ISR, `revalidate: 3600` + on-demand revalidation; `generateMetadata` for SEO/OG; JSON-LD |
| Dashboard | Client components + TanStack Query; optimistic updates for reorder/toggles |

## Public portfolio rendering
A `SectionRenderer` maps `section.type` → component using a registry. Themes change tokens (CSS variables) and may swap layout variants, **not** data shape.
```
components/portfolio/
├─ sections/ Hero, Showreel, FeaturedWork, WorkGrid, About, Services, Testimonials, Clients, Contact
├─ project/ ProjectCard (with hover video preview), GalleryMasonry, Lightbox, BeforeAfterSlider, VideoPlayer
├─ layout/ PortfolioNav, Footer, ThemeProvider
├─ SoundProvider.tsx
└─ SectionRenderer.tsx
```

## Signature components (must be excellent)
- **Hero**: full-viewport, autoplay muted showreel loop (poster first, lazy video), kinetic headline text reveal, scroll cue.
- **VideoCard**: poster → on hover plays 3–5s muted preview; on click opens project/lightbox player. Touch devices: tap to open, no hover preview.
- **BeforeAfterSlider**: pointer + touch + keyboard (arrow keys), `role="slider"`, aria labels.
- **GalleryMasonry**: CSS columns/grid, blurhash placeholders, layout-shift free.
- **Lightbox**: focus trap, ESC to close, swipe on mobile, shared-element transition (Framer `layoutId`).
- **MagneticButton**, **CustomCursor** (desktop, pointer:fine only), **PageTransition**, **SmoothScroll** (Lenis, disabled for reduced motion).

## Dashboard UX requirements
- Project editor: autosave draft, drag-and-drop media upload with progress + processing status, drag reorder (dnd-kit), live preview pane / "Preview portfolio" button.
- Sections builder: toggle visibility, drag reorder, per-section content form.
- Theme settings: choose theme, accent color picker, font pair, motion level (full / reduced).
- Empty states with clear CTAs; skeleton loaders; toast notifications.

## Data layer
- `lib/api.ts`: fetch wrapper with `credentials: "include"`, CSRF handling, typed errors.
- Server components use `fetch` with `next: { tags: ["portfolio"] }` so revalidation is targeted.
- Types in `src/types/api.ts` mirror API Resources 1:1.

## SEO & performance checklist
- Metadata per page, canonical URL, OG image (portfolio cover) 1200×630
- `next/image` with `sizes`, blurhash placeholder, priority only for LCP image
- Video: never autoplay with sound, `preload="none"` except hero, `playsinline`
- Fonts via `next/font`, max 2 families
- Bundle: dynamic import for Lightbox, GSAP, heavy dashboard editors
- `prefers-reduced-motion` and `prefers-color-scheme` respected

## i18n
Use `next-intl` (or equivalent). All UI strings in `messages/{locale}.json`. User-generated content is not translated.
