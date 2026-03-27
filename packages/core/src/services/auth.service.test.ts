/** biome-ignore-all lint/security/noSecrets: Testing */
import { insertTenant } from '@axiom/database';
import { ApiError } from '@axiom/utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TestContext } from '../testing/test-context';

vi.mock('@axiom/utils', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@axiom/utils')>();
  return {
    ...actual,
    isPasswordPwned: vi.fn().mockResolvedValue(false),
  };
});

describe('AuthService Concurrency', () => {
  let ctx: TestContext;

  beforeEach(async () => {
    ctx = await TestContext.create();
  });

  afterEach(async () => {
    await ctx.teardown();
  });

  it('should handle concurrent registrations gracefully (Race Condition)', async () => {
    await insertTenant(ctx.db, { id: ctx.tenantId });

    const email = `race-${crypto.randomUUID()}@example.com`;
    const data = {
      email,
      password: 'Password123!',
      tenantId: ctx.tenantId,
      name: 'Race User',
    };

    const results = await Promise.allSettled([
      ctx.authService.register(data),
      ctx.authService.register(data),
    ]);

    const fulfilled = results.filter((r) => r.status === 'fulfilled');
    const rejected = results.filter((r) => r.status === 'rejected') as PromiseRejectedResult[];

    expect(fulfilled.length).toBe(1);
    expect(rejected.length).toBe(1);

    expect(rejected[0].reason).toBeInstanceOf(ApiError);
    expect(rejected[0].reason.code).toBe('USER_ALREADY_EXISTS');
  });
});
