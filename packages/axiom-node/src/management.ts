import type { schema } from '@axiom/database';
import type { AxiomClientOptions } from './client';

export class ManagementClient {
  constructor(private readonly options: AxiomClientOptions) {}

  private async request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    path: string,
    body?: unknown,
  ): Promise<T> {
    const url = `${this.options.issuerUrl}${path}`;
    const headers = {
      // biome-ignore lint/style/useNamingConvention: required
      Authorization: `Bearer ${this.options.apiKey}`,
      'X-Tenant-Id': this.options.tenantId,
      'Content-Type': 'application/json',
      'User-Agent': 'axiom-node-sdk/0.0.1',
    };

    const res = await fetch(url, { method, headers, body: JSON.stringify(body ? body : null) });

    if (!res.ok) {
      const errorData = (await res.json().catch(() => ({}))) as { message?: string };
      throw new Error(
        `Axiom Management API Error: ${method} ${path} failed with status ${res.status}. ` +
          `${errorData.message || res.statusText}`,
      );
    }

    return (await res.json()) as T;
  }

  public readonly users = {
    list: () => this.request<schema.User[]>('GET', '/v1/management/users'),

    get: (userId: string) => this.request<schema.User>('GET', `/v1/management/users/${userId}`),

    update: (userId: string, data: Partial<schema.User>) =>
      this.request<schema.User>('PATCH', `/v1/management/users/${userId}`, data),

    delete: (userId: string) => this.request<void>('DELETE', `/v1/management/users/${userId}`),
  };

  public readonly tenant = {
    get: () => this.request<schema.Tenant>('GET', '/v1/management/tenant'),

    updateBranding: (data: { primaryColor?: string; logoUrl?: string }) =>
      this.request<schema.Tenant>('PATCH', '/v1/management/tenant/branding', data),
  };
}
