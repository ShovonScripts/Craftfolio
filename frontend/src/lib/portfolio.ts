import { apiFetch } from '@/lib/api';
import type {
  ApiResponse,
  ApplyPresetResult,
  Niche,
  Portfolio,
  SectionItem,
  SetupPortfolioPayload,
  StarterPreset,
  Theme,
  UpdatePortfolioPayload,
} from '@/types/api';

export async function fetchNiches(): Promise<Niche[]> {
  const res = await apiFetch<ApiResponse<Niche[]>>('/public/niches');
  return res.data;
}

export async function fetchThemes(): Promise<Theme[]> {
  const res = await apiFetch<ApiResponse<Theme[]>>('/public/themes');
  return res.data;
}

export async function fetchOwnerPortfolio(): Promise<Portfolio> {
  const res = await apiFetch<ApiResponse<Portfolio>>('/portfolio');
  return res.data;
}

export async function setupPortfolio(
  payload: SetupPortfolioPayload,
): Promise<Portfolio> {
  const res = await apiFetch<ApiResponse<Portfolio>>('/portfolio', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateOwnerPortfolio(
  payload: UpdatePortfolioPayload,
): Promise<Portfolio> {
  const res = await apiFetch<ApiResponse<Portfolio>>('/portfolio', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function fetchSections(): Promise<SectionItem[]> {
  const res = await apiFetch<ApiResponse<SectionItem[]>>('/portfolio/sections');
  return res.data;
}

export async function updateSections(
  sections: SectionItem[],
): Promise<SectionItem[]> {
  const res = await apiFetch<ApiResponse<SectionItem[]>>('/portfolio/sections', {
    method: 'PUT',
    body: JSON.stringify({ sections }),
  });
  return res.data;
}

export async function publishPortfolio(): Promise<Portfolio> {
  const res = await apiFetch<ApiResponse<Portfolio>>('/portfolio/publish', {
    method: 'POST',
  });
  return res.data;
}

export async function unpublishPortfolio(): Promise<Portfolio> {
  const res = await apiFetch<ApiResponse<Portfolio>>('/portfolio/unpublish', {
    method: 'POST',
  });
  return res.data;
}

export async function fetchPresets(): Promise<StarterPreset[]> {
  const res = await apiFetch<ApiResponse<StarterPreset[]>>('/portfolio/presets');
  return res.data;
}

export async function applyPreset(payload: {
  preset?: string;
  replace?: boolean;
}): Promise<ApplyPresetResult> {
  const res = await apiFetch<ApiResponse<ApplyPresetResult>>(
    '/portfolio/apply-preset',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}
