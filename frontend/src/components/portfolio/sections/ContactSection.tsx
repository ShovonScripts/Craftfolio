'use client';

import { Check, Copy, MessageCircle, Phone } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { ScrollReveal } from '@/components/motion/ScrollReveal';
import { apiFetch } from '@/lib/api';
import { notifySuccessSound } from '@/lib/sound';
import messages from '@/messages/en.json';
import type { PublicPortfolio, SectionItem } from '@/types/api';

interface ContactErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
  root?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<ContactErrors>({});
  const [isPending, setIsPending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);

  const whatsappRaw =
    typeof portfolio.settings?.whatsapp === 'string'
      ? portfolio.settings.whatsapp.trim()
      : '';
  const whatsappDigits = whatsappRaw.replace(/[^\d]/g, '');

  useEffect(() => {
    const syncFromSearch = (searchStr: string) => {
      const param = new URLSearchParams(searchStr).get('subject');
      if (param && param.trim()) {
        setSubject(param.trim().slice(0, 200));
      }
    };

    syncFromSearch(window.location.search);

    const onPopState = () => syncFromSearch(window.location.search);
    const onLinkClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest('a[href*="subject="]');
      if (!(anchor instanceof HTMLAnchorElement)) return;
      try {
        const parsed = new URL(anchor.href, window.location.origin);
        syncFromSearch(parsed.search);
      } catch {
        // Ignore malformed URL
      }
    };

    window.addEventListener('popstate', onPopState);
    document.addEventListener('click', onLinkClick);
    return () => {
      window.removeEventListener('popstate', onPopState);
      document.removeEventListener('click', onLinkClick);
    };
  }, []);

  const handleCopyEmail = async () => {
    if (!portfolio.email_public) return;
    try {
      await navigator.clipboard.writeText(portfolio.email_public);
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSuccess(false);

    const nextErrors: ContactErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2 || trimmedName.length > 120) {
      nextErrors.name = 'Name must be between 2 and 120 characters.';
    }
    if (!EMAIL_PATTERN.test(trimmedEmail) || trimmedEmail.length > 190) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (trimmedSubject.length > 200) {
      nextErrors.subject = 'Subject must be 200 characters or fewer.';
    }
    if (trimmedMessage.length < 10 || trimmedMessage.length > 5000) {
      nextErrors.message = 'Message must be between 10 and 5000 characters.';
    }
    if (website.length > 0) {
      return;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsPending(true);
    try {
      await apiFetch('/public/portfolio/contact', {
        method: 'POST',
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          subject: trimmedSubject || undefined,
          message: trimmedMessage,
          website,
        }),
      });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setWebsite('');
      setIsSuccess(true);
      notifySuccessSound();
    } catch (err) {
      setErrors({
        root: err instanceof Error ? err.message : 'Unable to send message',
      });
    } finally {
      setIsPending(false);
    }
  };

  return (
    <section id="contact" className="px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto grid max-w-[1440px] gap-10 lg:grid-cols-12">
        <ScrollReveal className="lg:col-span-5">
          <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-5xl">
            {heading}
          </h2>
          <p className="mt-4 text-base text-[var(--fg-muted)]">{subheading}</p>

          {portfolio.email_public && (
            <div className="mt-6 flex flex-wrap items-center gap-2.5 text-sm text-[var(--fg)]">
              <a
                href={`mailto:${portfolio.email_public}`}
                className="inline-flex min-h-[44px] items-center rounded-md underline decoration-[var(--accent)] underline-offset-4 hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                {portfolio.email_public}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg-elevated)] px-3 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--accent)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                {emailCopied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[var(--fg-muted)]" aria-hidden="true" />
                )}
                <span>{emailCopied ? t.emailCopied : t.copyEmail}</span>
              </button>
            </div>
          )}

          {(whatsappDigits.length >= 6 || portfolio.phone_public) && (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {whatsappDigits.length >= 6 && (
                <a
                  href={`https://wa.me/${whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-emerald-500/40 bg-emerald-500/10 px-4 text-xs font-semibold text-emerald-500 transition-colors hover:bg-emerald-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{t.whatsappCta}</span>
                </a>
              )}
              {portfolio.phone_public && (
                <a
                  href={`tel:${portfolio.phone_public.replace(/\s+/g, '')}`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg-elevated)] px-4 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--accent)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <Phone className="h-3.5 w-3.5 text-[var(--fg-muted)]" aria-hidden="true" />
                  <span>{portfolio.phone_public}</span>
                </a>
              )}
            </div>
          )}
        </ScrollReveal>

        <ScrollReveal className="lg:col-span-7" delay={0.08}>
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)] p-6 sm:p-8"
            noValidate
          >
            {isSuccess && (
              <div
                role="status"
                className="rounded-lg border border-emerald-600/50 bg-emerald-500/15 px-4 py-3 text-sm font-medium text-[var(--fg)]"
              >
                {t.contactSuccess}
              </div>
            )}

            {errors.root && (
              <div
                role="alert"
                className="rounded-lg border border-red-600/50 bg-red-500/15 px-4 py-3 text-sm font-medium text-[var(--fg)]"
              >
                {errors.root}
              </div>
            )}

            {/* Honeypot */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="hidden"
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
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name ? 'contact-name-error' : undefined
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                />
                {errors.name && (
                  <p
                    id="contact-name-error"
                    role="alert"
                    className="mt-1 text-xs font-medium text-red-500"
                  >
                    {errors.name}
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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? 'contact-email-error' : undefined
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                />
                {errors.email && (
                  <p
                    id="contact-email-error"
                    role="alert"
                    className="mt-1 text-xs font-medium text-red-500"
                  >
                    {errors.email}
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
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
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
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={
                  errors.message ? 'contact-message-error' : undefined
                }
                className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3.5 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              />
              {errors.message && (
                <p
                  id="contact-message-error"
                  role="alert"
                  className="mt-1 text-xs font-medium text-red-500"
                >
                  {errors.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="min-h-[44px] rounded-[var(--radius-sm)] bg-[var(--accent)] px-6 text-sm font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-elevated)] disabled:opacity-60"
            >
              {isPending ? t.contactSending : t.contactSend}
            </button>
          </form>
        </ScrollReveal>
      </div>
    </section>
  );
}
