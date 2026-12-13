import Link from 'next/link';
import messages from '@/messages/en.json';
import type { PublicPortfolio } from '@/types/api';

const AVAILABILITY_LABEL: Record<PublicPortfolio['availability'], string> = {
  available: messages.portfolio.availabilityAvailable,
  busy: messages.portfolio.availabilityBusy,
  closed: messages.portfolio.availabilityClosed,
};

export function PortfolioNav({ portfolio }: { portfolio: PublicPortfolio }) {
  const t = messages.portfolio;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="font-display inline-flex min-h-[44px] items-center text-lg font-semibold tracking-tight text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            {portfolio.display_name}
          </Link>
          <span className="hidden items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs text-[var(--fg-muted)] sm:inline-flex">
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${
                portfolio.availability === 'available'
                  ? 'bg-emerald-400'
                  : portfolio.availability === 'busy'
                    ? 'bg-amber-400'
                    : 'bg-zinc-500'
              }`}
            />
            {AVAILABILITY_LABEL[portfolio.availability]}
          </span>
        </div>

        <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/work"
            className="inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            {t.navWork}
          </Link>
          <Link
            href="/#about"
            className="hidden min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] sm:inline-flex"
          >
            {t.navAbout}
          </Link>
          <Link
            href="/#services"
            className="hidden min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] md:inline-flex"
          >
            {t.navServices}
          </Link>
          <Link
            href="/#contact"
            className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            {t.navContact}
          </Link>
        </nav>
      </div>
    </header>
  );
}
