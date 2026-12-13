'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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

export default function LoginPage() {
  const router = useRouter();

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
      router.push(me.portfolio ? '/dashboard' : '/setup');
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
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 shadow-xl sm:p-8">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">
        {t.loginTitle}
      </h1>
      <p className="mt-2 text-sm text-zinc-400">{t.loginSubtitle}</p>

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
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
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
              className="inline-flex min-h-[44px] items-center text-xs font-medium text-amber-400 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              {t.forgotPassword}
            </Link>
          </div>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder={t.passwordPlaceholder}
            aria-invalid={Boolean(errors.password)}
            {...register('password')}
            className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
          />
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
            className="h-4 w-4 rounded border-zinc-600 bg-zinc-950 text-amber-400 focus:ring-amber-400"
          />
          {t.rememberMe}
        </label>

        <button
          type="submit"
          disabled={mutation.isPending}
          className="min-h-[44px] w-full rounded-lg bg-amber-400 px-4 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {mutation.isPending ? t.signingIn : t.signIn}
        </button>
      </form>
    </div>
  );
}
