'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { fetchMe, logout } from '@/lib/auth';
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

  if (isLoading || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-sm text-zinc-400">
        {messages.common.loading}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 px-6 py-8 text-zinc-100">
      <div className="mx-auto flex max-w-5xl items-center justify-between border-b border-zinc-800 pb-6">
        <div>
          <p className="text-xs uppercase tracking-wider text-zinc-400">
            {messages.dashboard.title}
          </p>
          <h1 className="mt-1 text-2xl font-semibold">
            {messages.dashboard.welcome}, {data.user.name}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/portfolio"
            className="inline-flex min-h-[44px] items-center rounded-lg border border-zinc-700 px-4 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:bg-zinc-900"
          >
            {messages.dashboard.navPortfolio}
          </Link>
          <button
            type="button"
            onClick={() => logoutMutation.mutate()}
            disabled={logoutMutation.isPending}
            className="min-h-[44px] rounded-lg border border-zinc-700 px-4 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            {messages.dashboard.signOut}
          </button>
        </div>
      </div>
    </div>
  );
}
