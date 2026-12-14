'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ExternalLink, ShieldCheck, Trash2, Upload } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  DashboardPageHeader,
  MediaSpecHint,
} from '@/components/dashboard/SectionShell';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import { updatePassword } from '@/lib/auth';
import { uploadMediaFile } from '@/lib/media';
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
  const [faviconUrl, setFaviconUrl] = useState('');
  const [uploadingFavicon, setUploadingFavicon] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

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
    setFaviconUrl(
      typeof portfolio.seo?.favicon_url === 'string'
        ? portfolio.seo.favicon_url
        : '',
    );
  }, [portfolio]);

  const saveMutation = useMutation({
    mutationFn: () =>
      updateOwnerPortfolio({
        seo: {
          ...(portfolio?.seo ?? {}),
          title: seoTitle.trim(),
          description: seoDescription.trim(),
          favicon_url: faviconUrl.trim() || null,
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

  const handleFaviconUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFavicon(true);
    try {
      const asset = await uploadMediaFile(file, 'Site favicon');
      setFaviconUrl(asset.urls.thumb ?? asset.urls.original);
      toast('Favicon uploaded. Click Save SEO to apply.', 'info');
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Failed to upload favicon',
        'error',
      );
    } finally {
      setUploadingFavicon(false);
      e.target.value = '';
    }
  };

  const passwordMutation = useMutation({
    mutationFn: updatePassword,
    onSuccess: (res) => {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast(res.message || 'Password updated successfully.', 'success');
    },
    onError: (err) => {
      toast(
        err instanceof Error ? err.message : 'Unable to update password',
        'error',
      );
    },
  });

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    saveMutation.mutate();
  };

  const handlePasswordSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;
    if (newPassword !== confirmPassword) {
      toast('New password and confirmation do not match.', 'error');
      return;
    }
    passwordMutation.mutate({
      current_password: currentPassword,
      password: newPassword,
      password_confirmation: confirmPassword,
    });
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
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        <DashboardPageHeader
          title="SEO & Security"
          description="Control how your portfolio appears on Google search and manage your account password."
          action={
            <button
              type="submit"
              disabled={saveMutation.isPending}
              className="min-h-[44px] rounded-md bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-fg)] transition-all hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:opacity-60"
            >
              {saveMutation.isPending ? 'Saving...' : 'Save SEO'}
            </button>
          }
        />

      <section className="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
        <div>
          <label htmlFor="seo-title" className="block text-xs text-[var(--fg-muted)]">
            Search Title
          </label>
          <input
            id="seo-title"
            maxLength={120}
            value={seoTitle}
            onChange={(e) => setSeoTitle(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          />
          <p className="mt-1 font-mono text-[11px] text-[var(--fg-muted)]">
            {seoTitle.length} / 60 recommended characters
          </p>
        </div>

        <div>
          <label htmlFor="seo-desc" className="block text-xs text-[var(--fg-muted)]">
            Meta Description
          </label>
          <textarea
            id="seo-desc"
            rows={3}
            maxLength={320}
            value={seoDescription}
            onChange={(e) => setSeoDescription(e.target.value)}
            className="mt-1 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          />
          <p className="mt-1 font-mono text-[11px] text-[var(--fg-muted)]">
            {seoDescription.length} / 160 recommended characters
          </p>
        </div>

        <div className="border-t border-[var(--border)] pt-4">
          <p className="text-xs font-medium text-[var(--fg-muted)]">
            Site Favicon
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--bg)]">
              {faviconUrl ? (
                <Image
                  src={faviconUrl}
                  alt="Site favicon preview"
                  width={32}
                  height={32}
                  className="h-8 w-8 rounded object-contain"
                />
              ) : (
                <span className="font-mono text-[11px] text-[var(--fg-muted)]">
                  32px
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--accent)] focus-within:ring-2 focus-within:ring-[var(--accent)]">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {uploadingFavicon ? 'Uploading...' : 'Upload favicon'}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleFaviconUpload}
                  disabled={uploadingFavicon}
                  className="sr-only"
                />
              </label>
              {faviconUrl && (
                <button
                  type="button"
                  onClick={() => setFaviconUrl('')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[var(--border)] px-3 text-xs font-medium text-[var(--fg-muted)] transition-colors hover:border-red-500/50 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              )}
            </div>
          </div>
          <MediaSpecHint
            purpose="Shown in browser tabs, bookmarks, and mobile home-screen shortcuts."
            dimensions="1:1 square · 512 × 512 px or 64 × 64 px PNG recommended"
            formats="PNG, JPG, WebP, GIF · max 50 MB"
          />
        </div>
      </section>

      <section className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--fg-muted)]">
            Search Preview
          </p>
          <a
            href="/opengraph-image"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
          >
            Preview auto-generated OG image
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
        <div className="mt-3 rounded-md border border-[var(--border)] bg-[var(--bg)] p-4">
          <p className="font-mono text-xs text-[var(--fg-muted)]">
            {process.env.NEXT_PUBLIC_SITE_URL ?? 'https://yourdomain.com'}
          </p>
          <p className="mt-1 text-base font-medium text-sky-500">
            {seoTitle || portfolio?.display_name}
          </p>
          <p className="mt-1 line-clamp-2 text-xs text-[var(--fg-muted)]">
            {seoDescription || portfolio?.bio || 'Portfolio showcase.'}
          </p>
        </div>
      </section>
      </form>

      <form
        onSubmit={handlePasswordSubmit}
        className="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck
              className="h-5 w-5 text-[var(--accent)]"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-base font-semibold text-[var(--fg)]">
                Account Security
              </h2>
              <p className="text-xs text-[var(--fg-muted)]">
                Update your admin login password (minimum 8 characters).
              </p>
            </div>
          </div>
          <button
            type="submit"
            disabled={passwordMutation.isPending}
            className="min-h-[40px] rounded-md bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--accent-fg)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:opacity-60"
          >
            {passwordMutation.isPending ? 'Updating...' : 'Update password'}
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="sec-curr"
              className="block text-xs text-[var(--fg-muted)]"
            >
              Current Password
            </label>
            <input
              id="sec-curr"
              type="password"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            />
          </div>
          <div>
            <label
              htmlFor="sec-new"
              className="block text-xs text-[var(--fg-muted)]"
            >
              New Password
            </label>
            <input
              id="sec-new"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            />
          </div>
          <div>
            <label
              htmlFor="sec-confirm"
              className="block text-xs text-[var(--fg-muted)]"
            >
              Confirm New Password
            </label>
            <input
              id="sec-confirm"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            />
          </div>
        </div>
      </form>
    </div>
  );
}
