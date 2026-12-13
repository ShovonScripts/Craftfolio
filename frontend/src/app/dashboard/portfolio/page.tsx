'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { fetchMe } from '@/lib/auth';
import { fetchSections, updateSections } from '@/lib/portfolio';
import messages from '@/messages/en.json';
import type { SectionItem } from '@/types/api';

const SECTION_LABELS: Record<string, string> = {
  hero: 'Hero',
  showreel: 'Showreel',
  featured: 'Featured Work',
  work: 'All Work',
  about: 'About',
  services: 'Services',
  testimonials: 'Testimonials',
  clients: 'Clients',
  contact: 'Contact',
};

export default function DashboardPortfolioPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const t = messages.sectionsBuilder;

  const [items, setItems] = useState<SectionItem[]>([]);
  const [expandedType, setExpandedType] = useState<string | null>(null);

  const { isError: isMeError } = useQuery({
    queryKey: ['me'],
    queryFn: fetchMe,
    retry: false,
  });

  const { data: fetchedSections, isLoading } = useQuery({
    queryKey: ['portfolio', 'sections'],
    queryFn: fetchSections,
  });

  useEffect(() => {
    if (isMeError) {
      router.replace('/login');
    }
  }, [isMeError, router]);

  useEffect(() => {
    if (fetchedSections) {
      setItems(fetchedSections);
    }
  }, [fetchedSections]);

  const saveMutation = useMutation({
    mutationFn: (sections: SectionItem[]) =>
      updateSections(
        sections.map((section, idx) => ({ ...section, position: idx })),
      ),
    onSuccess: (updated) => {
      setItems(updated);
      queryClient.setQueryData(['portfolio', 'sections'], updated);
    },
  });

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    setItems(next.map((item, idx) => ({ ...item, position: idx })));
  };

  const toggleVisible = (index: number) => {
    setItems((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, is_visible: !item.is_visible } : item,
      ),
    );
  };

  const updateContentField = (
    index: number,
    key: 'heading' | 'subheading',
    value: string,
  ) => {
    setItems((prev) =>
      prev.map((item, idx) =>
        idx === index
          ? {
              ...item,
              content: { ...item.content, [key]: value },
            }
          : item,
      ),
    );
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-sm text-zinc-400">
        {messages.common.loading}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 px-4 py-8 text-zinc-100 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-6">
          <div>
            <Link
              href="/dashboard"
              className="text-xs font-medium text-zinc-400 hover:text-zinc-200"
            >
              ← {messages.dashboard.title}
            </Link>
            <h1 className="mt-1 text-2xl font-semibold text-zinc-50">
              {t.title}
            </h1>
            <p className="mt-1 text-sm text-zinc-400">{t.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => saveMutation.mutate(items)}
            disabled={saveMutation.isPending}
            className="min-h-[44px] rounded-lg bg-amber-400 px-5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300 disabled:opacity-60"
          >
            {saveMutation.isPending ? t.saving : t.saveOrder}
          </button>
        </div>

        {saveMutation.isSuccess && (
          <div
            role="status"
            className="mt-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300"
          >
            {t.saved}
          </div>
        )}

        <ul className="mt-6 space-y-3">
          {items.map((section, index) => {
            const isExpanded = expandedType === section.type;
            const label = SECTION_LABELS[section.type] ?? section.type;
            const headingValue =
              typeof section.content?.heading === 'string'
                ? section.content.heading
                : '';
            const subheadingValue =
              typeof section.content?.subheading === 'string'
                ? section.content.subheading
                : '';

            return (
              <li
                key={section.type}
                className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedType(isExpanded ? null : section.type)
                    }
                    className="flex min-h-[44px] flex-1 items-center gap-3 text-left"
                  >
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-zinc-800 text-xs font-mono text-zinc-400">
                      {index + 1}
                    </span>
                    <span className="font-medium text-zinc-100">{label}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`${t.moveUp}: ${label}`}
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-zinc-800 text-zinc-300 hover:bg-zinc-800 disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`${t.moveDown}: ${label}`}
                      disabled={index === items.length - 1}
                      onClick={() => move(index, 1)}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-zinc-800 text-zinc-300 hover:bg-zinc-800 disabled:opacity-30"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleVisible(index)}
                      className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium ${
                        section.is_visible
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                          : 'border-zinc-700 bg-zinc-900 text-zinc-400'
                      }`}
                    >
                      {section.is_visible ? (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          {t.visible}
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          {t.hidden}
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-4 grid gap-4 border-t border-zinc-800 pt-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`heading-${section.type}`}
                        className="block text-xs font-medium text-zinc-400"
                      >
                        {t.headingLabel}
                      </label>
                      <input
                        id={`heading-${section.type}`}
                        type="text"
                        value={headingValue}
                        placeholder={t.headingPlaceholder}
                        onChange={(e) =>
                          updateContentField(index, 'heading', e.target.value)
                        }
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`subheading-${section.type}`}
                        className="block text-xs font-medium text-zinc-400"
                      >
                        {t.subheadingLabel}
                      </label>
                      <input
                        id={`subheading-${section.type}`}
                        type="text"
                        value={subheadingValue}
                        placeholder={t.subheadingPlaceholder}
                        onChange={(e) =>
                          updateContentField(
                            index,
                            'subheading',
                            e.target.value,
                          )
                        }
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
