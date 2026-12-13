import { ScrollReveal } from '@/components/motion/ScrollReveal';
import { ProjectCard } from '@/components/portfolio/project/ProjectCard';
import messages from '@/messages/en.json';
import type { Project, SectionItem } from '@/types/api';

export function FeaturedWorkSection({
  projects,
  section,
}: {
  projects: Project[];
  section: SectionItem;
}) {
  const featured = projects.filter((p) => p.is_featured);
  if (featured.length === 0) {
    return null;
  }

  const heading =
    typeof section.content?.heading === 'string' && section.content.heading
      ? section.content.heading
      : messages.portfolio.featuredTitle;

  return (
    <section
      id="featured"
      className="border-b border-[var(--border)] px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto max-w-[1440px]">
        <ScrollReveal>
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-4xl">
            {heading}
          </h2>
        </ScrollReveal>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {featured.map((project, idx) => (
            <ScrollReveal key={project.ulid} delay={idx * 0.06}>
              <ProjectCard project={project} />
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
