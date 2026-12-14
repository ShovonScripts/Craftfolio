'use client';

import { Search } from 'lucide-react';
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
  const [searchQuery, setSearchQuery] = useState<string>('');

  const types = useMemo(
    () => Array.from(new Set(projects.map((p) => p.type))),
    [projects],
  );

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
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
      if (query) {
        const haystack = [
          project.title,
          project.summary,
          project.client_name,
          project.role,
          project.category?.name,
          ...project.tools,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [projects, selectedCategory, selectedType, searchQuery]);

  return (
    <div>
      <div className="mt-6 max-w-md">
        <label htmlFor="work-search" className="sr-only">
          {t.searchProjectsPlaceholder}
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]"
            aria-hidden="true"
          />
          <input
            id="work-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchProjectsPlaceholder}
            className="min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg-elevated)] pl-10 pr-4 text-sm text-[var(--fg)] placeholder:text-[var(--fg-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Category filter">
          <button
            type="button"
            aria-pressed={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`min-h-[44px] rounded-[var(--radius-sm)] border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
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
              aria-pressed={selectedCategory === cat.slug}
              onClick={() => setSelectedCategory(cat.slug)}
              className={`min-h-[44px] rounded-[var(--radius-sm)] border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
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
              aria-pressed={selectedType === 'all'}
              onClick={() => setSelectedType('all')}
              className={`min-h-[44px] rounded-[var(--radius-sm)] border px-3.5 text-xs font-medium uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                selectedType === 'all'
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                  : 'border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)]'
              }`}
            >
              {t.allTypes}
            </button>
            {types.map((type) => (
              <button
                key={type}
                type="button"
                aria-pressed={selectedType === type}
                onClick={() => setSelectedType(type)}
                className={`min-h-[44px] rounded-[var(--radius-sm)] border px-3.5 text-xs font-medium uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                  selectedType === type
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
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
          {filtered.map((project, idx) => (
            <ProjectCard
              key={project.ulid}
              project={project}
              index={idx}
              headingLevel="h2"
            />
          ))}
        </div>
      )}
    </div>
  );
}
