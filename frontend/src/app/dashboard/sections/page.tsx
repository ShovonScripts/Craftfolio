'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, EyeOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  DashboardPageHeader,
  ReorderButtons,
} from '@/components/dashboard/SectionShell';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import { fetchSections, updateSections } from '@/lib/portfolio';
import messages from '@/messages/en.json';
import type { SectionItem } from '@/types/api';

const SECTION_LABELS: Record<string, string> = {
  hero: 'Hero Banner',
  showreel: 'Showreel Video',
  featured: 'Featured Work',
  work: 'All Work Grid',
  about: 'About & Skills',
  services: 'Services & Pricing',
  testimonials: 'Client Testimonials',
  clients: 'Clients Strip',
  contact: 'Contact Form',
};

export default function DashboardSectionsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const t = messages.sectionsBuilder;

  const [items, setItems] = useState<SectionItem[]>([]);
  const [expandedType, setExpandedType] = useState<string | null>(null);

  const { data: fetchedSections, isLoading } = useQuery({
    queryKey: ['portfolio', 'sections'],
    queryFn: fetchSections,
  });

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
      toast(t.saved, 'success');
    },
    onError: (err) => {
      toast(
        err instanceof Error ? err.message : 'Unable to save sections',
        'error',
      );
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
      <div className="space-y-4">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Page Sections"
        description="Click a section name to customize its heading, reorder blocks up/down, or hide sections."
        action={
          <button
            type="button"
            onClick={() => saveMutation.mutate(items)}
            disabled={saveMutation.isPending}
            className="min-h-[44px] rounded-md bg-amber-400 px-5 text-sm font-semibold text-zinc-950 transition-all hover:bg-amber-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:opacity-60"
          >
            {saveMutation.isPending ? t.saving : t.saveOrder}
          </button>
        }
      />

      <ul className="space-y-2.5">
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
              className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-4 transition-colors hover:border-zinc-700"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedType(isExpanded ? null : section.type)
                  }
                  className="flex min-h-[40px] flex-1 items-center gap-3 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-zinc-800 font-mono text-xs tabular-nums text-zinc-400">
                    {index + 1}
                  </span>
                  <div>
                    <span className="font-medium text-zinc-100">{label}</span>
                    {headingValue && (
                      <span className="ml-2 text-xs text-zinc-500">
                        — {headingValue}
                      </span>
                    )}
                  </div>
                </button>

                <div className="flex items-center gap-2">
                  <ReorderButtons
                    index={index}
                    total={items.length}
                    label={label}
                    onMove={move}
                  />
                  <button
                    type="button"
                    onClick={() => toggleVisible(index)}
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                      section.is_visible
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                        : 'border-zinc-700 bg-zinc-900 text-zinc-400'
                    }`}
                  >
                    {section.is_visible ? (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.visible}
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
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
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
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
                        updateContentField(index, 'subheading', e.target.value)
                      }
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                    />
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
