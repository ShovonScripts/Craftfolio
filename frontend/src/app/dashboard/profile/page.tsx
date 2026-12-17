'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ExternalLink, FileText, Trash2, Upload } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  DashboardPageHeader,
  MediaSpecHint,
} from '@/components/dashboard/SectionShell';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import { uploadMediaFile } from '@/lib/media';
import { fetchOwnerPortfolio, updateOwnerPortfolio } from '@/lib/portfolio';
import type { Portfolio } from '@/types/api';

export default function DashboardProfilePage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: portfolio, isLoading } = useQuery({
    queryKey: ['portfolio'],
    queryFn: fetchOwnerPortfolio,
  });

  const [displayName, setDisplayName] = useState('');
  const [headline, setHeadline] = useState('');
  const [location, setLocation] = useState('');
  const [emailPublic, setEmailPublic] = useState('');
  const [phonePublic, setPhonePublic] = useState('');
  const [availability, setAvailability] =
    useState<Portfolio['availability']>('available');
  const [showreelUrl, setShowreelUrl] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUlid, setAvatarUlid] = useState<string | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [showreelMediaUlid, setShowreelMediaUlid] = useState<string | null>(
    null,
  );
  const [whatsapp, setWhatsapp] = useState('');
  const [cvUrl, setCvUrl] = useState<string | null>(null);
  const [cvLabel, setCvLabel] = useState('Download CV');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingReel, setUploadingReel] = useState(false);
  const [uploadingCv, setUploadingCv] = useState(false);

  useEffect(() => {
    if (!portfolio) return;
    setDisplayName(portfolio.display_name);
    setHeadline(portfolio.headline ?? '');
    setLocation(portfolio.location ?? '');
    setEmailPublic(portfolio.email_public ?? '');
    setPhonePublic(portfolio.phone_public ?? '');
    setAvailability(portfolio.availability);
    setShowreelUrl(portfolio.showreel_url ?? '');
    setBio(portfolio.bio ?? '');
    setAvatarUlid(portfolio.avatar?.ulid ?? null);
    setAvatarPreview(
      portfolio.avatar?.urls.md ?? portfolio.avatar?.urls.original ?? null,
    );
    setShowreelMediaUlid(portfolio.showreel_media?.ulid ?? null);
    setWhatsapp(
      typeof portfolio.settings?.whatsapp === 'string'
        ? portfolio.settings.whatsapp
        : '',
    );
    setCvUrl(
      typeof portfolio.settings?.cv_url === 'string'
        ? portfolio.settings.cv_url
        : null,
    );
    setCvLabel(
      typeof portfolio.settings?.cv_label === 'string' &&
        portfolio.settings.cv_label
        ? portfolio.settings.cv_label
        : 'Download CV',
    );
  }, [portfolio]);

  const saveMutation = useMutation({
    mutationFn: () =>
      updateOwnerPortfolio({
        display_name: displayName.trim(),
        headline: headline.trim() || null,
        location: location.trim() || null,
        email_public: emailPublic.trim() || null,
        phone_public: phonePublic.trim() || null,
        availability,
        showreel_url: showreelUrl.trim() || null,
        bio: bio.trim() || null,
        avatar_media_ulid: avatarUlid,
        showreel_media_ulid: showreelMediaUlid,
        settings: {
          ...(portfolio?.settings ?? {}),
          whatsapp: whatsapp.trim() || null,
          cv_url: cvUrl || null,
          cv_label: cvLabel.trim() || 'Download CV',
        },
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['portfolio'] });
      await queryClient.invalidateQueries({ queryKey: ['me'] });
      toast('Profile & hero saved.', 'success');
    },
    onError: (err) => {
      toast(
        err instanceof Error ? err.message : 'Unable to save profile',
        'error',
      );
    },
  });

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const asset = await uploadMediaFile(file, displayName || 'Profile avatar');
      setAvatarUlid(asset.ulid);
      setAvatarPreview(asset.urls.md ?? asset.urls.original);
      toast('Avatar uploaded. Click Save profile to apply.', 'info');
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Failed to upload avatar',
        'error',
      );
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  const handleReelUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingReel(true);
    try {
      const asset = await uploadMediaFile(file, 'Showreel video');
      setShowreelMediaUlid(asset.ulid);
      toast('Showreel video uploaded. Click Save profile to apply.', 'info');
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Failed to upload video',
        'error',
      );
    } finally {
      setUploadingReel(false);
      e.target.value = '';
    }
  };

  const handleCvUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCv(true);
    try {
      const asset = await uploadMediaFile(file, cvLabel || 'Portfolio CV');
      setCvUrl(asset.urls.original);
      toast('PDF uploaded. Click Save profile to apply.', 'info');
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Failed to upload PDF',
        'error',
      );
    } finally {
      setUploadingCv(false);
      e.target.value = '';
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    saveMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <DashboardPageHeader
        title="Profile & Hero"
        description="Your name, headline, bio, contact details, profile photo, and hero showreel."
        action={
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="min-h-[44px] rounded-md bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-fg)] transition-all hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:opacity-60"
          >
            {saveMutation.isPending ? 'Saving...' : 'Save profile'}
          </button>
        }
      />

      <section className="grid gap-6 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-5 sm:grid-cols-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--fg-muted)]">
            Profile Photo / Avatar
          </p>
          <div className="mt-3 flex items-center gap-4">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md border border-[var(--border)] bg-[var(--bg)]">
              {avatarPreview ? (
                <Image
                  src={avatarPreview}
                  alt={displayName || 'Avatar preview'}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center font-mono text-xs text-[var(--fg-muted)]">
                  1:1
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 text-xs font-medium text-[var(--fg)] hover:border-[var(--accent)]/60">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{uploadingAvatar ? 'Uploading...' : 'Upload photo'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleAvatarUpload}
                  disabled={uploadingAvatar}
                  className="sr-only"
                />
              </label>
              {avatarUlid && (
                <button
                  type="button"
                  onClick={() => {
                    setAvatarUlid(null);
                    setAvatarPreview(null);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-md border border-[var(--border)] px-3 text-xs text-[var(--fg-muted)] hover:border-red-500/40 hover:text-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Remove
                </button>
              )}
            </div>
          </div>
          <MediaSpecHint
            purpose="Square portrait shown in your About section and used as the hero video poster."
            dimensions="1:1 square · min 600 × 600 px (1000 × 1000 px recommended)"
            formats="JPG, PNG, WebP, GIF · max 50 MB (auto-resized)"
          />
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--fg-muted)]">
            Hero Background Video (Optional MP4/WebM)
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 text-xs font-medium text-[var(--fg)] hover:border-[var(--accent)]/60">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{uploadingReel ? 'Uploading...' : 'Upload loop'}</span>
              <input
                type="file"
                accept="video/mp4,video/webm"
                onChange={handleReelUpload}
                disabled={uploadingReel}
                className="sr-only"
              />
            </label>
            {showreelMediaUlid && (
              <>
                <span className="font-mono text-xs text-emerald-500">
                  Video attached
                </span>
                <button
                  type="button"
                  onClick={() => setShowreelMediaUlid(null)}
                  className="text-xs text-[var(--fg-muted)] hover:text-red-500"
                >
                  Remove
                </button>
              </>
            )}
          </div>
          <MediaSpecHint
            purpose="Plays as a silent ambient backdrop behind your Hero headline (and Showreel fallback if no embed URL is set)."
            dimensions="16:9 widescreen (1920 × 1080 or 1280 × 720 px) · 3–5s seamless loop, ≤ 5 MB recommended"
            formats="MP4, WebM · max 50 MB"
          />
        </div>
      </section>

      <section className="grid gap-4 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-5 sm:grid-cols-2">
        <div>
          <label htmlFor="prof-name" className="block text-xs text-[var(--fg-muted)]">
            Display Name / Studio
          </label>
          <input
            id="prof-name"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          />
        </div>

        <div>
          <label
            htmlFor="prof-headline"
            className="block text-xs text-[var(--fg-muted)]"
          >
            Hero Headline
          </label>
          <input
            id="prof-headline"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          />
        </div>

        <div>
          <label htmlFor="prof-avail" className="block text-xs text-[var(--fg-muted)]">
            Availability Status
          </label>
          <select
            id="prof-avail"
            value={availability}
            onChange={(e) =>
              setAvailability(e.target.value as Portfolio['availability'])
            }
            className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <option value="available">Available for projects</option>
            <option value="busy">Limited availability</option>
            <option value="closed">Currently booked</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="prof-location"
            className="block text-xs text-[var(--fg-muted)]"
          >
            Location
          </label>
          <input
            id="prof-location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Los Angeles, CA"
            className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          />
        </div>

        <div>
          <label htmlFor="prof-email" className="block text-xs text-[var(--fg-muted)]">
            Public Contact Email
          </label>
          <input
            id="prof-email"
            type="email"
            value={emailPublic}
            onChange={(e) => setEmailPublic(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          />
        </div>

        <div>
          <label htmlFor="prof-phone" className="block text-xs text-[var(--fg-muted)]">
            Public Phone (Optional)
          </label>
          <input
            id="prof-phone"
            value={phonePublic}
            onChange={(e) => setPhonePublic(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          />
        </div>

        <div>
          <label htmlFor="prof-wa" className="block text-xs text-[var(--fg-muted)]">
            WhatsApp Number (Optional, with country code)
          </label>
          <input
            id="prof-wa"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="+8801712345678"
            className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          />
        </div>

        <div>
          <label htmlFor="prof-reel" className="block text-xs text-[var(--fg-muted)]">
            Showreel Embed URL (YouTube or Vimeo)
          </label>
          <input
            id="prof-reel"
            type="url"
            value={showreelUrl}
            onChange={(e) => setShowreelUrl(e.target.value)}
            placeholder="https://vimeo.com/..."
            className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="prof-bio" className="block text-xs text-[var(--fg-muted)]">
            Bio / About Story
          </label>
          <textarea
            id="prof-bio"
            rows={4}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="mt-1 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          />
        </div>
      </section>

      <section className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-[var(--fg-muted)]">
          CV / Resume / Rate Card (Optional PDF)
        </p>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 sm:items-end">
          <div>
            <label
              htmlFor="prof-cv-label"
              className="block text-xs text-[var(--fg-muted)]"
            >
              Download Button Label
            </label>
            <input
              id="prof-cv-label"
              maxLength={60}
              value={cvLabel}
              onChange={(e) => setCvLabel(e.target.value)}
              placeholder="Download CV"
              className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--bg)] px-4 text-xs font-medium text-[var(--fg)] hover:border-[var(--accent)]/60">
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>{uploadingCv ? 'Uploading...' : 'Upload PDF'}</span>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleCvUpload}
                disabled={uploadingCv}
                className="sr-only"
              />
            </label>
            {cvUrl && (
              <>
                <a
                  href={cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
                >
                  View PDF
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => setCvUrl(null)}
                  className="text-xs text-[var(--fg-muted)] hover:text-red-500"
                >
                  Remove
                </button>
              </>
            )}
          </div>
        </div>
        <MediaSpecHint
          purpose="Adds a downloadable Resume / CV / Rate Card button inside your About section."
          dimensions="Single or multi-page A4 / Letter PDF · ≤ 5 MB recommended for instant download"
          formats="PDF · max 50 MB"
        />
      </section>
    </form>
  );
}
