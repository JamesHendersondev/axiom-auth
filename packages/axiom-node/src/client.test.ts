/** biome-ignore-all lint/security/noSecrets: TESTING */
/** biome-ignore-all lint/style/useNamingConvention: TESTING */
import { base64url } from 'jose';
import { V4 } from 'paseto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AxiomClient } from './client';

vi.mock('paseto', () => ({
  V4: {
    verify: vi.fn(),
  },
}));

describe('AxiomClient', () => {
  const options = {
    issuerUrl: 'https://auth.axiom.test',
    tenantId: 'tenant-123',
    apiKey: 'ax_live_test_key',
  };

  const mockJwk = {
    kty: 'OKP',
    crv: 'Ed25519',
    x: '11qYAYKxCrfVS_7TyWQHOg7hcvPapiMlrwIaaPcHURo',
    kid: 'test-key-id',
  };

  const validFooter = base64url.encode(JSON.stringify({ kid: 'test-key-id' }));
  const dummyToken = `v4.public.payload.${validFooter}`;

  beforeEach(() => {
    vi.clearAllMocks();

    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              data: {
                keys: [mockJwk],
              },
            }),
        }),
      ),
    );

    vi.mocked(V4.verify).mockResolvedValue({
      sub: 'user_123',
      email: 'test@example.com',
      role: 'admin',
      tid: 'tenant-123',
      scope: 'access',
    } as any);
  });

  it('should fetch JWKS only once for multiple verifications', async () => {
    const client = new AxiomClient(options);

    await client.verifyAccessToken(dummyToken);
    await client.verifyAccessToken(dummyToken);
    await client.verifyAccessToken(dummyToken);

    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });

  it('should throw an error if the token format is invalid', async () => {
    const client = new AxiomClient(options);

    await expect(client.verifyAccessToken('not.enough.parts')).rejects.toThrow(
      'Axiom SDK: Invalid token structure. Expected PASETO v4 Public token.',
    );
  });

  it('should throw an error if kid is missing from the token footer', async () => {
    const client = new AxiomClient(options);
    const badFooter = base64url.encode(JSON.stringify({ foo: 'bar' }));
    const badToken = `v4.public.payload.${badFooter}`;

    await expect(client.verifyAccessToken(badToken)).rejects.toThrow(
      'Axiom SDK: Failed to parse token metadata (footer).',
    );
  });

  it('should refresh JWKS if a new kid is encountered', async () => {
    const client = new AxiomClient(options);

    const newKeyId = 'new-key-id';
    const newFooter = base64url.encode(JSON.stringify({ kid: newKeyId }));
    const newToken = `v4.public.payload.${newFooter}`;

    vi.mocked(globalThis.fetch).mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          data: { keys: [mockJwk] },
        }),
    } as Response);

    vi.mocked(globalThis.fetch).mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          data: { keys: [mockJwk, { ...mockJwk, kid: newKeyId }] },
        }),
    } as Response);

    await client.verifyAccessToken(dummyToken);
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);

    await client.verifyAccessToken(newToken);
    expect(globalThis.fetch).toHaveBeenCalledTimes(2);
  });
});
