'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { DashboardPageHeader } from '@/components/dashboard/SectionShell';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import {
  applyPreset,
  fetchOwnerPortfolio,
  fetchPresets,
  fetchThemes,
  updateOwnerPortfolio,
} from '@/lib/portfolio';
import {
  resolveSoundProfile,
  soundEngine,
  type SoundProfile,
} from '@/lib/sound';
import messages from '@/messages/en.json';
import type { Theme } from '@/types/api';

const SOUND_PROFILES: Array<{
  key: SoundProfile;
  label: string;
  hint: string;
}> = [
  {
    key: 'drop',
    label: 'Soft Water Drop',
    hint: 'Subtle liquid droplet tap (~40ms, 0 KB Web Audio)',
  },
  {
    key: 'tactile',
    label: 'Minimal Tactile',
    hint: 'Crisp studio hardware click (~30ms, 0 KB Web Audio)',
  },
  {
    key: 'off',
    label: 'Disabled',
    hint: 'No click or tap sound effects',
  },
];

const ACCENT_SWATCHES = [
  { label: 'Obsidian Gold', hex: '#E5B454' },
  { label: 'Studio Vermilion', hex: '#C92F14' },
  { label: 'Neon Violet', hex: '#8C72FF' },
  { label: 'Electric Cyan', hex: '#00B8D9' },
  { label: 'Emerald Studio', hex: '#10B981' },
];

export default function DashboardAppearancePage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const t = messages.sectionsBuilder;

  const [replaceExisting, setReplaceExisting] = useState(false);
  const [accentColor, setAccentColor] = useState('#E5B454');
  const [customCursor, setCustomCursor] = useState(true);
  const [motionLevel, setMotionLevel] = useState<'full' | 'reduced'>('full');
  const [soundProfile, setSoundProfile] = useState<SoundProfile>('drop');

  const { data: portfolio, isLoading } = useQuery({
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
    setAccentColor(
      typeof portfolio.settings?.accent === 'string'
        ? portfolio.settings.accent
        : (portfolio.theme?.config.accent ?? '#E5B454'),
    );
    setCustomCursor(portfolio.settings?.custom_cursor !== false);
    setMotionLevel(
      portfolio.settings?.motion_level === 'reduced' ? 'reduced' : 'full',
    );
    setSoundProfile(resolveSoundProfile(portfolio.settings));
  }, [portfolio]);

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

  const settingsMutation = useMutation({
    mutationFn: () =>
      updateOwnerPortfolio({
        settings: {
          ...(portfolio?.settings ?? {}),
          accent: accentColor,
          custom_cursor: customCursor,
          motion_level: motionLevel,
          sound_profile: soundProfile,
        },
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['portfolio'] });
      toast('Appearance & sound settings saved.', 'success');
    },
  });

  const handleSelectSoundProfile = (profile: SoundProfile) => {
    setSoundProfile(profile);
    if (profile !== 'off') {
      soundEngine.playTap(profile, true);
    }
  };

  const applyPresetMutation = useMutation({
    mutationFn: (presetKey: string) =>
      applyPreset({ preset: presetKey, replace: replaceExisting }),
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      toast(t.presetApplied, 'success');
    },
    onError: (err) => {
      toast(
        err instanceof Error ? err.message : 'Unable to apply starter pack',
        'error',
      );
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-44" />
        <Skeleton className="h-44" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Theme & Starter Presets"
        description="Choose a visual theme, customize accent color grading, or load niche starter content."
      />

      {themes.length > 0 && (
        <section className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--fg-muted)]">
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
                  className={`flex min-h-[64px] items-center justify-between rounded-md border px-4 text-left transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                    active
                      ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]'
                      : 'border-[var(--border)] hover:border-[var(--accent)]/60'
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
                    className="h-4 w-4 rounded-full border border-black/20"
                    style={{ backgroundColor: theme.config.accent }}
                  />
                </button>
              );
            })}
          </div>
        </section>
      )}

      <section className="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--fg-muted)]">
            Accent Color &amp; Motion
          </p>
          <button
            type="button"
            disabled={settingsMutation.isPending}
            onClick={() => settingsMutation.mutate()}
            className="min-h-[40px] rounded-md bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--accent-fg)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:opacity-60"
          >
            {settingsMutation.isPending ? 'Saving...' : 'Save styling'}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="app-accent" className="text-xs text-[var(--fg-muted)]">
              Accent color:
            </label>
            <input
              id="app-accent"
              type="color"
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              className="h-9 w-11 rounded border border-[var(--border)] bg-[var(--bg)] p-0.5"
            />
            <div className="flex items-center gap-1.5">
              {ACCENT_SWATCHES.map((swatch) => (
                <button
                  key={swatch.hex}
                  type="button"
                  title={swatch.label}
                  aria-label={swatch.label}
                  onClick={() => setAccentColor(swatch.hex)}
                  className={`h-6 w-6 rounded-full border transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                    accentColor.toLowerCase() === swatch.hex.toLowerCase()
                      ? 'border-[var(--fg)] ring-2 ring-[var(--accent)]'
                      : 'border-[var(--border)]'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-[var(--fg)]">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={customCursor}
                onChange={(e) => setCustomCursor(e.target.checked)}
                className="h-4 w-4 rounded border-[var(--border)] bg-[var(--bg)] accent-[var(--accent)]"
              />
              <span>Desktop custom cursor</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={motionLevel === 'reduced'}
                onChange={(e) =>
                  setMotionLevel(e.target.checked ? 'reduced' : 'full')
                }
                className="h-4 w-4 rounded border-[var(--border)] bg-[var(--bg)] accent-[var(--accent)]"
              />
              <span>Reduced motion</span>
            </label>
          </div>
        </div>

        <div className="border-t border-[var(--border)] pt-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--fg-muted)]">
              Click &amp; Tap Sound Effect
            </p>
            <p className="mt-1 text-xs text-[var(--fg-muted)]">
              Plays a subtle synthesized sound on every click or tap (0 KB Web Audio, silent while scrolling on touch screens). Click an option to preview.
            </p>
          </div>

          <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
            {SOUND_PROFILES.map((item) => {
              const selected = soundProfile === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handleSelectSoundProfile(item.key)}
                  className={`flex min-h-[60px] flex-col justify-center rounded-md border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--fg)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] hover:border-[var(--accent)]/50'
                  }`}
                >
                  <span className="text-xs font-semibold">{item.label}</span>
                  <span className="mt-0.5 text-[11px] text-[var(--fg-muted)]">
                    {item.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {presets.length > 0 && (
        <section className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--fg-muted)]">
                {t.presetsTitle}
              </p>
              <p className="mt-1 text-xs text-[var(--fg-muted)]">
                {t.presetsSubtitle}
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs text-[var(--fg)]">
              <input
                type="checkbox"
                checked={replaceExisting}
                onChange={(e) => setReplaceExisting(e.target.checked)}
                className="h-4 w-4 rounded border-[var(--border)] bg-[var(--bg)] accent-[var(--accent)]"
              />
              <span>{t.replaceExisting}</span>
            </label>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {presets.map((preset) => (
              <div
                key={preset.key}
                className="flex flex-col justify-between rounded-md border border-[var(--border)] bg-[var(--bg)] p-4"
              >
                <div>
                  <p className="text-sm font-semibold text-[var(--fg)]">
                    {preset.name}
                  </p>
                  <p className="mt-1 text-xs text-[var(--fg-muted)]">
                    {preset.description}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-[var(--fg-muted)]">
                    {preset.counts.projects} projects · {preset.counts.services}{' '}
                    services · {preset.counts.skills} skills
                  </p>
                </div>
                <div className="mt-4">
                  <button
                    type="button"
                    disabled={applyPresetMutation.isPending}
                    onClick={() => applyPresetMutation.mutate(preset.key)}
                    className="min-h-[40px] rounded-md border border-[var(--accent)]/50 bg-[var(--accent)]/12 px-4 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:opacity-60"
                  >
                    {applyPresetMutation.isPending
                      ? t.applyingPreset
                      : t.applyPreset}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
