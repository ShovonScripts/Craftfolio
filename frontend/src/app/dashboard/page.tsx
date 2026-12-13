'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { fetchMe, logout } from '@/lib/auth';
import { publishPortfolio, unpublishPortfolio } from '@/lib/portfolio';
import messages from '@/messages/en.json';

export default function DashboardPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['me'],
    queryFn: fetchMe,
    retry: false,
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
    <div className="min-h-screen bg-zinc-950 px-6 py-8 text-zinc-100">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-6">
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
    </div>
  );
}
