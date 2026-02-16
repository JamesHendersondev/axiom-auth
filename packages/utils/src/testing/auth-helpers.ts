import { AUTH_CONFIG } from '@axiom/config';

export const extractRefreshCookie = (headers: Record<string, string>): string | undefined => {
  const setCookie = headers['set-cookie'];
  if (!setCookie) return undefined;

  const cookies = setCookie.split(',');
  const refreshCookie = cookies.find((c) => c.trim().startsWith(`${AUTH_CONFIG.COOKIE_NAME}=`));

  return refreshCookie ? refreshCookie.split(';')[0].trim() : undefined;
};

export const getAuthHeaders = (tenantId: string, token?: string) => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Tenant-Id': tenantId,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};
