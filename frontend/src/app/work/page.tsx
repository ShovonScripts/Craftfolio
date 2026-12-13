import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/portfolio/layout/Footer';
import { PortfolioNav } from '@/components/portfolio/layout/PortfolioNav';
import { ThemeProvider } from '@/components/portfolio/layout/ThemeProvider';
import { WorkFilterGrid } from '@/components/portfolio/WorkFilterGrid';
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
      return { title: messages.portfolio.workTitle };
    }
    const title = `${messages.portfolio.workTitle} — ${portfolio.display_name}`;
    const description = portfolio.headline ?? portfolio.bio ?? '';

    return {
      title,
      description,
      alternates: { canonical: `${siteUrl}/work` },
      openGraph: {
        type: 'website',
        title,
        description,
        url: `${siteUrl}/work`,
      },
    };
  } catch {
    return { title: messages.portfolio.workTitle };
  }
}

export default async function WorkPage() {
  let portfolio: PublicPortfolio | null = null;
  let projects: Project[] = [];

  try {
    portfolio = await fetchPublicPortfolio();
    if (portfolio) {
      const res = await fetchPublicProjects({ per_page: 50 });
      projects = res.data;
    }
  } catch {
    portfolio = null;
  }

  if (!portfolio) {
    notFound();
  }

  return (
    <ThemeProvider portfolio={portfolio}>
      <PortfolioNav portfolio={portfolio} />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto min-h-[75vh] max-w-[1440px] px-4 py-14 focus:outline-none sm:px-6 sm:py-20 lg:px-8"
      >
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
          {messages.portfolio.workTitle}
        </h1>
        <WorkFilterGrid
          projects={projects}
          categories={portfolio.categories}
        />
      </main>
      <Footer portfolio={portfolio} />
    </ThemeProvider>
  );
}
