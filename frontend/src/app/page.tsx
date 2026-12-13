import Link from 'next/link';
import { Footer } from '@/components/portfolio/layout/Footer';
import { PortfolioNav } from '@/components/portfolio/layout/PortfolioNav';
import { ThemeProvider } from '@/components/portfolio/layout/ThemeProvider';
import { SectionRenderer } from '@/components/portfolio/SectionRenderer';
import {
  fetchPublicPortfolio,
  fetchPublicProjects,
} from '@/lib/public-portfolio';
import messages from '@/messages/en.json';
import type { Project, PublicPortfolio } from '@/types/api';

export const revalidate = 3600;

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

  return (
    <ThemeProvider portfolio={portfolio}>
      <PortfolioNav portfolio={portfolio} />
      <SectionRenderer portfolio={portfolio} projects={projects} />
      <Footer portfolio={portfolio} />
    </ThemeProvider>
  );
}
