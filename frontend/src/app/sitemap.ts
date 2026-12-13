import type { MetadataRoute } from 'next';
import { fetchSitemapData } from '@/lib/public-portfolio';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
  ).replace(/\/$/, '');

  try {
    const data = await fetchSitemapData();
    if (!data.is_published) {
      return [];
    }

    const entries: MetadataRoute.Sitemap = [
      {
        url: `${siteUrl}/`,
        lastModified: data.updated_at ? new Date(data.updated_at) : new Date(),
        changeFrequency: 'weekly',
        priority: 1.0,
      },
      {
        url: `${siteUrl}/work`,
        lastModified: data.updated_at ? new Date(data.updated_at) : new Date(),
        changeFrequency: 'weekly',
        priority: 0.9,
      },
    ];

    for (const project of data.projects) {
      entries.push({
        url: `${siteUrl}/work/${project.slug}`,
        lastModified: project.updated_at
          ? new Date(project.updated_at)
          : new Date(),
        changeFrequency: 'monthly',
        priority: 0.8,
      });
    }

    return entries;
  } catch {
    return [];
  }
}
