'use client';

import { useQuery } from '@tanstack/react-query';
import {
  ArrowUpRight,
  Briefcase,
  FolderKanban,
  Layers,
  Palette,
  Search,
  UserCircle,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  fetchAnalyticsSummary,
  fetchTopProjects,
  type AnalyticsRange,
} from '@/lib/analytics';
import { fetchMe } from '@/lib/auth';
import messages from '@/messages/en.json';

const QUICK_LINKS = [
  {
    href: '/dashboard/profile',
    title: 'Profile & Hero',
    description: 'Edit your name, headline, bio, avatar, and showreel.',
    icon: UserCircle,
  },
  {
    href: '/dashboard/projects',
    title: 'Projects & Media',
    description: 'Add work, upload cover images, galleries, and before/afters.',
    icon: FolderKanban,
  },
  {
    href: '/dashboard/services',
    title: 'Services & Pricing',
    description: 'List your offerings, starting rates, and packages.',
    icon: Briefcase,
  },
  {
    href: '/dashboard/appearance',
    title: 'Theme & Presets',
    description: 'Switch themes, pick accent colors, or load starter content.',
    icon: Palette,
  },
  {
    href: '/dashboard/sections',
    title: 'Page Sections',
    description: 'Show, hide, reorder, and rename homepage sections.',
    icon: Layers,
  },
  {
    href: '/dashboard/settings',
    title: 'SEO & Metadata',
    description: 'Customize your Google search title and description.',
    icon: Search,
  },
];

export default function DashboardPage() {
  const [range, setRange] = useState<AnalyticsRange>('30d');
  const t = messages.dashboard;

  const { data: me } = useQuery({
    queryKey: ['me'],
    queryFn: fetchMe,
  });

  const { data: summary, isLoading: isSummaryLoading } = useQuery({
    queryKey: ['analytics', 'summary', range],
    queryFn: () => fetchAnalyticsSummary(range),
    enabled: Boolean(me?.portfolio),
  });

  const { data: topProjects = [] } = useQuery({
    queryKey: ['analytics', 'top-projects', range],
    queryFn: () => fetchTopProjects(range),
    enabled: Boolean(me?.portfolio),
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-zinc-400">
            {t.title}
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-zinc-50">
            {t.welcome}, {me?.user.name}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {(['7d', '30d', '90d'] as const).map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={range === r}
              onClick={() => setRange(r)}
              className={`min-h-[40px] rounded-md border px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                range === r
                  ? 'border-amber-400 bg-amber-400/10 text-amber-300'
                  : 'border-zinc-800 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {isSummaryLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : (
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
              className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-5"
            >
              <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                {stat.label}
              </p>
              <p className="mt-2 text-3xl font-semibold tabular-nums text-zinc-50">
                {stat.value.toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}

      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
          Quick Edit by Section
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col justify-between rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 transition-colors hover:border-amber-400/50 hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <div className="flex items-start justify-between gap-3">
                  <Icon
                    className="h-5 w-5 text-amber-400"
                    aria-hidden="true"
                  />
                  <ArrowUpRight
                    className="h-4 w-4 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-300"
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-3">
                  <p className="text-sm font-semibold text-zinc-100">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                    {item.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-6">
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
                <span className="font-mono text-xs tabular-nums text-zinc-400">
                  {item.views} {t.viewsLabel}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
