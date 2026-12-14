'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BookOpen,
  Briefcase,
  Building2,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  Layers,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Palette,
  Search,
  Share2,
  UserCircle,
  Wrench,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { SoundProvider } from '@/components/portfolio/SoundProvider';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import { fetchAnalyticsSummary } from '@/lib/analytics';
import { fetchMe, logout } from '@/lib/auth';
import {
  fetchOwnerPortfolio,
  publishPortfolio,
  unpublishPortfolio,
} from '@/lib/portfolio';
import {
  applyDocumentTheme,
  resolveThemePresentation,
} from '@/lib/themeTokens';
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

  const { data: summary } = useQuery({
    queryKey: ['analytics', 'summary', '30d'],
    queryFn: () => fetchAnalyticsSummary('30d'),
    enabled: Boolean(data?.portfolio),
  });

  const { data: ownerPortfolio } = useQuery({
    queryKey: ['portfolio'],
    queryFn: fetchOwnerPortfolio,
    enabled: Boolean(data?.portfolio),
  });

  const presentation = useMemo(
    () =>
      resolveThemePresentation(
        ownerPortfolio?.theme?.key ?? data?.portfolio?.theme,
        ownerPortfolio?.theme?.config,
        ownerPortfolio?.settings,
      ),
    [
      ownerPortfolio?.theme?.key,
      ownerPortfolio?.theme?.config,
      ownerPortfolio?.settings,
      data?.portfolio?.theme,
    ],
  );

  useEffect(() => {
    applyDocumentTheme(presentation);
  }, [presentation]);

  useEffect(() => {
    if (isError) {
      router.replace('/login');
    }
  }, [isError, router]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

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
      <div
        data-theme={presentation.themeKey}
        style={presentation.style}
        className="min-h-screen bg-[var(--bg)] p-6 text-[var(--fg)]"
      >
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
  const unreadCount = summary?.unread_messages ?? 0;

  const navGroups = [
    {
      label: t.groupStudio,
      items: [
        { href: '/dashboard', label: t.navOverview, icon: LayoutDashboard },
        {
          href: '/dashboard/messages',
          label: t.navMessages,
          icon: Mail,
          badge: unreadCount > 0 ? unreadCount : undefined,
        },
      ],
    },
    {
      label: t.groupContent,
      items: [
        { href: '/dashboard/profile', label: t.navProfile, icon: UserCircle },
        { href: '/dashboard/projects', label: t.navProjects, icon: FolderKanban },
        { href: '/dashboard/services', label: t.navServices, icon: Briefcase },
        { href: '/dashboard/skills', label: t.navSkills, icon: Wrench },
        {
          href: '/dashboard/testimonials',
          label: t.navTestimonials,
          icon: MessageSquareQuote,
        },
        { href: '/dashboard/clients', label: t.navClients, icon: Building2 },
        { href: '/dashboard/social', label: t.navSocial, icon: Share2 },
      ],
    },
    {
      label: t.groupDesign,
      items: [
        { href: '/dashboard/appearance', label: t.navAppearance, icon: Palette },
        { href: '/dashboard/sections', label: t.navSections, icon: Layers },
      ],
    },
    {
      label: t.groupSettings,
      items: [
        { href: '/dashboard/settings', label: t.navSettings, icon: Search },
        { href: '/dashboard/manual', label: t.navManual, icon: BookOpen },
      ],
    },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between overflow-y-auto p-4">
      <div>
        <div className="flex items-center justify-between gap-2 px-2 pb-5">
          <div className="min-w-0">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
              {messages.common.appName}
            </p>
            <p className="mt-0.5 truncate text-sm font-medium text-[var(--fg)]">
              {data.portfolio?.display_name ?? data.user.name}
            </p>
          </div>
          {data.portfolio && (
            <span
              className={`shrink-0 rounded px-2 py-0.5 text-[11px] font-medium ${
                isPublished
                  ? 'border border-emerald-500/35 bg-emerald-500/15 text-emerald-500'
                  : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)]'
              }`}
            >
              {isPublished ? t.publishedBadge : t.draftBadge}
            </span>
          )}
        </div>

        <nav aria-label="Dashboard" className="space-y-5">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="px-3 pb-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={`flex min-h-[40px] items-center justify-between gap-2 rounded-md border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                        active
                          ? 'border-[var(--accent)]/40 bg-[var(--accent)]/12 text-[var(--accent)]'
                          : 'border-transparent text-[var(--fg-muted)] hover:bg-[var(--bg)]/70 hover:text-[var(--fg)]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {'badge' in item && item.badge !== undefined && (
                        <span className="rounded bg-[var(--accent)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-fg)]">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="mt-6 space-y-2 border-t border-[var(--border)] pt-4">
        {data.portfolio && (
          <button
            type="button"
            onClick={() => publishMutation.mutate(!isPublished)}
            disabled={publishMutation.isPending}
            className={`min-h-[42px] w-full rounded-md px-3 text-sm font-semibold transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:opacity-60 ${
              isPublished
                ? 'border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] hover:border-[var(--accent)]/50'
                : 'bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-90'
            }`}
          >
            {isPublished ? t.unpublish : t.publish}
          </button>
        )}

        <Link
          href="/"
          className="flex min-h-[42px] items-center justify-center gap-2 rounded-md border border-[var(--border)] px-3 text-sm font-medium text-[var(--fg)] transition-colors hover:bg-[var(--bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          {t.viewSite}
        </Link>

        <button
          type="button"
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
          className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md border border-[var(--border)] px-3 text-sm font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--bg)] hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:opacity-60"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          {t.signOut}
        </button>
      </div>
    </div>
  );

  return (
    <SoundProvider settings={ownerPortfolio?.settings}>
      <div
        data-theme={presentation.themeKey}
        style={presentation.style}
        className="min-h-screen bg-[var(--bg)] font-sans text-[var(--fg)] selection:bg-[var(--accent)] selection:text-[var(--accent-fg)] lg:flex"
      >
        <a
          href="#dashboard-main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--accent-fg)]"
        >
          Skip to content
        </a>

        {/* Mobile header */}
        <header className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-3 lg:hidden">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            {messages.common.appName}
          </span>
          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-[var(--border)] text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </header>

        {mobileOpen && (
          <div className="border-b border-[var(--border)] bg-[var(--bg-elevated)] lg:hidden">
            {sidebarContent}
          </div>
        )}

        {/* Desktop sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-[var(--border)] bg-[var(--bg-elevated)] lg:block">
          <div className="sticky top-0 h-screen">{sidebarContent}</div>
        </aside>

      <main
        id="dashboard-main"
        tabIndex={-1}
        className="min-w-0 flex-1 px-4 py-6 focus:outline-none sm:px-6 lg:px-10 lg:py-8"
      >
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
    </SoundProvider>
  );
}
