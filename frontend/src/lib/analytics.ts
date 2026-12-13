import { apiFetch } from '@/lib/api';
import type {
  AnalyticsSummary,
  ApiResponse,
  TopProjectStat,
} from '@/types/api';

export type AnalyticsRange = '7d' | '30d' | '90d';

export async function trackAnalyticsEvent(
  type:
    | 'page_view'
    | 'project_view'
    | 'contact_submit'
    | 'link_click'
    | 'showreel_play',
  projectSlug?: string,
): Promise<void> {
  try {
    await apiFetch('/public/portfolio/events', {
      method: 'POST',
      body: JSON.stringify({
        type,
        ...(projectSlug ? { project_slug: projectSlug } : {}),
      }),
    });
  } catch {
    // Analytics should never block or disrupt UX.
  }
}

export async function fetchAnalyticsSummary(
  range: AnalyticsRange = '30d',
): Promise<AnalyticsSummary> {
  const res = await apiFetch<ApiResponse<AnalyticsSummary>>(
    `/analytics/summary?range=${range}`,
  );
  return res.data;
}

export async function fetchTopProjects(
  range: AnalyticsRange = '30d',
): Promise<TopProjectStat[]> {
  const res = await apiFetch<ApiResponse<TopProjectStat[]>>(
    `/analytics/top-projects?range=${range}`,
  );
  return res.data;
}
