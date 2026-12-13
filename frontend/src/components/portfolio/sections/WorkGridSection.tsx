import Link from 'next/link';
import { ScrollReveal } from '@/components/motion/ScrollReveal';
import { ProjectCard } from '@/components/portfolio/project/ProjectCard';
import messages from '@/messages/en.json';
import type { Project, SectionItem } from '@/types/api';

export function WorkGridSection({
  projects,
  section,
}: {
  projects: Project[];
  section: SectionItem;
}) {
  const heading =
    typeof section.content?.heading === 'string' && section.content.heading
      ? section.content.heading
      : messages.portfolio.workTitle;

  return (
    <section
      id="work"
      className="border-b border-[var(--border)] px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto max-w-[1440px]">
        <ScrollReveal className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-4xl">
            {heading}
          </h2>
          <Link
            href="/work"
            className="inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--accent)] hover:underline"
          >
            {messages.portfolio.viewAllWork} →
          </Link>
        </ScrollReveal>

        {projects.length === 0 ? (
          <p className="mt-8 text-sm text-[var(--fg-muted)]">
            {messages.portfolio.noProjects}
          </p>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.slice(0, 6).map((project, idx) => (
              <ScrollReveal key={project.ulid} delay={idx * 0.05}>
                <ProjectCard project={project} />
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
