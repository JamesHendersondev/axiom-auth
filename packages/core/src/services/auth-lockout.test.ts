/** biome-ignore-all lint/security/noSecrets: Testing */

import { insertIdentity, insertTenant, insertUser, type schema } from '@axiom/database';
import { ApiError } from '@axiom/utils';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { CacheKeys } from '../infrastructure/redis/utils/keys';
import { TestContext } from '../testing/test-context';

describe('AuthService Lockout Integration', () => {
  let ctx: TestContext;
  let tenant: schema.Tenant;

  beforeAll(async () => {
    ctx = await TestContext.create();
    tenant = await insertTenant(ctx.db, { id: ctx.tenantId });
    await ctx.keyService.generateKey('active');
  });

  afterAll(async () => {
    await ctx.teardown();
  });

  it('should lock the account after 5 failures and recover after expiration', async () => {
    const user = await insertUser(ctx.db, tenant.id);
    const password = 'CorrectPassword123!';
    const validHash = await ctx.passwordService.hash(password);

    await insertIdentity(ctx.db, user.id, {
      provider: 'email',
      providerId: user.email,
      passwordHash: validHash,
    });

    const loginPayload = {
      email: user.email,
      tenantId: tenant.id,
      ip: '127.0.0.1',
      userAgent: 'vitest-agent',
      lat: undefined,
      long: undefined,
    };

    const verifySpy = vi.spyOn(ctx.passwordService, 'verify').mockResolvedValue(false);

    for (let i = 0; i < 5; i++) {
      await expect(
        ctx.authService.login({
          ...loginPayload,
          password: 'WrongPassword',
        }),
      ).rejects.toThrow(ApiError);
    }

    verifySpy.mockRestore();

    await expect(
      ctx.authService.login({
        ...loginPayload,
        password: password,
      }),
    ).rejects.toThrow(ApiError);

    const lockoutKey = CacheKeys.auth.emailLockout(user.email);
    await ctx.redis.del(lockoutKey);

    const successResult = await ctx.authService.login({
      ...loginPayload,
      password: password,
    });

    expect(successResult.status).toBe('SUCCESS');
  }, 30000);
});
