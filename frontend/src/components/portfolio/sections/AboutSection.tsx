import Image from 'next/image';
import { ScrollReveal } from '@/components/motion/ScrollReveal';
import messages from '@/messages/en.json';
import type { PublicPortfolio, SectionItem } from '@/types/api';

export function AboutSection({
  portfolio,
  section,
}: {
  portfolio: PublicPortfolio;
  section: SectionItem;
}) {
  const heading =
    typeof section.content?.heading === 'string' && section.content.heading
      ? section.content.heading
      : messages.portfolio.aboutTitle;

  const avatarUrl =
    portfolio.avatar?.urls.md ?? portfolio.avatar?.urls.original;

  return (
    <section
      id="about"
      className="border-b border-[var(--border)] px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto grid max-w-[1440px] gap-10 lg:grid-cols-12">
        <ScrollReveal className="lg:col-span-5">
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-4xl">
            {heading}
          </h2>
          {avatarUrl && (
            <div className="relative mt-6 aspect-square w-56 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)]">
              <Image
                src={avatarUrl}
                alt={portfolio.avatar?.alt_text || portfolio.display_name}
                fill
                sizes="224px"
                className="object-cover"
              />
            </div>
          )}
        </ScrollReveal>

        <ScrollReveal className="space-y-8 lg:col-span-7" delay={0.1}>
          {portfolio.bio && (
            <p className="text-base leading-relaxed text-[var(--fg-muted)] sm:text-lg">
              {portfolio.bio}
            </p>
          )}

          {portfolio.skills.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
                {messages.portfolio.skillsTitle}
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2.5">
                {portfolio.skills.map((skill) => (
                  <li
                    key={skill.id}
                    className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-sm text-[var(--fg)]"
                  >
                    {skill.name}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </ScrollReveal>
      </div>
    </section>
  );
}
