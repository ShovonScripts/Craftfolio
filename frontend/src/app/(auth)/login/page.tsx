'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ApiRequestError } from '@/lib/api';
import { login } from '@/lib/auth';
import messages from '@/messages/en.json';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  remember: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function getSafeNextPath(raw: string | null): string | null {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) {
    return null;
  }
  return raw;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const safeNext = getSafeNextPath(searchParams.get('next'));
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember: false },
  });

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (me) => {
      router.push(safeNext ?? (me.portfolio ? '/dashboard' : '/setup'));
    },
    onError: (err) => {
      if (err instanceof ApiRequestError && err.errors) {
        const emailError = err.errors.email?.[0];
        if (emailError) {
          setError('email', { message: emailError });
          return;
        }
      }
      setError('root', {
        message: err instanceof Error ? err.message : 'Unable to sign in',
      });
    },
  });

  const t = messages.auth;

  return (
    <div className="relative overflow-hidden rounded-xl border border-zinc-800/90 bg-[#121215]/95 p-6 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.75)] backdrop-blur-sm sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E5B454]/45 to-transparent"
      />

      <h1 className="font-display text-2xl font-semibold tracking-tight text-zinc-50 sm:text-[26px]">
        {t.loginTitle}
      </h1>
      <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
        {t.loginSubtitle}
      </p>

      <form
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
        className="mt-6 space-y-5"
        noValidate
      >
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
            htmlFor="email"
            className="block text-sm font-medium text-zinc-200"
          >
            {t.email}
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder={t.emailPlaceholder}
            aria-invalid={Boolean(errors.email)}
            {...register('email')}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-700/90 bg-[#0A0A0B] px-3.5 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-[#E5B454] focus:outline-none focus:ring-2 focus:ring-[#E5B454]/25"
          />
          {errors.email?.message && (
            <p role="alert" className="mt-1.5 text-xs text-red-400">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-zinc-200"
            >
              {t.password}
            </label>
            <Link
              href="/forgot-password"
              className="inline-flex min-h-[44px] items-center rounded text-xs font-medium text-[#E5B454] transition-colors hover:text-[#ecc26e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B454]"
            >
              {t.forgotPassword}
            </Link>
          </div>
          <div className="relative mt-1">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder={t.passwordPlaceholder}
              aria-invalid={Boolean(errors.password)}
              {...register('password')}
              className="min-h-[44px] w-full rounded-lg border border-zinc-700/90 bg-[#0A0A0B] pl-3.5 pr-12 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-[#E5B454] focus:outline-none focus:ring-2 focus:ring-[#E5B454]/25"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? t.hidePassword : t.showPassword}
              className="absolute inset-y-0 right-0 flex min-w-[44px] items-center justify-center rounded-r-lg text-zinc-400 transition-colors hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B454]"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.password?.message && (
            <p role="alert" className="mt-1.5 text-xs text-red-400">
              {errors.password.message}
            </p>
          )}
        </div>

        <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-zinc-300">
          <input
            type="checkbox"
            {...register('remember')}
            className="h-4 w-4 rounded border-zinc-600 bg-[#0A0A0B] text-[#E5B454] accent-[#E5B454] focus:ring-[#E5B454]"
          />
          {t.rememberMe}
        </label>

        <button
          type="submit"
          disabled={mutation.isPending}
          className="min-h-[44px] w-full rounded-lg bg-[#E5B454] px-4 text-sm font-semibold text-[#0A0A0B] shadow-[0_8px_24px_-6px_rgba(229,180,84,0.4)] transition-all hover:bg-[#ecc26e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B454] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121215] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {mutation.isPending ? t.signingIn : t.signIn}
        </button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-zinc-800/90 bg-[#121215]/95 p-8 text-center text-sm text-zinc-400">
          {messages.common.loading}
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
