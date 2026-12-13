'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ScrollReveal } from '@/components/motion/ScrollReveal';
import { apiFetch } from '@/lib/api';
import messages from '@/messages/en.json';
import type { PublicPortfolio, SectionItem } from '@/types/api';

const contactSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(190),
  subject: z.string().max(200).optional(),
  message: z.string().min(10).max(5000),
  website: z.string().max(0).optional(),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactSection({
  portfolio,
  section,
}: {
  portfolio: PublicPortfolio;
  section: SectionItem;
}) {
  const t = messages.portfolio;
  const heading =
    typeof section.content?.heading === 'string' && section.content.heading
      ? section.content.heading
      : t.contactTitle;
  const subheading =
    typeof section.content?.subheading === 'string' &&
    section.content.subheading
      ? section.content.subheading
      : t.contactSubtitle;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', subject: '', message: '', website: '' },
  });

  const mutation = useMutation({
    mutationFn: (values: ContactFormValues) =>
      apiFetch('/public/portfolio/contact', {
        method: 'POST',
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      reset();
    },
    onError: (err) => {
      setError('root', {
        message: err instanceof Error ? err.message : 'Unable to send message',
      });
    },
  });

  return (
    <section
      id="contact"
      className="px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto grid max-w-[1440px] gap-10 lg:grid-cols-12">
        <ScrollReveal className="lg:col-span-5">
          <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-5xl">
            {heading}
          </h2>
          <p className="mt-4 text-base text-[var(--fg-muted)]">{subheading}</p>

          {portfolio.email_public && (
            <p className="mt-6 text-sm text-[var(--fg)]">
              <a
                href={`mailto:${portfolio.email_public}`}
                className="inline-flex min-h-[44px] items-center rounded-md underline decoration-[var(--accent)] underline-offset-4 hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                {portfolio.email_public}
              </a>
            </p>
          )}
        </ScrollReveal>

        <ScrollReveal className="lg:col-span-7" delay={0.08}>
          <form
            onSubmit={handleSubmit((values) => mutation.mutate(values))}
            className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)] p-6 sm:p-8"
            noValidate
          >
            {mutation.isSuccess && (
              <div
                role="status"
                className="rounded-lg border border-emerald-600/50 bg-emerald-500/15 px-4 py-3 text-sm font-medium text-[var(--fg)]"
              >
                {t.contactSuccess}
              </div>
            )}

            {errors.root?.message && (
              <div
                role="alert"
                className="rounded-lg border border-red-600/50 bg-red-500/15 px-4 py-3 text-sm font-medium text-[var(--fg)]"
              >
                {errors.root.message}
              </div>
            )}

            {/* Honeypot */}
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
              {...register('website')}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-medium text-[var(--fg-muted)]"
                >
                  {t.contactName}
                </label>
                <input
                  id="contact-name"
                  type="text"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name?.message ? 'contact-name-error' : undefined
                  }
                  {...register('name')}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                />
                {errors.name?.message && (
                  <p
                    id="contact-name-error"
                    role="alert"
                    className="mt-1 text-xs font-medium text-red-500"
                  >
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-medium text-[var(--fg-muted)]"
                >
                  {t.contactEmail}
                </label>
                <input
                  id="contact-email"
                  type="email"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email?.message ? 'contact-email-error' : undefined
                  }
                  {...register('email')}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                />
                {errors.email?.message && (
                  <p
                    id="contact-email-error"
                    role="alert"
                    className="mt-1 text-xs font-medium text-red-500"
                  >
                    {errors.email.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className="block text-xs font-medium text-[var(--fg-muted)]"
              >
                {t.contactSubject}
              </label>
              <input
                id="contact-subject"
                type="text"
                {...register('subject')}
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-xs font-medium text-[var(--fg-muted)]"
              >
                {t.contactMessage}
              </label>
              <textarea
                id="contact-message"
                rows={4}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={
                  errors.message?.message ? 'contact-message-error' : undefined
                }
                {...register('message')}
                className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3.5 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              />
              {errors.message?.message && (
                <p
                  id="contact-message-error"
                  role="alert"
                  className="mt-1 text-xs font-medium text-red-500"
                >
                  {errors.message.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={mutation.isPending}
              className="min-h-[44px] rounded-full bg-[var(--accent)] px-6 text-sm font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-elevated)] disabled:opacity-60"
            >
              {mutation.isPending ? t.contactSending : t.contactSend}
            </button>
          </form>
        </ScrollReveal>
      </div>
    </section>
  );
}
