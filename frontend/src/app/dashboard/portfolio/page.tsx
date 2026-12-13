'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, Eye, EyeOff } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import {
  applyPreset,
  fetchOwnerPortfolio,
  fetchPresets,
  fetchSections,
  fetchThemes,
  updateOwnerPortfolio,
  updateSections,
} from '@/lib/portfolio';
import messages from '@/messages/en.json';
import type { Portfolio, SectionItem, Theme } from '@/types/api';

const SECTION_LABELS: Record<string, string> = {
  hero: 'Hero',
  showreel: 'Showreel',
  featured: 'Featured Work',
  work: 'All Work',
  about: 'About',
  services: 'Services',
  testimonials: 'Testimonials',
  clients: 'Clients',
  contact: 'Contact',
};

const ACCENT_SWATCHES = [
  { label: 'Obsidian Gold', hex: '#E5B454' },
  { label: 'Studio Vermilion', hex: '#C92F14' },
  { label: 'Neon Violet', hex: '#8C72FF' },
  { label: 'Electric Cyan', hex: '#00B8D9' },
  { label: 'Emerald Studio', hex: '#10B981' },
];

export default function DashboardPortfolioPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const t = messages.sectionsBuilder;

  const [items, setItems] = useState<SectionItem[]>([]);
  const [expandedType, setExpandedType] = useState<string | null>(null);
  const [replaceExisting, setReplaceExisting] = useState(false);

  const [displayName, setDisplayName] = useState('');
  const [headline, setHeadline] = useState('');
  const [location, setLocation] = useState('');
  const [emailPublic, setEmailPublic] = useState('');
  const [availability, setAvailability] =
    useState<Portfolio['availability']>('available');
  const [showreelUrl, setShowreelUrl] = useState('');
  const [bio, setBio] = useState('');
  const [accentColor, setAccentColor] = useState('#E5B454');
  const [customCursor, setCustomCursor] = useState(true);
  const [motionLevel, setMotionLevel] = useState<'full' | 'reduced'>('full');

  const { data: fetchedSections, isLoading } = useQuery({
    queryKey: ['portfolio', 'sections'],
    queryFn: fetchSections,
  });

  const { data: portfolio } = useQuery({
    queryKey: ['portfolio'],
    queryFn: fetchOwnerPortfolio,
  });

  const { data: themes = [] } = useQuery({
    queryKey: ['public', 'themes'],
    queryFn: fetchThemes,
  });

  const { data: presets = [] } = useQuery({
    queryKey: ['portfolio', 'presets'],
    queryFn: fetchPresets,
  });

  useEffect(() => {
    if (!portfolio) return;
    setDisplayName(portfolio.display_name);
    setHeadline(portfolio.headline ?? '');
    setLocation(portfolio.location ?? '');
    setEmailPublic(portfolio.email_public ?? '');
    setAvailability(portfolio.availability);
    setShowreelUrl(portfolio.showreel_url ?? '');
    setBio(portfolio.bio ?? '');
    setAccentColor(
      typeof portfolio.settings?.accent === 'string'
        ? portfolio.settings.accent
        : (portfolio.theme?.config.accent ?? '#E5B454'),
    );
    setCustomCursor(portfolio.settings?.custom_cursor !== false);
    setMotionLevel(
      portfolio.settings?.motion_level === 'reduced' ? 'reduced' : 'full',
    );
  }, [portfolio]);

  const applyPresetMutation = useMutation({
    mutationFn: (presetKey: string) =>
      applyPreset({ preset: presetKey, replace: replaceExisting }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['portfolio'] });
      await queryClient.invalidateQueries({
        queryKey: ['portfolio', 'sections'],
      });
      await queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast(t.presetApplied, 'success');
    },
    onError: (err) => {
      toast(
        err instanceof Error ? err.message : 'Unable to apply starter pack',
        'error',
      );
    },
  });

  const themeMutation = useMutation({
    mutationFn: (theme: Theme) =>
      updateOwnerPortfolio({
        theme: theme.key,
        settings: {
          ...(portfolio?.settings ?? {}),
          accent: theme.config.accent,
        },
      }),
    onSuccess: async (updated) => {
      if (typeof updated.settings?.accent === 'string') {
        setAccentColor(updated.settings.accent);
      }
      await queryClient.invalidateQueries({ queryKey: ['portfolio'] });
      await queryClient.invalidateQueries({ queryKey: ['me'] });
      toast(t.themeSaved, 'success');
    },
  });

  const profileMutation = useMutation({
    mutationFn: () =>
      updateOwnerPortfolio({
        display_name: displayName.trim(),
        headline: headline.trim() || null,
        location: location.trim() || null,
        email_public: emailPublic.trim() || null,
        availability,
        showreel_url: showreelUrl.trim() || null,
        bio: bio.trim() || null,
        settings: {
          ...(portfolio?.settings ?? {}),
          accent: accentColor,
          custom_cursor: customCursor,
          motion_level: motionLevel,
        },
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['portfolio'] });
      await queryClient.invalidateQueries({ queryKey: ['me'] });
      toast(t.profileSaved, 'success');
    },
    onError: (err) => {
      toast(
        err instanceof Error ? err.message : 'Unable to update profile',
        'error',
      );
    },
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

  const handleProfileSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    profileMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-50">{t.title}</h1>
          <p className="mt-1 text-sm text-zinc-400">{t.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => saveMutation.mutate(items)}
          disabled={saveMutation.isPending}
          className="min-h-[44px] rounded-lg bg-amber-400 px-5 text-sm font-semibold text-zinc-950 transition-all hover:bg-amber-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:opacity-60"
        >
          {saveMutation.isPending ? t.saving : t.saveOrder}
        </button>
      </div>

      {themes.length > 0 && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            {t.themeTitle}
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {themes.map((theme) => {
              const active = portfolio?.theme?.key === theme.key;
              return (
                <button
                  key={theme.key}
                  type="button"
                  aria-pressed={active}
                  disabled={themeMutation.isPending}
                  onClick={() => themeMutation.mutate(theme)}
                  className={`flex min-h-[56px] items-center justify-between rounded-lg border px-4 text-left transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    active
                      ? 'border-amber-400 ring-1 ring-amber-400'
                      : 'border-zinc-700 hover:border-zinc-500'
                  }`}
                  style={{
                    backgroundColor: theme.config.bg,
                    color: theme.config.fg,
                  }}
                >
                  <div>
                    <span className="block text-sm font-semibold">
                      {theme.name}
                    </span>
                    <span
                      className="text-[11px]"
                      style={{ color: theme.config.fg_muted }}
                    >
                      {theme.config.font_display}
                    </span>
                  </div>
                  <span
                    className="h-4 w-4 rounded-full border border-white/20"
                    style={{ backgroundColor: theme.config.accent }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {portfolio && (
        <form
          onSubmit={handleProfileSubmit}
          className="space-y-4 rounded-lg border border-zinc-800 bg-zinc-900/60 p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              {t.profileTitle}
            </p>
            <button
              type="submit"
              disabled={profileMutation.isPending}
              className="min-h-[40px] rounded-lg border border-amber-400/50 bg-amber-400/10 px-4 text-xs font-semibold text-amber-300 transition-colors hover:bg-amber-400/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:opacity-60"
            >
              {profileMutation.isPending ? t.saving : t.saveProfile}
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prof-name"
                className="block text-xs text-zinc-400"
              >
                Display name
              </label>
              <input
                id="prof-name"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              />
            </div>

            <div>
              <label
                htmlFor="prof-headline"
                className="block text-xs text-zinc-400"
              >
                Headline
              </label>
              <input
                id="prof-headline"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              />
            </div>

            <div>
              <label
                htmlFor="prof-location"
                className="block text-xs text-zinc-400"
              >
                Location
              </label>
              <input
                id="prof-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              />
            </div>

            <div>
              <label
                htmlFor="prof-email"
                className="block text-xs text-zinc-400"
              >
                Public email
              </label>
              <input
                id="prof-email"
                type="email"
                value={emailPublic}
                onChange={(e) => setEmailPublic(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              />
            </div>

            <div>
              <label
                htmlFor="prof-avail"
                className="block text-xs text-zinc-400"
              >
                Availability
              </label>
              <select
                id="prof-avail"
                value={availability}
                onChange={(e) =>
                  setAvailability(
                    e.target.value as Portfolio['availability'],
                  )
                }
                className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <option value="available">Available for projects</option>
                <option value="busy">Limited availability</option>
                <option value="closed">Currently booked</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="prof-reel"
                className="block text-xs text-zinc-400"
              >
                Showreel URL (YouTube / Vimeo)
              </label>
              <input
                id="prof-reel"
                type="url"
                value={showreelUrl}
                onChange={(e) => setShowreelUrl(e.target.value)}
                placeholder="https://vimeo.com/..."
                className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="prof-bio" className="block text-xs text-zinc-400">
                Bio
              </label>
              <textarea
                id="prof-bio"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3 text-sm text-zinc-100 focus-visible:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              />
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800 pt-4">
              <div className="flex flex-wrap items-center gap-3">
                <label
                  htmlFor="prof-accent"
                  className="text-xs text-zinc-400"
                >
                  Accent grade:
                </label>
                <input
                  id="prof-accent"
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="h-9 w-11 rounded border border-zinc-700 bg-zinc-950 p-0.5"
                />
                <div className="flex items-center gap-1.5">
                  {ACCENT_SWATCHES.map((swatch) => (
                    <button
                      key={swatch.hex}
                      type="button"
                      title={swatch.label}
                      aria-label={swatch.label}
                      onClick={() => setAccentColor(swatch.hex)}
                      className={`h-6 w-6 rounded-full border transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                        accentColor.toLowerCase() === swatch.hex.toLowerCase()
                          ? 'border-white ring-2 ring-amber-400'
                          : 'border-zinc-700'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-300">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={customCursor}
                    onChange={(e) => setCustomCursor(e.target.checked)}
                    className="h-4 w-4 rounded border-zinc-700 bg-zinc-950"
                  />
                  <span>Custom cursor</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={motionLevel === 'reduced'}
                    onChange={(e) =>
                      setMotionLevel(e.target.checked ? 'reduced' : 'full')
                    }
                    className="h-4 w-4 rounded border-zinc-700 bg-zinc-950"
                  />
                  <span>Reduced motion</span>
                </label>
              </div>
            </div>
          </div>
        </form>
      )}

      {presets.length > 0 && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                {t.presetsTitle}
              </p>
              <p className="mt-1 text-xs text-zinc-400">{t.presetsSubtitle}</p>
            </div>
            <label className="flex items-center gap-2 text-xs text-zinc-300">
              <input
                type="checkbox"
                checked={replaceExisting}
                onChange={(e) => setReplaceExisting(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-700 bg-zinc-950"
              />
              <span>{t.replaceExisting}</span>
            </label>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {presets.map((preset) => (
              <div
                key={preset.key}
                className="flex flex-col justify-between rounded-lg border border-zinc-800 bg-zinc-950/60 p-4"
              >
                <div>
                  <p className="text-sm font-semibold text-zinc-100">
                    {preset.name}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    {preset.description}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-zinc-500">
                    {preset.counts.projects} projects · {preset.counts.services}{' '}
                    services · {preset.counts.skills} skills ·{' '}
                    {preset.counts.testimonials} testimonials
                  </p>
                </div>
                <div className="mt-4">
                  <button
                    type="button"
                    disabled={applyPresetMutation.isPending}
                    onClick={() => applyPresetMutation.mutate(preset.key)}
                    className="min-h-[40px] rounded-lg border border-amber-400/50 bg-amber-400/10 px-4 text-xs font-semibold text-amber-300 transition-colors hover:bg-amber-400/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:opacity-60"
                  >
                    {applyPresetMutation.isPending
                      ? t.applyingPreset
                      : t.applyPreset}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ul className="space-y-3">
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
                  className="flex min-h-[44px] flex-1 items-center gap-3 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-zinc-800 font-mono text-xs tabular-nums text-zinc-400">
                    {index + 1}
                  </span>
                  <span className="font-medium text-zinc-100">{label}</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`${t.moveUp}: ${label}`}
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-zinc-800 text-zinc-300 transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`${t.moveDown}: ${label}`}
                    disabled={index === items.length - 1}
                    onClick={() => move(index, 1)}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-zinc-800 text-zinc-300 transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleVisible(index)}
                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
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
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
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
                      id="subheading-${section.type}"
                      type="text"
                      value={subheadingValue}
                      placeholder={t.subheadingPlaceholder}
                      onChange={(e) =>
                        updateContentField(index, 'subheading', e.target.value)
                      }
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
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
