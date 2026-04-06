/** biome-ignore-all lint/security/noSecrets: Testing ... */
import 'reflect-metadata';
import { UserStatus } from '@axiom/config';
import { TestContext } from '@axiom/core';
import { insertIdentity, insertTenant, insertUser, type schema } from '@axiom/database';
import { ApiError } from '@axiom/utils';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { UpdateUserStatusCommand } from './update-user-status.command';

import { UpdateUserStatusHandler } from './update-user-status.handler';

describe('Administrative Ban Pipeline', () => {
  let ctx: TestContext;
  let tenant: schema.Tenant;
  let user: schema.User;
  const password = 'SecurePassword123!';

  beforeEach(async () => {
    ctx = await TestContext.create();
    tenant = await insertTenant(ctx.db, { id: ctx.tenantId });
    user = await insertUser(ctx.db, tenant.id);

    const passwordHash = await ctx.passwordService.hash(password);
    await insertIdentity(ctx.db, user.id, {
      provider: 'email',
      providerId: user.email,
      passwordHash,
    });

    await ctx.keyService.generateKey('active');
  });

  afterEach(async () => {
    await ctx.teardown();
  });

  it('should immediately block access across the system when an admin bans a user', async () => {
    const login = await ctx.authService.login({
      email: user.email,
      password: password,
      tenantId: tenant.id,
      ip: '127.0.0.1',
      userAgent: 'vitest',
      lat: undefined,
      long: undefined,
    });

    if (login.status !== 'SUCCESS') throw new Error('Login setup failed');
    const activeRefreshToken = login.refreshToken;

    const handler = new UpdateUserStatusHandler(ctx.sessionService);
    const cmd = new UpdateUserStatusCommand(user.id, UserStatus.BANNED, 'admin-1');

    await ctx.uow.execute(async (scope) => {
      await handler.handle(cmd, scope);
    });

    const loginAttempt = ctx.authService.login({
      email: user.email,
      password: password,
      tenantId: tenant.id,
      ip: '127.0.0.1',
      userAgent: 'vitest',
      lat: undefined,
      long: undefined,
    });

    await expect(loginAttempt).rejects.toThrow(ApiError);

    const refreshAttempt = ctx.authService.refreshSession(
      activeRefreshToken,
      '127.0.0.1',
      'vitest',
    );

    await expect(refreshAttempt).rejects.toThrow(ApiError);
  });
});
