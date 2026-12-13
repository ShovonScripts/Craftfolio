import { ArrowDownRight } from 'lucide-react';
import Link from 'next/link';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { ScrollReveal } from '@/components/motion/ScrollReveal';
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

  return (
    <section
      id="hero"
      className="relative flex min-h-[88vh] flex-col justify-end overflow-hidden border-b border-[var(--border)] px-4 pb-16 pt-24 sm:px-6 lg:px-8"
    >
      {videoUrl && (
        <video
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
          src={videoUrl}
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            portfolio.theme?.key === 'neon'
              ? 'radial-gradient(circle at 80% 20%, rgba(124,92,255,0.22), transparent 50%), radial-gradient(circle at 20% 80%, rgba(0,224,255,0.16), transparent 50%)'
              : portfolio.theme?.key === 'studio'
                ? 'radial-gradient(circle at top right, rgba(255,77,46,0.08), transparent 55%)'
                : 'radial-gradient(circle at top right, rgba(229,180,84,0.14), transparent 55%)',
        }}
      />

      <div className="relative mx-auto w-full max-w-[1440px]">
        <ScrollReveal>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--accent)]">
            {portfolio.niche?.label ?? portfolio.display_name}
            {portfolio.location ? ` · ${portfolio.location}` : ''}
          </p>
          <h1 className="font-display mt-4 max-w-5xl text-[clamp(2.5rem,7vw,6.25rem)] font-bold leading-[0.98] tracking-tight text-[var(--fg)]">
            {heading}
          </h1>
          {subheading && (
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-[var(--fg-muted)] sm:text-lg">
              {subheading}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <MagneticButton>
              <Link
                href="/work"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--accent)] px-6 text-sm font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                {t.heroCtaPrimary}
                <ArrowDownRight className="h-4 w-4" />
              </Link>
            </MagneticButton>
            <Link
              href="/#contact"
              className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-6 text-sm font-medium text-[var(--fg)] transition-colors hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              {t.heroCtaSecondary}
            </Link>
          </div>
        </ScrollReveal>

        <p className="mt-14 text-xs uppercase tracking-[0.2em] text-[var(--fg-muted)]">
          {t.scrollCue}
        </p>
      </div>
    </section>
  );
}
