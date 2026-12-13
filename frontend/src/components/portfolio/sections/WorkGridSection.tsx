import { ArrowUpRight } from 'lucide-react';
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
            className="group inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg-elevated)] px-4 text-sm font-medium text-[var(--fg)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <span>{messages.portfolio.viewAllWork}</span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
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
                <ProjectCard project={project} index={idx} />
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
