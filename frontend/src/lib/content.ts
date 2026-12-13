import { apiFetch } from '@/lib/api';
import type {
  ApiResponse,
  Category,
  ClientItem,
  ServiceItem,
  SkillItem,
  SocialLinkItem,
  Tag,
  TestimonialItem,
} from '@/types/api';

// Services
export async function fetchServices(): Promise<ServiceItem[]> {
  const res = await apiFetch<ApiResponse<ServiceItem[]>>('/services');
  return res.data;
}

export async function createService(payload: {
  title: string;
  description?: string | null;
  price_from?: number | null;
  currency?: string;
  unit?: string | null;
  is_visible?: boolean;
}): Promise<ServiceItem> {
  const res = await apiFetch<ApiResponse<ServiceItem>>('/services', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateService(
  id: number,
  payload: Partial<{
    title: string;
    description: string | null;
    price_from: number | null;
    currency: string;
    unit: string | null;
    is_visible: boolean;
  }>,
): Promise<ServiceItem> {
  const res = await apiFetch<ApiResponse<ServiceItem>>(`/services/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function deleteService(id: number): Promise<void> {
  await apiFetch(`/services/${id}`, { method: 'DELETE' });
}

export async function reorderServices(order: number[]): Promise<void> {
  await apiFetch('/services/reorder', {
    method: 'PUT',
    body: JSON.stringify({ order }),
  });
}

// Testimonials
export async function fetchTestimonials(): Promise<TestimonialItem[]> {
  const res = await apiFetch<ApiResponse<TestimonialItem[]>>('/testimonials');
  return res.data;
}

export async function createTestimonial(payload: {
  author_name: string;
  author_role?: string | null;
  author_company?: string | null;
  avatar_media_ulid?: string | null;
  quote: string;
  rating?: number | null;
  is_visible?: boolean;
}): Promise<TestimonialItem> {
  const res = await apiFetch<ApiResponse<TestimonialItem>>('/testimonials', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateTestimonial(
  id: number,
  payload: Partial<{
    author_name: string;
    author_role: string | null;
    author_company: string | null;
    avatar_media_ulid: string | null;
    quote: string;
    rating: number | null;
    is_visible: boolean;
  }>,
): Promise<TestimonialItem> {
  const res = await apiFetch<ApiResponse<TestimonialItem>>(
    `/testimonials/${id}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}

export async function deleteTestimonial(id: number): Promise<void> {
  await apiFetch(`/testimonials/${id}`, { method: 'DELETE' });
}

export async function reorderTestimonials(order: number[]): Promise<void> {
  await apiFetch('/testimonials/reorder', {
    method: 'PUT',
    body: JSON.stringify({ order }),
  });
}

// Clients
export async function fetchClients(): Promise<ClientItem[]> {
  const res = await apiFetch<ApiResponse<ClientItem[]>>('/clients');
  return res.data;
}

export async function createClient(payload: {
  name: string;
  url?: string | null;
  logo_media_ulid?: string | null;
}): Promise<ClientItem> {
  const res = await apiFetch<ApiResponse<ClientItem>>('/clients', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateClient(
  id: number,
  payload: Partial<{
    name: string;
    url: string | null;
    logo_media_ulid: string | null;
  }>,
): Promise<ClientItem> {
  const res = await apiFetch<ApiResponse<ClientItem>>(`/clients/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function deleteClient(id: number): Promise<void> {
  await apiFetch(`/clients/${id}`, { method: 'DELETE' });
}

export async function reorderClients(order: number[]): Promise<void> {
  await apiFetch('/clients/reorder', {
    method: 'PUT',
    body: JSON.stringify({ order }),
  });
}

// Skills
export async function fetchSkills(): Promise<SkillItem[]> {
  const res = await apiFetch<ApiResponse<SkillItem[]>>('/skills');
  return res.data;
}

export async function createSkill(payload: {
  name: string;
  level?: number | null;
  group?: string | null;
}): Promise<SkillItem> {
  const res = await apiFetch<ApiResponse<SkillItem>>('/skills', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateSkill(
  id: number,
  payload: Partial<{
    name: string;
    level: number | null;
    group: string | null;
  }>,
): Promise<SkillItem> {
  const res = await apiFetch<ApiResponse<SkillItem>>(`/skills/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function deleteSkill(id: number): Promise<void> {
  await apiFetch(`/skills/${id}`, { method: 'DELETE' });
}

export async function reorderSkills(order: number[]): Promise<void> {
  await apiFetch('/skills/reorder', {
    method: 'PUT',
    body: JSON.stringify({ order }),
  });
}

// Social links
export async function fetchSocialLinks(): Promise<SocialLinkItem[]> {
  const res = await apiFetch<ApiResponse<SocialLinkItem[]>>('/social-links');
  return res.data;
}

export async function createSocialLink(payload: {
  platform: string;
  url: string;
}): Promise<SocialLinkItem> {
  const res = await apiFetch<ApiResponse<SocialLinkItem>>('/social-links', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateSocialLink(
  id: number,
  payload: Partial<{ platform: string; url: string }>,
): Promise<SocialLinkItem> {
  const res = await apiFetch<ApiResponse<SocialLinkItem>>(
    `/social-links/${id}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}

export async function deleteSocialLink(id: number): Promise<void> {
  await apiFetch(`/social-links/${id}`, { method: 'DELETE' });
}

export async function reorderSocialLinks(order: number[]): Promise<void> {
  await apiFetch('/social-links/reorder', {
    method: 'PUT',
    body: JSON.stringify({ order }),
  });
}

// Categories & Tags
export async function createCategory(name: string): Promise<Category> {
  const res = await apiFetch<ApiResponse<Category>>('/categories', {
    method: 'POST',
    body: JSON.stringify({ name }),
  });
  return res.data;
}

export async function deleteCategory(id: number): Promise<void> {
  await apiFetch(`/categories/${id}`, { method: 'DELETE' });
}

export async function createTag(name: string): Promise<Tag> {
  const res = await apiFetch<ApiResponse<Tag>>('/tags', {
    method: 'POST',
    body: JSON.stringify({ name }),
  });
  return res.data;
}

export async function deleteTag(id: number): Promise<void> {
  await apiFetch(`/tags/${id}`, { method: 'DELETE' });
}
