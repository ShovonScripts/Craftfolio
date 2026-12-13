import { apiFetch } from '@/lib/api';
import type {
  ApiResponse,
  MediaAsset,
  MediaUploadSign,
  OEmbedResult,
} from '@/types/api';

export async function signMediaUpload(): Promise<MediaUploadSign> {
  const res = await apiFetch<ApiResponse<MediaUploadSign>>(
    '/media/uploads/sign',
    { method: 'POST' },
  );
  return res.data;
}

export async function uploadMediaFile(
  file: File,
  altText?: string,
): Promise<MediaAsset> {
  const formData = new FormData();
  formData.append('file', file);
  if (altText) {
    formData.append('alt_text', altText);
  }

  const res = await apiFetch<ApiResponse<MediaAsset>>('/media', {
    method: 'POST',
    body: formData,
  });
  return res.data;
}

export async function fetchMediaAsset(ulid: string): Promise<MediaAsset> {
  const res = await apiFetch<ApiResponse<MediaAsset>>(`/media/${ulid}`);
  return res.data;
}

export async function deleteMediaAsset(ulid: string): Promise<void> {
  await apiFetch(`/media/${ulid}`, { method: 'DELETE' });
}

export async function resolveOEmbed(url: string): Promise<OEmbedResult> {
  const res = await apiFetch<ApiResponse<OEmbedResult>>('/media/oembed', {
    method: 'POST',
    body: JSON.stringify({ url }),
  });
  return res.data;
}
