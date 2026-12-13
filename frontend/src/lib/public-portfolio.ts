import { apiFetch, ApiRequestError } from '@/lib/api';
import type {
  ApiResponse,
  PaginatedResponse,
  Project,
  PublicPortfolio,
  SitemapData,
} from '@/types/api';

export async function fetchPublicPortfolio(): Promise<PublicPortfolio | null> {
  try {
    const res = await apiFetch<ApiResponse<PublicPortfolio>>(
      '/public/portfolio',
      {
        tags: ['portfolio'],
        revalidate: 3600,
      },
    );
    return res.data;
  } catch (err) {
    if (err instanceof ApiRequestError && err.status === 404) {
      return null;
    }
    throw err;
  }
}

export async function fetchPublicProjects(params?: {
  category?: string;
  type?: string;
  featured?: boolean;
  page?: number;
  per_page?: number;
}): Promise<PaginatedResponse<Project>> {
  const query = new URLSearchParams();
  if (params?.category) query.set('category', params.category);
  if (params?.type) query.set('type', params.type);
  if (params?.featured !== undefined) {
    query.set('featured', params.featured ? '1' : '0');
  }
  if (params?.page) query.set('page', String(params.page));
  if (params?.per_page) query.set('per_page', String(params.per_page));

  const qs = query.toString();
  return apiFetch<PaginatedResponse<Project>>(
    `/public/portfolio/projects${qs ? `?${qs}` : ''}`,
    {
      tags: ['portfolio'],
      revalidate: 3600,
    },
  );
}

export async function fetchPublicProject(slug: string): Promise<Project | null> {
  try {
    const res = await apiFetch<ApiResponse<Project>>(
      `/public/portfolio/projects/${encodeURIComponent(slug)}`,
      {
        tags: ['portfolio'],
        revalidate: 3600,
      },
    );
    return res.data;
  } catch (err) {
    if (err instanceof ApiRequestError && err.status === 404) {
      return null;
    }
    throw err;
  }
}

export async function fetchSitemapData(): Promise<SitemapData> {
  const res = await apiFetch<ApiResponse<SitemapData>>('/public/sitemap', {
    tags: ['portfolio'],
    revalidate: 3600,
  });
  return res.data;
}
