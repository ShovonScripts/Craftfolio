import { FileDown } from 'lucide-react';
import Image from 'next/image';
import { ScrollReveal } from '@/components/motion/ScrollReveal';
import messages from '@/messages/en.json';
import type { PublicPortfolio, SectionItem, SkillItem } from '@/types/api';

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
  const cvUrl =
    typeof portfolio.settings?.cv_url === 'string' && portfolio.settings.cv_url
      ? portfolio.settings.cv_url
      : null;
  const cvLabel =
    typeof portfolio.settings?.cv_label === 'string' &&
    portfolio.settings.cv_label
      ? portfolio.settings.cv_label
      : messages.portfolio.downloadCv;

  const groupedSkills = portfolio.skills.reduce<Record<string, SkillItem[]>>(
    (acc, skill) => {
      const group = skill.group?.trim() || 'Craft & Tools';
      if (!acc[group]) {
        acc[group] = [];
      }
      acc[group].push(skill);
      return acc;
    },
    {},
  );

  return (
    <section
      id="about"
      className="border-b border-[var(--border)] px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-12">
        <ScrollReveal className="lg:col-span-5">
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-4xl">
            {heading}
          </h2>
          {portfolio.location && (
            <p className="mt-2 font-mono text-xs uppercase tracking-[0.16em] text-[var(--fg-muted)]">
              {portfolio.location}
            </p>
          )}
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
          {cvUrl && (
            <div className="mt-6">
              <a
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg-elevated)] px-5 text-sm font-medium text-[var(--fg)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <FileDown className="h-4 w-4" aria-hidden="true" />
                <span>{cvLabel}</span>
              </a>
            </div>
          )}
        </ScrollReveal>

        <ScrollReveal className="space-y-10 lg:col-span-7" delay={0.08}>
          {portfolio.bio && (
            <p className="text-lg leading-relaxed text-[var(--fg)]/90 sm:text-xl">
              {portfolio.bio}
            </p>
          )}

          {portfolio.skills.length > 0 && (
            <div className="space-y-6">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
                {messages.portfolio.skillsTitle}
              </h3>
              <div className="grid gap-6 sm:grid-cols-2">
                {Object.entries(groupedSkills).map(([groupName, skills]) => (
                  <div
                    key={groupName}
                    className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)] p-5"
                  >
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                      {groupName}
                    </p>
                    <ul className="mt-4 space-y-3.5">
                      {skills.map((skill) => (
                        <li key={skill.id} className="space-y-1.5">
                          <div className="flex items-baseline justify-between gap-2 text-sm">
                            <span className="font-medium text-[var(--fg)]">
                              {skill.name}
                            </span>
                            {skill.level !== null && (
                              <span className="font-mono text-xs tabular-nums text-[var(--fg-muted)]">
                                {skill.level}%
                              </span>
                            )}
                          </div>
                          {skill.level !== null && (
                            <div
                              aria-hidden="true"
                              className="h-1 w-full overflow-hidden rounded-[2px] bg-[var(--border)]"
                            >
                              <div
                                className="h-full rounded-[2px] bg-[var(--accent)]"
                                style={{
                                  width: `${Math.max(0, Math.min(100, skill.level))}%`,
                                }}
                              />
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </ScrollReveal>
      </div>
    </section>
  );
}
