'use client';

import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileImage,
  Globe,
  HelpCircle,
  ShieldCheck,
} from 'lucide-react';
import Link from 'next/link';
import { DashboardPageHeader } from '@/components/dashboard/SectionShell';
import messages from '@/messages/en.json';

export default function DashboardManualPage() {
  const t = messages.manual;

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        title={t.title}
        description={t.subtitle}
        action={
          <Link
            href="/dashboard/profile"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>{messages.dashboard.navProfile}</span>
          </Link>
        }
      />

      {/* Quick Start */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]"
            aria-hidden="true"
          />
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--fg)]">
              {t.quickStartTitle}
            </h2>
            <p className="mt-1 text-sm text-[var(--fg-muted)]">
              {t.quickStartSubtitle}
            </p>
          </div>
        </div>

        <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {t.quickStartSteps.map((step) => (
            <li
              key={step.title}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-4"
            >
              <p className="text-sm font-semibold text-[var(--fg)]">
                {step.title}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--fg-muted)]">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Dashboard Guide */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6">
        <h2 className="font-display text-lg font-semibold text-[var(--fg)]">
          {t.pagesTitle}
        </h2>
        <p className="mt-1 text-sm text-[var(--fg-muted)]">{t.pagesSubtitle}</p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {t.pages.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex min-h-[44px] flex-col justify-between rounded-lg border border-[var(--border)] bg-[var(--bg)] p-4 transition-colors hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[var(--fg)] group-hover:text-[var(--accent)]">
                    {item.name}
                  </span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-[var(--fg-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--fg-muted)]">
                  {item.desc}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Media Specs */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6">
        <div className="flex items-start gap-3">
          <FileImage
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]"
            aria-hidden="true"
          />
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--fg)]">
              {t.mediaTitle}
            </h2>
            <p className="mt-1 text-sm text-[var(--fg-muted)]">
              {t.mediaSubtitle}
            </p>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                <th className="py-2.5 pr-4 font-medium">Asset</th>
                <th className="py-2.5 pr-4 font-medium">Recommended Size</th>
                <th className="py-2.5 font-medium">Format</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] text-xs sm:text-sm">
              {t.mediaSpecs.map((row) => (
                <tr key={row.item}>
                  <td className="py-3 pr-4 font-medium text-[var(--fg)]">
                    {row.item}
                  </td>
                  <td className="py-3 pr-4 text-[var(--fg-muted)]">
                    {row.size}
                  </td>
                  <td className="py-3 font-mono text-xs text-[var(--fg-muted)]">
                    {row.format}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Publishing & Security */}
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6">
          <div className="flex items-center gap-2.5">
            <Globe
              className="h-5 w-5 shrink-0 text-[var(--accent)]"
              aria-hidden="true"
            />
            <h2 className="font-display text-base font-semibold text-[var(--fg)]">
              {t.publishingTitle}
            </h2>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--fg-muted)]">
            {t.publishingBody}
          </p>
        </section>

        <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6">
          <div className="flex items-center gap-2.5">
            <ShieldCheck
              className="h-5 w-5 shrink-0 text-[var(--accent)]"
              aria-hidden="true"
            />
            <h2 className="font-display text-base font-semibold text-[var(--fg)]">
              {t.securityTitle}
            </h2>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--fg-muted)]">
            {t.securityBody}
          </p>
        </section>
      </div>

      {/* FAQ */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6">
        <div className="flex items-center gap-2.5">
          <HelpCircle
            className="h-5 w-5 shrink-0 text-[var(--accent)]"
            aria-hidden="true"
          />
          <h2 className="font-display text-lg font-semibold text-[var(--fg)]">
            {t.faqTitle}
          </h2>
        </div>

        <dl className="mt-4 divide-y divide-[var(--border)]">
          {t.faqs.map((faq) => (
            <div key={faq.q} className="py-4 first:pt-2 last:pb-0">
              <dt className="text-sm font-semibold text-[var(--fg)]">
                {faq.q}
              </dt>
              <dd className="mt-1 text-sm leading-relaxed text-[var(--fg-muted)]">
                {faq.a}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
