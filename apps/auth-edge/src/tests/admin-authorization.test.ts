/** biome-ignore-all lint/style/useNamingConvention: Testing environment */
import { Permission, UserRole } from '@axiom/config';
import { TestContext } from '@axiom/core';
import { insertTenant, insertUser, schema } from '@axiom/database';
import {
  assertApiResponse,
  getAuthHeaders,
  getTestBindings,
  mockExecutionContext,
} from '@axiom/utils/testing';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app } from '../index';
import { clearServicesCache } from '../lib/services';

describe('Administrative Authorization Integration', () => {
  let ctx: TestContext;
  let testEnv: any;
  let tenantId: string;
  const orgId = crypto.randomUUID();

  beforeAll(async () => {
    ctx = await TestContext.create();
    tenantId = ctx.tenantId;
    testEnv = getTestBindings(ctx.redisPrefix);
    clearServicesCache();

    await ctx.keyService.generateKey('active');

    await insertTenant(ctx.db, { id: tenantId });
    await ctx.db.insert(schema.organizations).values({
      id: orgId,
      tenantId,
      name: 'Security Test Org',
      slug: 'security-test',
    });
  });

  afterAll(async () => {
    await ctx.teardown();
  });

  it('should allow an Admin with MEMBER_READ permission to view the member list', async () => {
    const admin = await insertUser(ctx.db, tenantId, { role: UserRole.ADMIN });
    const token = await ctx.tokenService.signAccessToken({
      sub: admin.id,
      tid: tenantId,
      email: admin.email,
      role: UserRole.ADMIN,
      ev: true,
      orgId: orgId,
      orgPermissions: [Permission.MEMBER_READ],
    });

    const res = await app.request(
      `/v1/orgs/${orgId}/members`,
      {
        method: 'GET',
        headers: getAuthHeaders(tenantId, token),
      },
      testEnv,
      mockExecutionContext,
    );

    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.members).toBeDefined();
  });

  it('should block a Member without permissions from viewing the member list', async () => {
    const member = await insertUser(ctx.db, tenantId, { role: UserRole.MEMBER });
    const token = await ctx.tokenService.signAccessToken({
      sub: member.id,
      tid: tenantId,
      email: member.email,
      role: UserRole.MEMBER,
      ev: true,
      orgId: orgId,
      orgPermissions: [],
    });

    const res = await app.request(
      `/v1/orgs/${orgId}/members`,
      {
        method: 'GET',
        headers: getAuthHeaders(tenantId, token),
      },
      testEnv,
      mockExecutionContext,
    );

    await assertApiResponse(res, 'AUTH.SESSION_HIJACKED');
    expect(res.status).toBe(403);
  });

  it('should block unauthenticated requests to organization routes', async () => {
    const res = await app.request(
      `/v1/orgs/${orgId}/members`,
      {
        method: 'GET',
        headers: { 'X-Tenant-Id': tenantId },
      },
      testEnv,
      mockExecutionContext,
    );

    await assertApiResponse(res, 'AUTH.AUTH_HEADER_MISSING');
    expect(res.status).toBe(401);
  });
});
