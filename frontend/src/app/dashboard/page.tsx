'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  fetchAnalyticsSummary,
  fetchTopProjects,
  type AnalyticsRange,
} from '@/lib/analytics';
import { fetchMe, logout } from '@/lib/auth';
import { publishPortfolio, unpublishPortfolio } from '@/lib/portfolio';
import messages from '@/messages/en.json';

export default function DashboardPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [range, setRange] = useState<AnalyticsRange>('30d');

  const { data, isLoading, isError } = useQuery({
    queryKey: ['me'],
    queryFn: fetchMe,
    retry: false,
  });

  const { data: summary } = useQuery({
    queryKey: ['analytics', 'summary', range],
    queryFn: () => fetchAnalyticsSummary(range),
    enabled: Boolean(data?.portfolio),
  });

  const { data: topProjects = [] } = useQuery({
    queryKey: ['analytics', 'top-projects', range],
    queryFn: () => fetchTopProjects(range),
    enabled: Boolean(data?.portfolio),
  });

  useEffect(() => {
    if (isError) {
      router.replace('/login');
    }
  }, [isError, router]);

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.clear();
      router.replace('/login');
    },
  });

  const publishMutation = useMutation({
    mutationFn: (shouldPublish: boolean) =>
      shouldPublish ? publishPortfolio() : unpublishPortfolio(),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['me'] });
    },
  });

  if (isLoading || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-sm text-zinc-400">
        {messages.common.loading}
      </div>
    );
  }

  const isPublished = Boolean(data.portfolio?.is_published);
  const t = messages.dashboard;

  return (
    <div className="min-h-screen bg-zinc-950 px-4 py-8 text-zinc-100 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-6">
          <div>
            <div className="flex items-center gap-2.5">
              <p className="text-xs uppercase tracking-wider text-zinc-400">
                {t.title}
              </p>
              {data.portfolio && (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    isPublished
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  {isPublished ? t.publishedBadge : t.draftBadge}
                </span>
              )}
            </div>
            <h1 className="mt-1 text-2xl font-semibold">
              {t.welcome}, {data.user.name}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {data.portfolio && (
              <button
                type="button"
                onClick={() => publishMutation.mutate(!isPublished)}
                disabled={publishMutation.isPending}
                className={`min-h-[44px] rounded-lg px-4 text-sm font-semibold transition-colors ${
                  isPublished
                    ? 'border border-zinc-700 text-zinc-200 hover:bg-zinc-900'
                    : 'bg-amber-400 text-zinc-950 hover:bg-amber-300'
                }`}
              >
                {isPublished ? t.unpublish : t.publish}
              </button>
            )}
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-zinc-700 px-4 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:bg-zinc-900"
            >
              {t.viewSite}
            </Link>
            <Link
              href="/dashboard/portfolio"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-zinc-700 px-4 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:bg-zinc-900"
            >
              {t.navPortfolio}
            </Link>
            <button
              type="button"
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
              className="min-h-[44px] rounded-lg border border-zinc-700 px-4 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              {t.signOut}
            </button>
          </div>
        </div>

        {data.portfolio && (
          <section className="mt-8 space-y-6">
            <div className="flex items-center justify-end gap-2">
              {(['7d', '30d', '90d'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`min-h-[36px] rounded-lg border px-3 text-xs font-medium ${
                    range === r
                      ? 'border-amber-400 bg-amber-400/10 text-amber-300'
                      : 'border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: t.pageViews, value: summary?.totals.page_views ?? 0 },
                {
                  label: t.projectViews,
                  value: summary?.totals.project_views ?? 0,
                },
                {
                  label: t.uniqueVisitors,
                  value: summary?.totals.unique_visitors ?? 0,
                },
                {
                  label: t.unreadMessages,
                  value: summary?.unread_messages ?? 0,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5"
                >
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-zinc-50">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6">
              <h2 className="text-base font-semibold text-zinc-100">
                {t.topProjects}
              </h2>
              {topProjects.length === 0 ? (
                <p className="mt-3 text-sm text-zinc-400">{t.noTopProjects}</p>
              ) : (
                <ul className="mt-4 divide-y divide-zinc-800">
                  {topProjects.map((item) => (
                    <li
                      key={item.ulid}
                      className="flex items-center justify-between py-3 text-sm"
                    >
                      <Link
                        href={`/work/${item.slug}`}
                        className="font-medium text-zinc-200 hover:text-amber-300"
                      >
                        {item.title}
                      </Link>
                      <span className="font-mono text-xs text-zinc-400">
                        {item.views} {t.viewsLabel}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
