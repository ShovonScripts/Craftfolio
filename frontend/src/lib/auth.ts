import { apiFetch } from '@/lib/api';
import type {
  ApiResponse,
  ForgotPasswordPayload,
  LoginPayload,
  MeData,
  ResetPasswordPayload,
  UpdatePasswordPayload,
} from '@/types/api';

export async function login(payload: LoginPayload): Promise<MeData> {
  const res = await apiFetch<ApiResponse<MeData>>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function logout(): Promise<void> {
  await apiFetch('/auth/logout', { method: 'POST' });
}

export async function forgotPassword(
  payload: ForgotPasswordPayload,
): Promise<{ message: string }> {
  const res = await apiFetch<ApiResponse<{ message: string }>>(
    '/auth/forgot-password',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}

export async function resetPassword(
  payload: ResetPasswordPayload,
): Promise<{ message: string }> {
  const res = await apiFetch<ApiResponse<{ message: string }>>(
    '/auth/reset-password',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}

export async function fetchMe(): Promise<MeData> {
  const res = await apiFetch<ApiResponse<MeData>>('/me');
  return res.data;
}

export async function updatePassword(
  payload: UpdatePasswordPayload,
): Promise<{ message: string }> {
  const res = await apiFetch<ApiResponse<{ message: string }>>(
    '/auth/password',
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
  return res.data;
}
