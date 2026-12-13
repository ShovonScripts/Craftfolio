import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { ScrollReveal } from '@/components/motion/ScrollReveal';
import messages from '@/messages/en.json';
import type { PublicPortfolio, SectionItem } from '@/types/api';

export function ServicesSection({
  portfolio,
  section,
}: {
  portfolio: PublicPortfolio;
  section: SectionItem;
}) {
  if (portfolio.services.length === 0) {
    return null;
  }

  const heading =
    typeof section.content?.heading === 'string' && section.content.heading
      ? section.content.heading
      : messages.portfolio.servicesTitle;

  return (
    <section
      id="services"
      className="border-b border-[var(--border)] px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto max-w-[1440px]">
        <ScrollReveal className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-4xl">
            {heading}
          </h2>
          <span className="font-mono text-xs tabular-nums text-[var(--fg-muted)]">
            {String(portfolio.services.length).padStart(2, '0')}
          </span>
        </ScrollReveal>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {portfolio.services.map((service, idx) => (
            <ScrollReveal
              key={service.id}
              delay={idx * 0.05}
              className="group flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)] p-6 transition-colors duration-300 hover:border-[var(--accent)]/50"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs tabular-nums text-[var(--accent)]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="font-display mt-3 text-xl font-semibold text-[var(--fg)]">
                  {service.title}
                </h3>
                {service.description && (
                  <p className="mt-3 text-sm leading-relaxed text-[var(--fg-muted)]">
                    {service.description}
                  </p>
                )}
              </div>

              <div className="mt-6 flex items-end justify-between gap-3 border-t border-[var(--border)] pt-4">
                {service.price_from !== null ? (
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
                      {messages.portfolio.startingAt}
                    </p>
                    <p className="mt-0.5 font-mono text-base font-semibold tabular-nums text-[var(--fg)]">
                      {service.currency} {service.price_from.toLocaleString()}
                      {service.unit && (
                        <span className="text-xs font-normal text-[var(--fg-muted)]">
                          {' '}
                          / {service.unit}
                        </span>
                      )}
                    </p>
                  </div>
                ) : (
                  <span />
                )}
                <Link
                  href={`/?subject=${encodeURIComponent(`Inquiry: ${service.title}`)}#contact`}
                  className="inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[var(--accent)] transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <span>{messages.portfolio.serviceInquire}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
