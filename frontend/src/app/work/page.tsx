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
      <main className="mx-auto min-h-[75vh] max-w-[1440px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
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
