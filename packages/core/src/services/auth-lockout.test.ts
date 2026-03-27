/** biome-ignore-all lint/security/noSecrets: Testing */

import { insertIdentity, insertTenant, insertUser, type schema } from '@axiom/database';
import { ApiError } from '@axiom/utils';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CacheKeys } from '../infrastructure/redis/utils/keys';
import { TestContext } from '../testing/test-context';

describe('AuthService Lockout Integration', () => {
  let ctx: TestContext;
  let tenant: schema.Tenant;

  beforeEach(async () => {
    ctx = await TestContext.create();
    tenant = await insertTenant(ctx.db, { id: ctx.tenantId });
    await ctx.keyService.generateKey('active');
  });

  afterEach(async () => {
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

    for (let i = 0; i < 5; i++) {
      await expect(
        ctx.authService.login({
          ...loginPayload,
          password: 'WrongPassword',
        }),
      ).rejects.toThrow(ApiError);
    }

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
