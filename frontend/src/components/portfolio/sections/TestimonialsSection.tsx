import { Star } from 'lucide-react';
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
              className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)] p-6"
            >
              <div>
                {item.rating !== null && (
                  <div
                    className="mb-3 flex items-center gap-1 text-[var(--accent)]"
                    aria-label={`${item.rating} out of 5 stars`}
                  >
                    {Array.from({ length: item.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 fill-current"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                )}
                <blockquote className="text-sm leading-relaxed text-[var(--fg)] sm:text-base">
                  “{item.quote}”
                </blockquote>
              </div>

              <div className="mt-6 border-t border-[var(--border)] pt-4">
                <p className="text-sm font-semibold text-[var(--fg)]">
                  {item.author_name}
                </p>
                {(item.author_role || item.author_company) && (
                  <p className="text-xs text-[var(--fg-muted)]">
                    {[item.author_role, item.author_company]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
