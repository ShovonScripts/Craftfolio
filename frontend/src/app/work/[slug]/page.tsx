import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/portfolio/layout/Footer';
import { PortfolioNav } from '@/components/portfolio/layout/PortfolioNav';
import { ThemeProvider } from '@/components/portfolio/layout/ThemeProvider';
import { AnalyticsBeacon } from '@/components/portfolio/AnalyticsBeacon';
import { BeforeAfterSlider } from '@/components/portfolio/project/BeforeAfterSlider';
import { GalleryMasonry } from '@/components/portfolio/project/GalleryMasonry';
import { VideoPlayer } from '@/components/portfolio/project/VideoPlayer';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  fetchPublicPortfolio,
  fetchPublicProject,
} from '@/lib/public-portfolio';
import messages from '@/messages/en.json';
import type { Project, PublicPortfolio } from '@/types/api';

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
  ).replace(/\/$/, '');

  try {
    const [portfolio, project] = await Promise.all([
      fetchPublicPortfolio(),
      fetchPublicProject(slug),
    ]);

    if (!portfolio || !project) {
      return { title: messages.common.appName };
    }

    const title = `${project.title} — ${portfolio.display_name}`;
    const description = project.summary ?? project.description ?? '';
    const coverUrl =
      project.cover?.urls.lg ??
      project.cover?.urls.md ??
      project.cover?.urls.original;

    return {
      title,
      description,
      alternates: { canonical: `${siteUrl}/work/${project.slug}` },
      openGraph: {
        type: 'article',
        title,
        description,
        url: `${siteUrl}/work/${project.slug}`,
        ...(coverUrl ? { images: [{ url: coverUrl }] } : {}),
      },
      twitter: {
        card: coverUrl ? 'summary_large_image' : 'summary',
        title,
        description,
      },
    };
  } catch {
    return { title: messages.common.appName };
  }
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const t = messages.portfolio;

  let portfolio: PublicPortfolio | null = null;
  let project: Project | null = null;

  try {
    [portfolio, project] = await Promise.all([
      fetchPublicPortfolio(),
      fetchPublicProject(slug),
    ]);
  } catch {
    portfolio = null;
    project = null;
  }

  if (!portfolio || !project) {
    notFound();
  }

  const coverUrl =
    project.cover?.urls.lg ??
    project.cover?.urls.md ??
    project.cover?.urls.original;

  const hasVideo = Boolean(project.video_url);
  const beforeAfterPairs = project.before_after_pairs ?? [];
  const mediaItems = project.media_items ?? [];

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
  ).replace(/\/$/, '');

  const workLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': project.type === 'video' ? 'VideoObject' : 'CreativeWork',
    name: project.title,
    url: `${siteUrl}/work/${project.slug}`,
    ...(project.summary ? { description: project.summary } : {}),
    creator: {
      '@type': 'Person',
      name: portfolio.display_name,
    },
    ...(coverUrl
      ? {
          thumbnailUrl: coverUrl,
          image: coverUrl,
        }
      : {}),
    ...(project.created_at ? { uploadDate: project.created_at } : {}),
    ...(project.video_url ? { embedUrl: project.video_url } : {}),
  };

  return (
    <ThemeProvider portfolio={portfolio}>
      <JsonLd data={workLd} />
      <AnalyticsBeacon type="project_view" projectSlug={project.slug} />
      <PortfolioNav portfolio={portfolio} />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto max-w-[1440px] px-4 py-12 focus:outline-none sm:px-6 sm:py-16 lg:px-8"
      >
        <Link
          href="/work"
          className="inline-flex min-h-[44px] items-center rounded-md text-sm font-medium text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          ← {t.backToWork}
        </Link>

        <header className="mt-6 border-b border-[var(--border)] pb-8">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[var(--accent)]">
            {project.category && <span>{project.category.name}</span>}
            <span>·</span>
            <span>{project.type.replace('_', ' ')}</span>
          </div>

          <h1 className="font-display mt-3 text-[clamp(2rem,5vw,4.5rem)] font-bold leading-[1.04] tracking-tight text-[var(--fg)]">
            {project.title}
          </h1>

          {project.summary && (
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-[var(--fg-muted)] sm:text-lg">
              {project.summary}
            </p>
          )}

          <dl className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {project.client_name && (
              <div>
                <dt className="text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                  {t.clientLabel}
                </dt>
                <dd className="mt-1 text-sm font-medium text-[var(--fg)]">
                  {project.client_name}
                </dd>
              </div>
            )}
            {project.role && (
              <div>
                <dt className="text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                  {t.roleLabel}
                </dt>
                <dd className="mt-1 text-sm font-medium text-[var(--fg)]">
                  {project.role}
                </dd>
              </div>
            )}
            {project.year && (
              <div>
                <dt className="text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                  {t.yearLabel}
                </dt>
                <dd className="mt-1 text-sm font-medium text-[var(--fg)]">
                  {project.year}
                </dd>
              </div>
            )}
            {project.tools.length > 0 && (
              <div>
                <dt className="text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                  {t.toolsLabel}
                </dt>
                <dd className="mt-1 text-sm font-medium text-[var(--fg)]">
                  {project.tools.join(', ')}
                </dd>
              </div>
            )}
          </dl>
        </header>

        <section className="mt-10">
          {hasVideo ? (
            <VideoPlayer project={project} />
          ) : (
            coverUrl && (
              <div className="relative aspect-video w-full overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-zinc-900">
                <Image
                  src={coverUrl}
                  alt={project.cover?.alt_text || project.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 1280px"
                  className="object-cover"
                />
              </div>
            )
          )}
        </section>

        {project.description && (
          <section className="mt-12 max-w-3xl">
            <div className="whitespace-pre-line text-base leading-relaxed text-[var(--fg-muted)]">
              {project.description}
            </div>
          </section>
        )}

        {beforeAfterPairs.length > 0 && (
          <section className="mt-14 space-y-6">
            <h2 className="font-display text-2xl font-semibold tracking-tight">
              {t.beforeAfterTitle}
            </h2>
            <div className="grid gap-8">
              {beforeAfterPairs.map((pair) => (
                <BeforeAfterSlider key={pair.id} pair={pair} />
              ))}
            </div>
          </section>
        )}

        {mediaItems.length > 0 && (
          <section className="mt-14 space-y-6">
            <h2 className="font-display text-2xl font-semibold tracking-tight">
              {t.galleryTitle}
            </h2>
            <GalleryMasonry items={mediaItems} />
          </section>
        )}
      </main>
      <Footer portfolio={portfolio} />
    </ThemeProvider>
  );
}
