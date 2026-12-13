'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { resetPassword } from '@/lib/auth';
import messages from '@/messages/en.json';

const resetSchema = z
  .object({
    password: z.string().min(8),
    password_confirmation: z.string().min(8),
  })
  .refine((data) => data.password === data.password_confirmation, {
    path: ['password_confirmation'],
    message: 'Passwords do not match',
  });

type ResetFormValues = z.infer<typeof resetSchema>;

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const email = searchParams.get('email') ?? '';
  const t = messages.auth;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ResetFormValues>({
    resolver: zodResolver(resetSchema),
  });

  const mutation = useMutation({
    mutationFn: (values: ResetFormValues) =>
      resetPassword({
        token,
        email,
        password: values.password,
        password_confirmation: values.password_confirmation,
      }),
    onSuccess: () => {
      setTimeout(() => router.push('/login'), 1500);
    },
    onError: (err) => {
      setError('root', {
        message: err instanceof Error ? err.message : 'Unable to reset password',
      });
    },
  });

  if (!token || !email) {
    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 text-center sm:p-8">
        <p role="alert" className="text-sm text-red-400">
          {t.invalidResetLink}
        </p>
        <Link
          href="/forgot-password"
          className="mt-4 inline-flex min-h-[44px] items-center text-sm font-medium text-amber-400 hover:text-amber-300"
        >
          {t.sendResetLink}
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 shadow-xl sm:p-8">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">
        {t.resetTitle}
      </h1>
      <p className="mt-2 text-sm text-zinc-400">{t.resetSubtitle}</p>

      {mutation.isSuccess && (
        <div
          role="status"
          className="mt-5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-3 text-sm text-emerald-300"
        >
          {t.resetSuccess}
        </div>
      )}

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
            htmlFor="password"
            className="block text-sm font-medium text-zinc-200"
          >
            {t.newPassword}
          </label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            {...register('password')}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 text-sm text-zinc-100 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
          />
          {errors.password?.message && (
            <p role="alert" className="mt-1.5 text-xs text-red-400">
              {errors.password.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="password_confirmation"
            className="block text-sm font-medium text-zinc-200"
          >
            {t.confirmPassword}
          </label>
          <input
            id="password_confirmation"
            type="password"
            autoComplete="new-password"
            {...register('password_confirmation')}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 text-sm text-zinc-100 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
          />
          {errors.password_confirmation?.message && (
            <p role="alert" className="mt-1.5 text-xs text-red-400">
              {errors.password_confirmation.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={mutation.isPending}
          className="min-h-[44px] w-full rounded-lg bg-amber-400 px-4 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {mutation.isPending ? t.resetting : t.resetPassword}
        </button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-8 text-center text-sm text-zinc-400">
          {messages.common.loading}
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
