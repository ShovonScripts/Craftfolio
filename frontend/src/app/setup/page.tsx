'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Box, Camera, Check, Film, LayoutGrid, Palette, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { fetchMe } from '@/lib/auth';
import {
  fetchNiches,
  fetchThemes,
  setupPortfolio,
  updateOwnerPortfolio,
} from '@/lib/portfolio';
import messages from '@/messages/en.json';

const profileSchema = z.object({
  display_name: z.string().min(2).max(120),
  headline: z.string().max(160).optional(),
  location: z.string().max(120).optional(),
  email_public: z.string().email().or(z.literal('')).optional(),
  bio: z.string().max(5000).optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function SetupWizardPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const t = messages.setup;

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedNiche, setSelectedNiche] = useState<string>('video_editor');
  const [selectedTheme, setSelectedTheme] = useState<string>('noir');
  const [includeStarterPack, setIncludeStarterPack] = useState<boolean>(true);

  const {
    data: me,
    isLoading: isMeLoading,
    isError: isMeError,
  } = useQuery({
    queryKey: ['me'],
    queryFn: fetchMe,
    retry: false,
  });

  const { data: niches = [], isLoading: isNichesLoading } = useQuery({
    queryKey: ['public', 'niches'],
    queryFn: fetchNiches,
  });

  const { data: themes = [], isLoading: isThemesLoading } = useQuery({
    queryKey: ['public', 'themes'],
    queryFn: fetchThemes,
  });

  useEffect(() => {
    if (isMeError) {
      router.replace('/login');
    }
  }, [isMeError, router]);

  useEffect(() => {
    if (me?.portfolio) {
      if (me.portfolio.niche) setSelectedNiche(me.portfolio.niche);
      if (me.portfolio.theme) setSelectedTheme(me.portfolio.theme);
    }
  }, [me]);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    values: {
      display_name: me?.portfolio?.display_name ?? me?.user.name ?? '',
      headline: me?.portfolio?.headline ?? '',
      location: '',
      email_public: me?.user.email ?? '',
      bio: '',
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: ProfileFormValues) => {
      const payload = {
        niche: selectedNiche,
        theme: selectedTheme,
        display_name: values.display_name,
        headline: values.headline || undefined,
        location: values.location || undefined,
        email_public: values.email_public || undefined,
        bio: values.bio || undefined,
      };

      if (me?.portfolio) {
        return updateOwnerPortfolio(payload);
      }
      return setupPortfolio({
        ...payload,
        include_starter_pack: includeStarterPack,
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['me'] });
      await queryClient.invalidateQueries({ queryKey: ['portfolio'] });
      router.push('/dashboard');
    },
    onError: (err) => {
      setError('root', {
        message: err instanceof Error ? err.message : 'Unable to save setup',
      });
    },
  });

  if (isMeLoading || isNichesLoading || isThemesLoading || !me) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-sm text-zinc-400">
        {messages.common.loading}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 px-4 py-10 text-zinc-100 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-amber-400">
              {messages.common.appName}
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
              {t.title}
            </h1>
            <p className="mt-1 text-sm text-zinc-400">{t.subtitle}</p>
          </div>
          {me.portfolio && (
            <Link
              href="/dashboard"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-zinc-700 px-4 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:bg-zinc-900"
            >
              {t.goToDashboard}
            </Link>
          )}
        </header>

        <nav
          aria-label="Setup steps"
          className="mt-6 grid grid-cols-3 gap-2 text-xs font-medium sm:text-sm"
        >
          {[
            { num: 1 as const, label: t.stepNiche },
            { num: 2 as const, label: t.stepTheme },
            { num: 3 as const, label: t.stepProfile },
          ].map((item) => {
            const active = step === item.num;
            const complete = step > item.num;
            return (
              <button
                key={item.num}
                type="button"
                onClick={() => setStep(item.num)}
                className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg border px-3 transition-colors ${
                  active
                    ? 'border-amber-400 bg-amber-400/10 text-amber-300'
                    : complete
                      ? 'border-zinc-700 bg-zinc-900 text-zinc-200'
                      : 'border-zinc-800 bg-zinc-900/40 text-zinc-500'
                }`}
              >
                {complete && <Check className="h-3.5 w-3.5 text-amber-400" />}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 sm:p-8">
          {step === 1 && (
            <div>
              <h2 className="text-xl font-semibold text-zinc-50">
                {t.nicheHeading}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">{t.nicheSubheading}</p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {niches.map((niche) => {
                  const selected = selectedNiche === niche.key;
                  const iconMap = {
                    film: Film,
                    palette: Palette,
                    camera: Camera,
                    sparkles: Sparkles,
                    layout: LayoutGrid,
                    box: Box,
                  } as const;
                  const Icon =
                    (niche.icon && niche.icon in iconMap
                      ? iconMap[niche.icon as keyof typeof iconMap]
                      : null) ?? Palette;
                  return (
                    <button
                      key={niche.key}
                      type="button"
                      onClick={() => setSelectedNiche(niche.key)}
                      className={`flex min-h-[120px] flex-col items-start justify-between rounded-xl border p-5 text-left transition-all ${
                        selected
                          ? 'border-amber-400 bg-amber-400/10 ring-1 ring-amber-400'
                          : 'border-zinc-800 bg-zinc-950/60 hover:border-zinc-700'
                      }`}
                    >
                      <Icon
                        className={`h-6 w-6 ${
                          selected ? 'text-amber-400' : 'text-zinc-400'
                        }`}
                      />
                      <div className="mt-4">
                        <p className="font-semibold text-zinc-100">
                          {niche.label}
                        </p>
                        <p className="mt-1 text-xs text-zinc-400">
                          {niche.project_types.join(' · ')}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="min-h-[44px] rounded-lg bg-amber-400 px-6 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300"
                >
                  {messages.common.next}
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-xl font-semibold text-zinc-50">
                {t.themeHeading}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">{t.themeSubheading}</p>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {themes.map((theme) => {
                  const selected = selectedTheme === theme.key;
                  return (
                    <button
                      key={theme.key}
                      type="button"
                      onClick={() => setSelectedTheme(theme.key)}
                      className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                        selected
                          ? 'border-amber-400 ring-1 ring-amber-400'
                          : 'border-zinc-800 hover:border-zinc-700'
                      }`}
                      style={{
                        backgroundColor: theme.config.bg,
                        color: theme.config.fg,
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-base font-semibold">
                          {theme.name}
                        </span>
                        <span
                          className="h-4 w-4 rounded-full border border-white/20"
                          style={{ backgroundColor: theme.config.accent }}
                        />
                      </div>
                      <p
                        className="mt-6 text-xs"
                        style={{ color: theme.config.fg_muted }}
                      >
                        {theme.config.font_display} / {theme.config.font_body}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-h-[44px] rounded-lg border border-zinc-700 px-5 text-sm font-medium text-zinc-200 hover:bg-zinc-800"
                >
                  {messages.common.back}
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="min-h-[44px] rounded-lg bg-amber-400 px-6 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300"
                >
                  {messages.common.next}
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <form
              onSubmit={handleSubmit((values) => mutation.mutate(values))}
              className="space-y-5"
              noValidate
            >
              <div>
                <h2 className="text-xl font-semibold text-zinc-50">
                  {t.profileHeading}
                </h2>
                <p className="mt-1 text-sm text-zinc-400">
                  {t.profileSubheading}
                </p>
              </div>

              {errors.root?.message && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300"
                >
                  {errors.root.message}
                </div>
              )}

              <div>
                <label
                  htmlFor="display_name"
                  className="block text-sm font-medium text-zinc-200"
                >
                  {t.displayName}
                </label>
                <input
                  id="display_name"
                  type="text"
                  placeholder={t.displayNamePlaceholder}
                  {...register('display_name')}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 text-sm text-zinc-100 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
                />
                {errors.display_name?.message && (
                  <p role="alert" className="mt-1 text-xs text-red-400">
                    {errors.display_name.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="headline"
                  className="block text-sm font-medium text-zinc-200"
                >
                  {t.headline}
                </label>
                <input
                  id="headline"
                  type="text"
                  placeholder={t.headlinePlaceholder}
                  {...register('headline')}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 text-sm text-zinc-100 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="location"
                    className="block text-sm font-medium text-zinc-200"
                  >
                    {t.location}
                  </label>
                  <input
                    id="location"
                    type="text"
                    placeholder={t.locationPlaceholder}
                    {...register('location')}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 text-sm text-zinc-100 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
                  />
                </div>
                <div>
                  <label
                    htmlFor="email_public"
                    className="block text-sm font-medium text-zinc-200"
                  >
                    {t.publicEmail}
                  </label>
                  <input
                    id="email_public"
                    type="email"
                    placeholder={t.publicEmailPlaceholder}
                    {...register('email_public')}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 text-sm text-zinc-100 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
                  />
                  {errors.email_public?.message && (
                    <p role="alert" className="mt-1 text-xs text-red-400">
                      {errors.email_public.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="bio"
                  className="block text-sm font-medium text-zinc-200"
                >
                  {t.bio}
                </label>
                <textarea
                  id="bio"
                  rows={4}
                  placeholder={t.bioPlaceholder}
                  {...register('bio')}
                  className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3.5 text-sm text-zinc-100 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
                />
              </div>

              {!me.portfolio && (
                <label className="flex items-center gap-2 text-sm text-zinc-300">
                  <input
                    type="checkbox"
                    checked={includeStarterPack}
                    onChange={(e) => setIncludeStarterPack(e.target.checked)}
                    className="h-4 w-4 rounded border-zinc-700 bg-zinc-950"
                  />
                  <span>{t.includeStarterPack}</span>
                </label>
              )}

              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="min-h-[44px] rounded-lg border border-zinc-700 px-5 text-sm font-medium text-zinc-200 hover:bg-zinc-800"
                >
                  {messages.common.back}
                </button>
                <button
                  type="submit"
                  disabled={mutation.isPending}
                  className="min-h-[44px] rounded-lg bg-amber-400 px-6 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300 disabled:opacity-60"
                >
                  {mutation.isPending ? t.finishing : t.finish}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
