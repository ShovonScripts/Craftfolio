'use client';

import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import messages from '@/messages/en.json';
import type { PublicPortfolio } from '@/types/api';

const AVAILABILITY_LABEL: Record<PublicPortfolio['availability'], string> = {
  available: messages.portfolio.availabilityAvailable,
  busy: messages.portfolio.availabilityBusy,
  closed: messages.portfolio.availabilityClosed,
};

export function PortfolioNav({ portfolio }: { portfolio: PublicPortfolio }) {
  const t = messages.portfolio;
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isWorkActive = pathname === '/work' || pathname.startsWith('/work/');

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            className="font-display inline-flex min-h-[44px] items-center truncate text-lg font-semibold tracking-tight text-[var(--fg)] transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            {portfolio.display_name}
          </Link>
          <span className="hidden items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs text-[var(--fg-muted)] sm:inline-flex">
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${
                portfolio.availability === 'available'
                  ? 'availability-pulse bg-emerald-400'
                  : portfolio.availability === 'busy'
                    ? 'bg-amber-400'
                    : 'bg-zinc-500'
              }`}
            />
            {AVAILABILITY_LABEL[portfolio.availability]}
          </span>
        </div>

        <nav aria-label="Primary" className="hidden items-center gap-1 sm:flex sm:gap-2">
          <Link
            href="/work"
            aria-current={isWorkActive ? 'page' : undefined}
            className={`inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
              isWorkActive
                ? 'text-[var(--accent)]'
                : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
            }`}
          >
            {t.navWork}
          </Link>
          <Link
            href="/#about"
            className="inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            {t.navAbout}
          </Link>
          <Link
            href="/#services"
            className="inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            {t.navServices}
          </Link>
          <Link
            href="/#contact"
            className="ml-1 inline-flex min-h-[44px] items-center rounded-[var(--radius-sm)] bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-fg)] transition-all duration-200 hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]"
          >
            {t.navContact}
          </Link>
        </nav>

        <div className="flex items-center gap-2 sm:hidden">
          <Link
            href="/#contact"
            className="inline-flex min-h-[44px] items-center rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--accent-fg)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            {t.navContact}
          </Link>
          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[var(--border)] bg-[var(--bg)] px-4 py-3 sm:hidden"
        >
          <div className="flex flex-col gap-1">
            <Link
              href="/work"
              onClick={() => setMobileOpen(false)}
              className="inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-[var(--fg)] hover:bg-[var(--bg-elevated)]"
            >
              {t.navWork}
            </Link>
            <Link
              href="/#about"
              onClick={() => setMobileOpen(false)}
              className="inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]"
            >
              {t.navAbout}
            </Link>
            <Link
              href="/#services"
              onClick={() => setMobileOpen(false)}
              className="inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]"
            >
              {t.navServices}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
