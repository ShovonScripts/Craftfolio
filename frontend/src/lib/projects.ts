import { apiFetch } from '@/lib/api';
import type {
  ApiResponse,
  BeforeAfterPair,
  Category,
  CreateProjectPayload,
  PaginatedResponse,
  Project,
  ProjectMediaItem,
  Tag,
  UpdateProjectPayload,
} from '@/types/api';

export async function fetchProjects(params?: {
  type?: string;
  category?: string;
  published?: boolean;
  page?: number;
}): Promise<PaginatedResponse<Project>> {
  const query = new URLSearchParams();
  if (params?.type) query.set('type', params.type);
  if (params?.category) query.set('category', params.category);
  if (params?.published !== undefined) {
    query.set('published', params.published ? '1' : '0');
  }
  if (params?.page) query.set('page', String(params.page));

  const qs = query.toString();
  return apiFetch<PaginatedResponse<Project>>(
    `/projects${qs ? `?${qs}` : ''}`,
  );
}

export async function fetchProject(ulid: string): Promise<Project> {
  const res = await apiFetch<ApiResponse<Project>>(`/projects/${ulid}`);
  return res.data;
}

export async function createProject(
  payload: CreateProjectPayload,
): Promise<Project> {
  const res = await apiFetch<ApiResponse<Project>>('/projects', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateProject(
  ulid: string,
  payload: UpdateProjectPayload,
): Promise<Project> {
  const res = await apiFetch<ApiResponse<Project>>(`/projects/${ulid}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function deleteProject(ulid: string): Promise<void> {
  await apiFetch(`/projects/${ulid}`, { method: 'DELETE' });
}

export async function reorderProjects(order: string[]): Promise<void> {
  await apiFetch('/projects/reorder', {
    method: 'PUT',
    body: JSON.stringify({ order }),
  });
}

export async function attachProjectMedia(
  projectUlid: string,
  mediaId: string,
  caption?: string,
): Promise<ProjectMediaItem> {
  const res = await apiFetch<ApiResponse<ProjectMediaItem>>(
    `/projects/${projectUlid}/media`,
    {
      method: 'POST',
      body: JSON.stringify({ media_id: mediaId, caption }),
    },
  );
  return res.data;
}

export async function detachProjectMedia(
  projectUlid: string,
  mediaUlid: string,
): Promise<void> {
  await apiFetch(`/projects/${projectUlid}/media/${mediaUlid}`, {
    method: 'DELETE',
  });
}

export async function fetchCategories(): Promise<Category[]> {
  const res = await apiFetch<ApiResponse<Category[]>>('/categories');
  return res.data;
}

export async function fetchTags(): Promise<Tag[]> {
  const res = await apiFetch<ApiResponse<Tag[]>>('/tags');
  return res.data;
}

export async function createBeforeAfterPair(
  projectUlid: string,
  payload: {
    before_media_ulid: string;
    after_media_ulid: string;
    label_before?: string;
    label_after?: string;
  },
): Promise<BeforeAfterPair> {
  const res = await apiFetch<ApiResponse<BeforeAfterPair>>(
    `/projects/${projectUlid}/before-after`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}

export async function deleteBeforeAfterPair(
  projectUlid: string,
  pairId: number,
): Promise<void> {
  await apiFetch(`/projects/${projectUlid}/before-after/${pairId}`, {
    method: 'DELETE',
  });
}
