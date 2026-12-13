# 01 — Product Spec

## Vision
A **self-hosted, single-tenant** portfolio platform sold per-client and deployed directly onto the buyer's **cPanel** hosting — giving creatives a **stunning, cinematic, fast** personal site configured with their name, branding, and content. Phase 1 targets **video editors** and **graphic designers**. Later phases: photographers, motion designers, 3D artists, UI/UX designers, etc. Architecture must stay **niche-agnostic** (niche = configuration, not hardcoded).

## Target users
| Persona | Needs |
|---|---|
| Video editor | Showreel hero, video projects (YouTube/Vimeo/uploaded), before/after color grades, client list, services & pricing |
| Graphic designer | Image galleries, brand case studies, before/after, process breakdowns, downloadable assets |
| Visitor / client | Quickly judge quality, see work, contact/hire |

## "Mind-blowing" definition (success criteria)
- Cinematic hero with autoplay muted showreel loop + smooth scroll
- Hover-to-preview video thumbnails
- Before/After slider (color grading, retouching)
- Masonry / bento gallery with fluid lightbox
- Page transitions, subtle parallax, magnetic buttons, custom cursor (desktop only)
- Lighthouse: Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95 on public portfolios
- Dark-first design, with light option

## Core features (MVP)
1. **Auth (owner-only)**: login, logout, password reset (no public registration; owner account created during client setup/seeding)
2. **Client Setup / Onboarding**: CLI/installer or onboarding wizard to configure buyer's name, niche (video editor / graphic designer), theme, and profile
3. **Dashboard** (owner): manage profile, projects, media, services, testimonials, social links, theme, SEO, view messages & basic analytics
4. **Projects**: types `video`, `gallery`, `case_study`; categories & tags; cover; featured flag; ordering (drag & drop)
5. **Media**: image upload (auto-optimized variants), video via embed URL (YouTube/Vimeo) for MVP
6. **Before/After** pairs attached to a project
7. **Portfolio sections builder**: Hero, Showreel, Featured Work, All Work, About, Services, Testimonials, Clients, Contact — toggle & reorder
8. **Themes**: 3 launch themes (see design doc), color accent + font pair customization
9. **Public portfolio**: served directly at the buyer's root domain (`/`), `/work`, `/work/{slug}`
10. **Contact form** with spam protection (rate limit + honeypot); email notification to owner
11. **SEO**: meta, Open Graph image, sitemap, JSON-LD (`Person`, `CreativeWork`, `VideoObject`)
12. **Analytics (basic)**: page views, project views, contact clicks

## Out of scope for MVP
Multi-tenant SaaS, public user registration, subscriptions/billing, comments, marketplace, mobile app, AI features, direct heavy video transcoding on shared cPanel.

## Non-functional requirements
- Public pages: ISR/SSG, TTFB < 200ms from cache
- Security: OWASP top 10, rate limits, signed upload URLs, validated MIME types, no public directory listing
- i18n-ready (English first, Bangla later) — no hardcoded UI strings in components
