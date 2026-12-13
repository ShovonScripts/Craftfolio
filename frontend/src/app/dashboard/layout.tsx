'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  Layers,
  LogOut,
  Mail,
  Menu,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import { fetchMe, logout } from '@/lib/auth';
import { publishPortfolio, unpublishPortfolio } from '@/lib/portfolio';
import messages from '@/messages/en.json';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);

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

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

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
    onSuccess: async (updated) => {
      await queryClient.invalidateQueries({ queryKey: ['me'] });
      toast(
        updated.is_published
          ? messages.dashboard.publishSuccess
          : messages.dashboard.unpublishSuccess,
        'success',
      );
    },
    onError: (err) => {
      toast(
        err instanceof Error ? err.message : 'Failed to update publish status',
        'error',
      );
    },
  });

  if (isLoading || !data) {
    return (
      <div className="min-h-screen bg-zinc-950 p-6 text-zinc-100">
        <div className="mx-auto max-w-5xl space-y-6">
          <Skeleton className="h-12 w-64" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  const t = messages.dashboard;
  const isPublished = Boolean(data.portfolio?.is_published);

  const navLinks = [
    { href: '/dashboard', label: t.navOverview, icon: LayoutDashboard },
    {
      href: '/dashboard/portfolio',
      label: t.navPortfolio,
      icon: Layers,
    },
    { href: '/dashboard/projects', label: t.navProjects, icon: FolderKanban },
    { href: '/dashboard/messages', label: t.navMessages, icon: Mail },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-center justify-between px-2 pb-6">
          <div>
            <p className="text-sm font-semibold tracking-tight text-zinc-100">
              {messages.common.appName}
            </p>
            <p className="text-xs text-zinc-400">
              {data.portfolio?.display_name ?? data.user.name}
            </p>
          </div>
          {data.portfolio && (
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                isPublished
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-zinc-800 text-zinc-400'
              }`}
            >
              {isPublished ? t.publishedBadge : t.draftBadge}
            </span>
          )}
        </div>

        <nav aria-label="Dashboard" className="space-y-1">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-zinc-800 text-amber-300'
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-zinc-800 pt-4">
        {data.portfolio && (
          <button
            type="button"
            onClick={() => publishMutation.mutate(!isPublished)}
            disabled={publishMutation.isPending}
            className={`min-h-[44px] w-full rounded-lg px-3 text-sm font-semibold transition-colors ${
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
          className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-zinc-800 px-3 text-sm font-medium text-zinc-300 hover:bg-zinc-900"
        >
          <ExternalLink className="h-4 w-4" />
          {t.viewSite}
        </Link>

        <button
          type="button"
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-zinc-800 px-3 text-sm font-medium text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
        >
          <LogOut className="h-4 w-4" />
          {t.signOut}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 lg:flex">
      {/* Mobile header */}
      <header className="flex items-center justify-between border-b border-zinc-800 bg-zinc-950 px-4 py-3 lg:hidden">
        <span className="text-sm font-semibold text-zinc-100">
          {messages.common.appName}
        </span>
        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((o) => !o)}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-zinc-800 text-zinc-200"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </header>

      {mobileOpen && (
        <div className="border-b border-zinc-800 bg-zinc-950 lg:hidden">
          {sidebarContent}
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-zinc-800 bg-zinc-950 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
