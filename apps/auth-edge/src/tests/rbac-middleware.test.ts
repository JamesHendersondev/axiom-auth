import { Permission } from '@axiom/config';
import { TestContext } from '@axiom/core';
import {
  assertApiResponse,
  getAuthHeaders,
  getTestBindings,
  mockExecutionContext,
} from '@axiom/utils/testing';
import { beforeAll, describe, expect, it } from 'vitest';
import { app } from '../index';
import { clearServicesCache } from '../lib/services';
import requireAuth from '../middleware/auth';
import { requirePermission } from '../middleware/rbac';
import { servicesMiddleware } from '../middleware/services';
import { validate } from '../middleware/validation';
import { AuthHeadersSchema } from '../schemas/auth';

describe('RBAC Middleware Integration', () => {
  let ctx: TestContext;
  const testEnv = getTestBindings();

  beforeAll(async () => {
    ctx = await TestContext.create();
    clearServicesCache();

    await ctx.keyService.generateKey('active');

    app.get(
      '/v1/test/admin-only',
      validate({ headerSchema: AuthHeadersSchema }),
      servicesMiddleware,
      requireAuth,
      requirePermission(Permission.ORG_DELETE),
      (c) => c.json({ allowed: true }),
    );
  });

  const getScopedToken = async (permissions: Permission[] | undefined, orgId?: string) => {
    return await ctx.tokenService.signAccessToken({
      sub: crypto.randomUUID(),
      email: 'test@axiom.com',
      role: 'member' as any,
      tid: ctx.tenantId,
      orgId: orgId,
      orgPermissions: permissions,
    });
  };

  it('should allow access (200 OK) when the token contains the required permission', async () => {
    const token = await getScopedToken([Permission.ORG_DELETE], 'org_123');

    const res = await app.request(
      '/v1/test/admin-only',
      {
        method: 'GET',
        headers: getAuthHeaders(ctx.tenantId, token),
      },
      testEnv,
      mockExecutionContext as any,
    );

    expect(res.status).toBe(200);
    const body = (await res.json()) as { allowed: boolean };
    expect(body.allowed).toBe(true);
  });

  it('should block access (403 Forbidden) when the token lacks the required permission', async () => {
    const token = await getScopedToken([Permission.MEMBER_READ], 'org_123');

    const res = await app.request(
      '/v1/test/admin-only',
      {
        method: 'GET',
        headers: getAuthHeaders(ctx.tenantId, token),
      },
      testEnv,
      mockExecutionContext as any,
    );

    await assertApiResponse(res, 'AUTH.SESSION_HIJACKED');
    expect(res.status).toBe(403);
  });

  it('should block access (403 Forbidden) when the token has no organization context', async () => {
    const token = await getScopedToken(undefined, undefined);

    const res = await app.request(
      '/v1/test/admin-only',
      {
        method: 'GET',
        headers: getAuthHeaders(ctx.tenantId, token),
      },
      testEnv,
      mockExecutionContext as any,
    );

    await assertApiResponse(res, 'AUTH.SESSION_HIJACKED');
    expect(res.status).toBe(403);
  });
});
