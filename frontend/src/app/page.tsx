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
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#0A0A0B] px-6 text-center text-[#F5F5F4]">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E5B454]">
          {messages.common.appName}
        </p>
        <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
          {t.unpublishedTitle}
        </h1>
        <p className="mt-4 max-w-md text-sm text-[#A1A1AA]">
          {t.unpublishedBody}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/login"
            className="inline-flex min-h-[44px] items-center rounded-full bg-[#E5B454] px-6 text-sm font-semibold text-[#0A0A0B] hover:opacity-90"
          >
            {t.signInCta}
          </Link>
          <Link
            href="/setup"
            className="inline-flex min-h-[44px] items-center rounded-full border border-zinc-700 px-6 text-sm font-medium text-zinc-200 hover:border-zinc-500"
          >
            {t.setupCta}
          </Link>
        </div>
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
