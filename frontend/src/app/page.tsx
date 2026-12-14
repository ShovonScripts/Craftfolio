import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/portfolio/layout/Footer';
import { PortfolioNav } from '@/components/portfolio/layout/PortfolioNav';
import { ThemeProvider } from '@/components/portfolio/layout/ThemeProvider';
import { AnalyticsBeacon } from '@/components/portfolio/AnalyticsBeacon';
import { SectionRenderer } from '@/components/portfolio/SectionRenderer';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  fetchPublicPortfolio,
  fetchPublicProjects,
} from '@/lib/public-portfolio';
import messages from '@/messages/en.json';
import type { Project, PublicPortfolio } from '@/types/api';

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
  ).replace(/\/$/, '');

  try {
    const portfolio = await fetchPublicPortfolio();
    if (!portfolio) {
      return { title: messages.common.appName };
    }

    const title =
      typeof portfolio.seo?.title === 'string' && portfolio.seo.title
        ? portfolio.seo.title
        : `${portfolio.display_name} — ${portfolio.headline ?? 'Portfolio'}`;
    const description =
      typeof portfolio.seo?.description === 'string' &&
      portfolio.seo.description
        ? portfolio.seo.description
        : (portfolio.bio ?? portfolio.headline ?? '');
    const ogImage =
      portfolio.avatar?.urls.lg ?? portfolio.avatar?.urls.original;

    return {
      title,
      description,
      alternates: { canonical: `${siteUrl}/` },
      openGraph: {
        type: 'website',
        title,
        description,
        url: `${siteUrl}/`,
        ...(ogImage ? { images: [{ url: ogImage }] } : {}),
      },
      twitter: {
        card: ogImage ? 'summary_large_image' : 'summary',
        title,
        description,
      },
    };
  } catch {
    return { title: messages.common.appName };
  }
}

export default async function HomePage() {
  let portfolio: PublicPortfolio | null = null;
  let projects: Project[] = [];

  try {
    portfolio = await fetchPublicPortfolio();
    if (portfolio) {
      const projectsRes = await fetchPublicProjects({ per_page: 24 });
      projects = projectsRes.data;
    }
  } catch {
    portfolio = null;
  }

  if (!portfolio) {
    const t = messages.portfolio;
    const steps = [
      { title: t.unpublishedStep1Title, desc: t.unpublishedStep1Desc },
      { title: t.unpublishedStep2Title, desc: t.unpublishedStep2Desc },
      { title: t.unpublishedStep3Title, desc: t.unpublishedStep3Desc },
    ];

    return (
      <main className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#0A0A0B] px-6 py-8 text-[#F5F5F4] sm:px-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 24%, rgba(229, 180, 84, 0.10), transparent 52%), linear-gradient(to right, rgba(255, 255, 255, 0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.025) 1px, transparent 1px)',
            backgroundSize: '100% 100%, 64px 64px, 64px 64px',
          }}
        />

        <header className="relative mx-auto flex w-full max-w-5xl items-center justify-between border-b border-zinc-800/80 pb-5">
          <span className="font-display text-sm font-semibold tracking-tight text-zinc-100">
            {messages.common.appName}
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-300">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#E5B454]"
            />
            {t.unpublishedStatus}
          </span>
        </header>

        <section className="relative mx-auto flex w-full max-w-2xl flex-col items-center py-16 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E5B454]">
            {messages.common.appName}
          </p>
          <h1 className="font-display mt-4 text-4xl font-semibold tracking-tight text-zinc-50 sm:text-6xl sm:leading-[1.05]">
            {t.unpublishedTitle}
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-zinc-400">
            {t.unpublishedBody}
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/login"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#E5B454] px-7 text-sm font-semibold text-[#0A0A0B] shadow-[0_8px_24px_-6px_rgba(229,180,84,0.45)] transition-all hover:bg-[#ecc26e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B454] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0B]"
            >
              {t.signInCta}
            </Link>
            <Link
              href="/setup"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-zinc-700/90 bg-zinc-900/70 px-7 text-sm font-medium text-zinc-100 transition-colors hover:border-zinc-500 hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B454] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0B]"
            >
              {t.setupCta}
            </Link>
          </div>
        </section>

        <footer className="relative mx-auto w-full max-w-5xl border-t border-zinc-800/80 pt-6">
          <div className="grid gap-4 sm:grid-cols-3">
            {steps.map((item, idx) => (
              <div
                key={item.title}
                className="rounded-lg border border-zinc-800/80 bg-zinc-900/40 p-4 text-left"
              >
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#E5B454]">
                  0{idx + 1}
                </p>
                <p className="mt-1.5 text-sm font-medium text-zinc-100">
                  {item.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </footer>
      </main>
    );
  }

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
  ).replace(/\/$/, '');

  const personLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: portfolio.display_name,
    url: siteUrl,
    ...(portfolio.headline ? { jobTitle: portfolio.headline } : {}),
    ...(portfolio.bio ? { description: portfolio.bio } : {}),
    ...(portfolio.avatar?.urls.lg || portfolio.avatar?.urls.original
      ? { image: portfolio.avatar.urls.lg ?? portfolio.avatar.urls.original }
      : {}),
    ...(portfolio.social_links.length > 0
      ? { sameAs: portfolio.social_links.map((l) => l.url) }
      : {}),
  };

  return (
    <ThemeProvider portfolio={portfolio}>
      <JsonLd data={personLd} />
      <AnalyticsBeacon type="page_view" />
      <PortfolioNav portfolio={portfolio} />
      <SectionRenderer portfolio={portfolio} projects={projects} />
      <Footer portfolio={portfolio} />
    </ThemeProvider>
  );
}
