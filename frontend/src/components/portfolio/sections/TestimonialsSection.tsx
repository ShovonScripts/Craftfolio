import { Star } from 'lucide-react';
import Image from 'next/image';
import { ScrollReveal } from '@/components/motion/ScrollReveal';
import messages from '@/messages/en.json';
import type { PublicPortfolio, SectionItem } from '@/types/api';

export function TestimonialsSection({
  portfolio,
  section,
}: {
  portfolio: PublicPortfolio;
  section: SectionItem;
}) {
  if (portfolio.testimonials.length === 0) {
    return null;
  }

  const heading =
    typeof section.content?.heading === 'string' && section.content.heading
      ? section.content.heading
      : messages.portfolio.testimonialsTitle;

  return (
    <section
      id="testimonials"
      className="border-b border-[var(--border)] px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto max-w-[1440px]">
        <ScrollReveal>
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-4xl">
            {heading}
          </h2>
        </ScrollReveal>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {portfolio.testimonials.map((item, idx) => (
            <ScrollReveal
              key={item.id}
              delay={idx * 0.05}
              className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)] p-6 sm:p-7"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span
                    aria-hidden="true"
                    className="font-display block text-4xl leading-none text-[var(--accent)]"
                  >
                    “
                  </span>
                  {item.rating !== null && item.rating > 0 && (
                    <div
                      className="flex items-center gap-0.5"
                      aria-label={`${item.rating} out of 5 stars`}
                    >
                      {Array.from({ length: Math.min(5, item.rating) }).map(
                        (_, starIdx) => (
                          <Star
                            key={starIdx}
                            className="h-3.5 w-3.5 fill-[var(--accent)] text-[var(--accent)]"
                            aria-hidden="true"
                          />
                        ),
                      )}
                    </div>
                  )}
                </div>
                <blockquote className="mt-2 text-base leading-relaxed text-[var(--fg)] sm:text-lg">
                  {item.quote}
                </blockquote>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-[var(--border)] pt-4">
                {(item.avatar?.urls.thumb ??
                  item.avatar?.urls.md ??
                  item.avatar?.urls.original) && (
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[var(--border)]">
                    <Image
                      src={
                        item.avatar?.urls.thumb ??
                        item.avatar?.urls.md ??
                        item.avatar?.urls.original ??
                        ''
                      }
                      alt={item.author_name}
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--fg)]">
                    {item.author_name}
                  </p>
                  {(item.author_role || item.author_company) && (
                    <p className="mt-0.5 truncate font-mono text-xs text-[var(--fg-muted)]">
                      {[item.author_role, item.author_company]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  )}
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
