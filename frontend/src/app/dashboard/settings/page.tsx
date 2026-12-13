'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ExternalLink } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { DashboardPageHeader } from '@/components/dashboard/SectionShell';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import { fetchOwnerPortfolio, updateOwnerPortfolio } from '@/lib/portfolio';

export default function DashboardSettingsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: portfolio, isLoading } = useQuery({
    queryKey: ['portfolio'],
    queryFn: fetchOwnerPortfolio,
  });

  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');

  useEffect(() => {
    if (!portfolio) return;
    setSeoTitle(
      typeof portfolio.seo?.title === 'string'
        ? portfolio.seo.title
        : `${portfolio.display_name} — ${portfolio.headline ?? 'Portfolio'}`,
    );
    setSeoDescription(
      typeof portfolio.seo?.description === 'string'
        ? portfolio.seo.description
        : (portfolio.bio ?? ''),
    );
  }, [portfolio]);

  const saveMutation = useMutation({
    mutationFn: () =>
      updateOwnerPortfolio({
        seo: {
          ...(portfolio?.seo ?? {}),
          title: seoTitle.trim(),
          description: seoDescription.trim(),
        },
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['portfolio'] });
      toast('SEO settings saved.', 'success');
    },
    onError: (err) => {
      toast(
        err instanceof Error ? err.message : 'Unable to save SEO settings',
        'error',
      );
    },
  });

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    saveMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-56" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <DashboardPageHeader
        title="SEO & Metadata"
        description="Control how your portfolio appears on Google search and social media shares."
        action={
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="min-h-[44px] rounded-md bg-amber-400 px-5 text-sm font-semibold text-zinc-950 transition-all hover:bg-amber-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:opacity-60"
          >
            {saveMutation.isPending ? 'Saving...' : 'Save SEO'}
          </button>
        }
      />

      <section className="space-y-4 rounded-lg border border-zinc-800 bg-zinc-900/60 p-5">
        <div>
          <label htmlFor="seo-title" className="block text-xs text-zinc-400">
            Search Title
          </label>
          <input
            id="seo-title"
            maxLength={120}
            value={seoTitle}
            onChange={(e) => setSeoTitle(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          />
          <p className="mt-1 font-mono text-[11px] text-zinc-500">
            {seoTitle.length} / 60 recommended characters
          </p>
        </div>

        <div>
          <label htmlFor="seo-desc" className="block text-xs text-zinc-400">
            Meta Description
          </label>
          <textarea
            id="seo-desc"
            rows={3}
            maxLength={320}
            value={seoDescription}
            onChange={(e) => setSeoDescription(e.target.value)}
            className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-950 p-3 text-sm text-zinc-100 focus-visible:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          />
          <p className="mt-1 font-mono text-[11px] text-zinc-500">
            {seoDescription.length} / 160 recommended characters
          </p>
        </div>
      </section>

      <section className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Search Preview
          </p>
          <a
            href="/opengraph-image"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-amber-300 hover:underline"
          >
            Preview auto-generated OG image
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
        <div className="mt-3 rounded-md border border-zinc-800 bg-zinc-950 p-4">
          <p className="font-mono text-xs text-zinc-500">
            {process.env.NEXT_PUBLIC_SITE_URL ?? 'https://yourdomain.com'}
          </p>
          <p className="mt-1 text-base font-medium text-sky-400">
            {seoTitle || portfolio?.display_name}
          </p>
          <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
            {seoDescription || portfolio?.bio || 'Portfolio showcase.'}
          </p>
        </div>
      </section>
    </form>
  );
}
