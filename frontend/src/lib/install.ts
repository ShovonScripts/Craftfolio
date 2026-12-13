import { apiFetch } from '@/lib/api';
import type {
  ApiResponse,
  InstallerDbPayload,
  InstallerRunPayload,
  InstallerRunResult,
  InstallerStatus,
} from '@/types/api';

export async function fetchInstallStatus(): Promise<InstallerStatus> {
  const res = await apiFetch<ApiResponse<InstallerStatus>>('/install/status');
  return res.data;
}

export async function testInstallDatabase(
  payload: InstallerDbPayload,
): Promise<{ ok: boolean; server_version: string }> {
  const res = await apiFetch<
    ApiResponse<{ ok: boolean; server_version: string }>
  >('/install/test-db', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function runInstaller(
  payload: InstallerRunPayload,
): Promise<InstallerRunResult> {
  const res = await apiFetch<ApiResponse<InstallerRunResult>>('/install/run', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}
