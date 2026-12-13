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
        <ScrollReveal>
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-4xl">
            {heading}
          </h2>
        </ScrollReveal>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {portfolio.services.map((service, idx) => (
            <ScrollReveal
              key={service.id}
              delay={idx * 0.05}
              className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)] p-6"
            >
              <div>
                <h3 className="font-display text-xl font-semibold text-[var(--fg)]">
                  {service.title}
                </h3>
                {service.description && (
                  <p className="mt-3 text-sm leading-relaxed text-[var(--fg-muted)]">
                    {service.description}
                  </p>
                )}
              </div>

              {service.price_from !== null && (
                <p className="mt-6 border-t border-[var(--border)] pt-4 text-sm font-medium text-[var(--accent)]">
                  {messages.portfolio.startingAt} {service.currency}{' '}
                  {service.price_from.toLocaleString()}
                  {service.unit ? ` / ${service.unit}` : ''}
                </p>
              )}
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
