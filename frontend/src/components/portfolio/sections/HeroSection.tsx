import { ArrowDown, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { HeroBackgroundVideo } from '@/components/portfolio/sections/HeroBackgroundVideo';
import messages from '@/messages/en.json';
import type { PublicPortfolio, SectionItem } from '@/types/api';

interface SectionProps {
  portfolio: PublicPortfolio;
  section: SectionItem;
}

export function HeroSection({ portfolio, section }: SectionProps) {
  const t = messages.portfolio;
  const heading =
    typeof section.content?.heading === 'string' && section.content.heading
      ? section.content.heading
      : portfolio.headline || portfolio.display_name;
  const subheading =
    typeof section.content?.subheading === 'string' &&
    section.content.subheading
      ? section.content.subheading
      : portfolio.bio;

  const videoUrl = portfolio.showreel_media?.urls.original;
  const isReducedMotion =
    portfolio.settings?.motion_level === 'reduced' ||
    portfolio.theme?.config?.motion_level === 'reduced';
  const themeKey = portfolio.theme?.key ?? 'noir';

  return (
    <section
      id="hero"
      className="relative flex min-h-[86vh] flex-col justify-between overflow-hidden border-b border-[var(--border)] px-4 pb-10 pt-10 sm:px-6 sm:pb-14 sm:pt-14 lg:px-8"
    >
      {videoUrl && (
        <HeroBackgroundVideo
          src={videoUrl}
          poster={portfolio.avatar?.urls.lg ?? portfolio.avatar?.urls.original}
          disabled={isReducedMotion}
        />
      )}

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          themeKey === 'studio' ? 'studio-grid-bg' : 'film-grain'
        }`}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            themeKey === 'neon'
              ? 'radial-gradient(circle at 82% 18%, rgba(140,114,255,0.2), transparent 48%), radial-gradient(circle at 18% 82%, rgba(0,224,255,0.12), transparent 48%)'
              : themeKey === 'studio'
                ? 'radial-gradient(circle at 85% 15%, rgba(201,47,20,0.06), transparent 50%)'
                : 'radial-gradient(circle at 80% 20%, rgba(229,180,84,0.12), transparent 52%)',
        }}
      />

      <div className="relative mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 border-b border-[var(--border)]/70 pb-5 font-mono text-xs uppercase tracking-[0.18em] text-[var(--fg-muted)]">
        <span className="text-[var(--accent)]">
          {portfolio.niche?.label ?? portfolio.display_name}
        </span>
        <div className="flex items-center gap-4">
          {portfolio.location && <span>{portfolio.location}</span>}
          <span className="tabular-nums">© {new Date().getFullYear()}</span>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-[1440px] py-12 sm:py-16">
        <h1 className="font-display max-w-5xl text-[clamp(2.5rem,7vw,6.15rem)] font-bold leading-[0.95] tracking-tight text-[var(--fg)]">
          {heading}
        </h1>
        {subheading && (
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[var(--fg-muted)] sm:text-xl">
            {subheading}
          </p>
        )}

        <div className="mt-9 flex flex-wrap items-center gap-4">
          <MagneticButton>
            <Link
              href="/work"
              className="group inline-flex min-h-[48px] items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent)] px-7 text-sm font-semibold text-[var(--accent-fg)] transition-all duration-200 hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]"
            >
              <span>{t.heroCtaPrimary}</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </MagneticButton>
          <Link
            href="/#contact"
            className="inline-flex min-h-[48px] items-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg-elevated)] px-7 text-sm font-medium text-[var(--fg)] transition-all duration-200 hover:border-[var(--accent)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            {t.heroCtaSecondary}
          </Link>
        </div>
      </div>

      <div className="relative mx-auto flex w-full max-w-[1440px] items-center justify-between border-t border-[var(--border)]/70 pt-5 text-xs uppercase tracking-[0.2em] text-[var(--fg-muted)]">
        <span className="inline-flex items-center gap-2">
          <ArrowDown className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
          {t.scrollCue}
        </span>
        {portfolio.skills.length > 0 && (
          <span className="hidden truncate font-mono sm:inline">
            {portfolio.skills
              .slice(0, 3)
              .map((s) => s.name)
              .join(' / ')}
          </span>
        )}
      </div>
    </section>
  );
}
