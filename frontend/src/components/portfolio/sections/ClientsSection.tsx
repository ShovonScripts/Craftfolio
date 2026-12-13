import { ScrollReveal } from '@/components/motion/ScrollReveal';
import messages from '@/messages/en.json';
import type { PublicPortfolio, SectionItem } from '@/types/api';

export function ClientsSection({
  portfolio,
  section,
}: {
  portfolio: PublicPortfolio;
  section: SectionItem;
}) {
  if (portfolio.clients.length === 0) {
    return null;
  }

  const heading =
    typeof section.content?.heading === 'string' && section.content.heading
      ? section.content.heading
      : messages.portfolio.clientsTitle;

  return (
    <section
      id="clients"
      className="border-b border-[var(--border)] px-4 py-14 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-[1440px]">
        <ScrollReveal>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--fg-muted)]">
            {heading}
          </p>
          <ul className="mt-6 flex flex-wrap items-center gap-x-10 gap-y-4">
            {portfolio.clients.map((client) => (
              <li
                key={client.id}
                className="font-display text-lg font-medium text-[var(--fg)]/80 sm:text-xl"
              >
                {client.url ? (
                  <a
                    href={client.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[var(--accent)]"
                  >
                    {client.name}
                  </a>
                ) : (
                  client.name
                )}
              </li>
            ))}
          </ul>
        </ScrollReveal>
      </div>
    </section>
  );
}
