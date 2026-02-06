/** biome-ignore-all lint/security/noSecrets: Mocking */
import { KeyService } from '@axiom/core';
import type { KeyRepository } from '@axiom/database';
import { describe, expect, it, vi } from 'vitest';

const mockRepo = {
  findActiveKey: vi.fn(),
  findById: vi.fn(),
} as unknown as KeyRepository;

const mockRedis = {
  get: vi.fn(),
  set: vi.fn(),
  del: vi.fn(),
  // biome-ignore lint/suspicious/noExplicitAny: it's okay to use Any Type for This Mock Redis on Vitest.
} as any;

describe('KMS Resilience', () => {
  const service = new KeyService(mockRepo, mockRedis);

  it('should fallback to DB if Redis throws error on GET', async () => {
    mockRedis.get.mockRejectedValue(new Error('Connection Refused'));

    const mockKey = {
      id: 'key_1',
      privateKey: JSON.stringify({
        kid: 'key_1',
        kty: 'OKP',
        crv: 'Ed25519',
        x: '11qYAYKxCrfVS_7TyWQHOg7hcvPapiMlrwIaaPcHURo',
        d: 'nWGxne_9WmC6hEr0kuwsxERJxWl7MmkZcDusAxyuf2A',
      }),
      publicKey: JSON.stringify({
        kid: 'key_1',
        kty: 'OKP',
        crv: 'Ed25519',
        x: '11qYAYKxCrfVS_7TyWQHOg7hcvPapiMlrwIaaPcHURo',
      }),
    };

    // biome-ignore lint/suspicious/noExplicitAny: it's okay to use Any Type for This Mock Redis on Vitest.
    (mockRepo.findActiveKey as any).mockResolvedValue(mockKey);

    const result = await service.getPrivateKey();

    expect(result.kid).toBe('key_1');
  });
});
