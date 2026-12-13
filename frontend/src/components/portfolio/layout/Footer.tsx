import { ArrowUp } from 'lucide-react';
import messages from '@/messages/en.json';
import type { PublicPortfolio } from '@/types/api';

export function Footer({ portfolio }: { portfolio: PublicPortfolio }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg)]">
      <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-[var(--fg-muted)] sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <p className="font-mono text-xs">
          © {year} {portfolio.display_name}
          {portfolio.location ? ` · ${portfolio.location}` : ''}
        </p>

        <div className="flex flex-wrap items-center gap-4">
          {portfolio.social_links.length > 0 && (
            <ul className="flex flex-wrap items-center gap-4">
              {portfolio.social_links.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center rounded-md capitalize transition-colors hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                  >
                    {link.platform}
                  </a>
                </li>
              ))}
            </ul>
          )}
          <a
            href="#main-content"
            className="inline-flex min-h-[44px] items-center gap-1 rounded-md font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)] transition-colors hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <span>{messages.portfolio.backToTop}</span>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
