# 06 — Design System & Motion

## Principles
1. **Work first.** The creator's media is the hero; UI recedes.
2. **Cinematic & confident.** Big type, generous space, dark canvas, sharp contrast.
3. **Motion with purpose.** Animate to guide attention, never to delay content.
4. **Fast by default.** Beauty must not cost performance.

## Tokens (CSS variables, set per theme)
```
--bg, --bg-elevated, --fg, --fg-muted, --border
--accent, --accent-fg
--radius-sm/md/lg (3/6/10)
--font-display, --font-body, --font-mono
--ease-out: cubic-bezier(0.22, 1, 0.36, 1)
--dur-fast: 150ms  --dur-base: 300ms  --dur-slow: 700ms
```
Type scale (fluid with `clamp`): display 56–160px, h1 40–88, h2 28–56, body 16–18, caption 13–14.

## Launch themes
| Key | Vibe | Palette | Fonts |
|---|---|---|---|
| `noir` | Cinematic, film-title, best for video editors | #0A0A0B bg, #F5F5F4 fg, accent default #E5B454 | Display: Clash Display / Space Grotesk · Body: Inter |
| `studio` | Editorial, bold grid, best for graphic designers | #F4F1EA bg, #111 fg, accent #C92F14 | Display: Instrument Serif / Neue Montreal alt · Body: Inter |
| `neon` | Futuristic, glow gradients, motion designers | #07070D bg, accent #8C72FF / #00E0FF | Display: Syne · Body: Manrope |
Owners may override accent color and font pair within a curated list (contrast must pass WCAG AA — validate on save).

## Motion spec
- Page enter: fade + 24px rise, 500ms, stagger children 60ms
- Scroll reveal: once, 20% in view, translateY 32→0, opacity 0→1
- Hover (cards): scale 1.02, shadow lift, preview video fades in 200ms
- Buttons: magnetic pull ≤ 12px; press scale 0.97
- Hero headline: split-by-line mask reveal
- Lightbox/page transitions: shared element via `layoutId`, 400–600ms
- Respect `prefers-reduced-motion`: replace with simple opacity fades, disable parallax, Lenis, cursor effects
- Interactive Click Sound (`lib/sound.ts`, `SoundProvider`): 0 KB procedural Web Audio API (`drop`, `tactile`, or `off`) triggered on every intentional click/tap across public portfolio and dashboard (silent during touch scrolling)

## Layout
12-col grid, max content width 1440px, gutters 16/24/32 (mobile/tablet/desktop). Breakpoints: 640, 768, 1024, 1280, 1536. Mobile-first.

## Component rules
- All interactive elements: visible focus ring (accent), min 44×44px tap target
- Images always have alt (dashboard enforces); decorative = `alt=""`
- Contrast ≥ 4.5:1 body text
- Dashboard UI inherits the active portfolio theme tokens (`--bg`, `--bg-elevated`, `--fg`, `--fg-muted`, `--border`, `--accent`, `--accent-fg`, display/body fonts, and accent overrides via `lib/themeTokens.ts`) so both dark (`noir`, `neon`) and light (`studio`) themes stay consistent across admin and public views

## Asset guidelines (for creators, shown in dashboard hints)
Cover 16:9 min 1920×1080 · Avatar 1:1 min 600px · OG image 1200×630 · Showreel ≤ 60s recommended, preview loops 3–5s ≤ 2MB.
