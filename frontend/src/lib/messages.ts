import { apiFetch } from '@/lib/api';
import type {
  ApiResponse,
  ContactMessageItem,
  PaginatedResponse,
} from '@/types/api';

export async function fetchMessages(
  page = 1,
): Promise<PaginatedResponse<ContactMessageItem>> {
  return apiFetch<PaginatedResponse<ContactMessageItem>>(
    `/messages?page=${page}`,
  );
}

export async function markMessageRead(
  id: number,
  isRead: boolean,
): Promise<ContactMessageItem> {
  const res = await apiFetch<ApiResponse<ContactMessageItem>>(
    `/messages/${id}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ is_read: isRead }),
    },
  );
  return res.data;
}

export async function deleteMessage(id: number): Promise<void> {
  await apiFetch(`/messages/${id}`, { method: 'DELETE' });
}
