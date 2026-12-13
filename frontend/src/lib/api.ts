import type { ApiValidationErrors } from '@/types/api';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

export class ApiRequestError extends Error {
  public readonly status: number;
  public readonly errors?: Record<string, string[]>;

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.errors = errors;
  }
}

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : null;
}

/**
 * Ensures a Sanctum CSRF cookie is present before state-changing requests.
 */
export async function ensureCsrfCookie(): Promise<void> {
  if (typeof document !== 'undefined' && getCookie('XSRF-TOKEN')) {
    return;
  }
  await fetch(`${API_BASE_URL}/sanctum/csrf-cookie`, {
    method: 'GET',
    credentials: 'include',
  });
}

export interface ApiFetchOptions extends RequestInit {
  tags?: string[];
  revalidate?: number | false;
}

/**
 * Typed fetch wrapper for the Laravel `/api/v1` REST API.
 */
export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const { tags, revalidate, headers: customHeaders, method = 'GET', ...rest } = options;

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const isStatelessEndpoint =
    normalizedPath.startsWith('/public/') ||
    normalizedPath.startsWith('/install/');
  const isMutating = !['GET', 'HEAD', 'OPTIONS'].includes(method.toUpperCase());
  if (isMutating && !isStatelessEndpoint && typeof window !== 'undefined') {
    await ensureCsrfCookie();
  }

  const headers = new Headers(customHeaders);
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }
  if (!(rest.body instanceof FormData) && !headers.has('Content-Type') && rest.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }

  const xsrfToken = !isStatelessEndpoint ? getCookie('XSRF-TOKEN') : null;
  if (xsrfToken && !headers.has('X-XSRF-TOKEN')) {
    headers.set('X-XSRF-TOKEN', xsrfToken);
  }

  const url = `${API_BASE_URL}/api/v1${normalizedPath}`;

  const nextConfig =
    tags !== undefined || revalidate !== undefined
      ? { next: { ...(tags ? { tags } : {}), ...(revalidate !== undefined ? { revalidate } : {}) } }
      : {};

  const response = await fetch(url, {
    method,
    credentials: isStatelessEndpoint ? 'omit' : 'include',
    headers,
    ...nextConfig,
    ...rest,
  });

  if (!response.ok) {
    let payload: ApiValidationErrors = {
      message: response.statusText || 'Request failed',
    };
    try {
      payload = (await response.json()) as ApiValidationErrors;
    } catch {
      // Non-JSON error body
    }
    throw new ApiRequestError(payload.message, response.status, payload.errors);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
