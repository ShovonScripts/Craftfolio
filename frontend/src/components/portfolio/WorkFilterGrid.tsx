'use client';

import { useMemo, useState } from 'react';
import { ProjectCard } from '@/components/portfolio/project/ProjectCard';
import messages from '@/messages/en.json';
import type { Category, Project } from '@/types/api';

interface WorkFilterGridProps {
  projects: Project[];
  categories: Category[];
}

export function WorkFilterGrid({ projects, categories }: WorkFilterGridProps) {
  const t = messages.portfolio;
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');

  const types = useMemo(
    () => Array.from(new Set(projects.map((p) => p.type))),
    [projects],
  );

  const filtered = useMemo(() => {
    return projects.filter((project) => {
      if (
        selectedCategory !== 'all' &&
        project.category?.slug !== selectedCategory
      ) {
        return false;
      }
      if (selectedType !== 'all' && project.type !== selectedType) {
        return false;
      }
      return true;
    });
  }, [projects, selectedCategory, selectedType]);

  return (
    <div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Category filter">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`min-h-[44px] rounded-full border px-4 text-sm font-medium transition-colors ${
              selectedCategory === 'all'
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)] hover:text-[var(--fg)]'
            }`}
          >
            {t.allCategories}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`min-h-[44px] rounded-full border px-4 text-sm font-medium transition-colors ${
                selectedCategory === cat.slug
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                  : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)] hover:text-[var(--fg)]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {types.length > 1 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Format filter">
            <button
              type="button"
              onClick={() => setSelectedType('all')}
              className={`min-h-[44px] rounded-lg border px-3.5 text-xs font-medium uppercase tracking-wider transition-colors ${
                selectedType === 'all'
                  ? 'border-[var(--accent)] text-[var(--accent)]'
                  : 'border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)]'
              }`}
            >
              {t.allTypes}
            </button>
            {types.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                className={`min-h-[44px] rounded-lg border px-3.5 text-xs font-medium uppercase tracking-wider transition-colors ${
                  selectedType === type
                    ? 'border-[var(--accent)] text-[var(--accent)]'
                    : 'border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)]'
                }`}
              >
                {type.replace('_', ' ')}
              </button>
            ))}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <p className="mt-12 text-sm text-[var(--fg-muted)]">{t.noProjects}</p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard key={project.ulid} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
