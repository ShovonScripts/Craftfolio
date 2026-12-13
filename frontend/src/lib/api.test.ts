import { describe, expect, it, vi, beforeEach } from 'vitest';
import { apiFetch, ApiRequestError } from './api';

describe('apiFetch', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns parsed JSON on success', async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: { status: 'ok', version: 'v1' } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', mockFetch);

    const res = await apiFetch<{ data: { status: string; version: string } }>('/health');
    expect(res.data.status).toBe('ok');
    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:8000/api/v1/health',
      expect.objectContaining({
        method: 'GET',
        credentials: 'include',
      }),
    );
  });

  it('throws ApiRequestError on non-ok response', async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ message: 'Validation failed', errors: { email: ['Required'] } }),
        { status: 422, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', mockFetch);

    await expect(apiFetch('/auth/login')).rejects.toBeInstanceOf(ApiRequestError);
  });
});
