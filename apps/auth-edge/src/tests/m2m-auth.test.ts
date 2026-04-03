/** biome-ignore-all lint/style/useNamingConvention: Body Req */

import { Permission } from '@axiom/config';
import { TestContext } from '@axiom/core';
import { insertAgent, insertAgentKey, insertTenant, insertUser } from '@axiom/database';
import {
  assertApiResponse,
  getAuthHeaders,
  getTestBindings,
  mockExecutionContext,
} from '@axiom/utils/testing';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { app } from '../index';
import { clearServicesCache } from '../lib/services';
import requireAuth from '../middleware/auth';
import { requirePermission } from '../middleware/rbac';
import { servicesMiddleware } from '../middleware/services';
import { validate } from '../middleware/validation';
import { AuthHeadersSchema } from '../schemas/auth';
import type { AppBindings } from '../types';

describe('M2M Authentication & Scoped Resilience', () => {
  let ctx: TestContext;
  let testEnv: AppBindings;

  beforeAll(async () => {
    app.get(
      '/v1/test/agent-read',
      validate({ headerSchema: AuthHeadersSchema }),
      servicesMiddleware,
      requireAuth,
      requirePermission(Permission.ORG_READ),
      (c) => c.json({ allowed: true }),
    );

    app.get(
      '/v1/test/agent-delete',
      validate({ headerSchema: AuthHeadersSchema }),
      servicesMiddleware,
      requireAuth,
      requirePermission(Permission.ORG_DELETE),
      (c) => c.json({ allowed: true }),
    );
  });

  beforeEach(async () => {
    ctx = await TestContext.create();
    await ctx.keyService.generateKey('active');
    testEnv = getTestBindings(ctx.redisPrefix) as unknown as AppBindings;
    clearServicesCache();
  });

  afterEach(async () => {
    await ctx.teardown();
  });

  it('should issue a scoped token for valid agent credentials', async () => {
    const rawSecret = `ax_secret_${crypto.randomUUID()}`;
    const clientId = `ax_client_${crypto.randomUUID()}`;

    const tenant = await insertTenant(ctx.db);
    const creator = await insertUser(ctx.db, tenant.id);
    const agent = await insertAgent(ctx.db, tenant.id, creator.id);

    const hashedSecret = await ctx.passwordService.hash(rawSecret);
    await insertAgentKey(ctx.db, agent.id, clientId, hashedSecret, {
      scopes: [Permission.ORG_READ, Permission.MEMBER_READ],
    });

    const res = await app.request(
      '/v1/auth/token',
      {
        method: 'POST',
        headers: getAuthHeaders(tenant.id),
        body: JSON.stringify({
          grant_type: 'client_credentials',
          client_id: clientId,
          client_secret: rawSecret,
        }),
      },
      testEnv,
      mockExecutionContext as any,
    );

    const body = await assertApiResponse<{ access_token: string }>(res, 'AUTH.TOKEN_ISSUED');

    if (body.success) {
      expect(body.data.access_token).toBeDefined();

      const claims = await ctx.tokenService.verifyToken(body.data.access_token);
      expect(claims.sub).toBe(agent.id);
      expect(claims.tid).toBe(tenant.id);
      expect(claims.isAgent).toBe(true);
      expect(claims.scopes).toContain(Permission.ORG_READ);
      expect(claims.scopes).toContain(Permission.MEMBER_READ);
    } else {
      throw new Error('Handshake failed');
    }
  });

  it('should reject the handshake if the client secret is incorrect', async () => {
    const clientId = `ax_client_${crypto.randomUUID()}`;
    const tenant = await insertTenant(ctx.db);
    const creator = await insertUser(ctx.db, tenant.id);
    const agent = await insertAgent(ctx.db, tenant.id, creator.id);

    const hashedSecret = await ctx.passwordService.hash('correct-secret');
    await insertAgentKey(ctx.db, agent.id, clientId, hashedSecret);

    const res = await app.request(
      '/v1/auth/token',
      {
        method: 'POST',
        headers: getAuthHeaders(tenant.id),
        body: JSON.stringify({
          grant_type: 'client_credentials',
          client_id: clientId,
          client_secret: 'wrong-secret',
        }),
      },
      testEnv,
      mockExecutionContext as any,
    );

    await assertApiResponse(res, 'AUTH.INVALID_CREDENTIALS');
    expect(res.status).toBe(401);
  });

  it('should reject the handshake if the agent belongs to a different tenant', async () => {
    const clientId = `ax_client_${crypto.randomUUID()}`;
    const tenantA = await insertTenant(ctx.db);
    const tenantB = await insertTenant(ctx.db);
    const user = await insertUser(ctx.db, tenantA.id);
    const agent = await insertAgent(ctx.db, tenantA.id, user.id);

    const hashedSecret = await ctx.passwordService.hash('secret');
    await insertAgentKey(ctx.db, agent.id, clientId, hashedSecret);

    const res = await app.request(
      '/v1/auth/token',
      {
        method: 'POST',
        headers: getAuthHeaders(tenantB.id),
        body: JSON.stringify({
          grant_type: 'client_credentials',
          client_id: clientId,
          client_secret: 'secret',
        }),
      },
      testEnv,
      mockExecutionContext as any,
    );

    await assertApiResponse(res, 'AUTH.INVALID_CREDENTIALS');
  });

  it('should allow agent access when the required scope is present in the token', async () => {
    const agentId = crypto.randomUUID();
    const token = await ctx.tokenService.signAgentToken(agentId, ctx.tenantId, [
      Permission.ORG_READ,
    ]);

    const res = await app.request(
      '/v1/test/agent-read',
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

  it('should block agent access when the required scope is missing (Scope Mismatch)', async () => {
    const agentId = crypto.randomUUID();
    const token = await ctx.tokenService.signAgentToken(agentId, ctx.tenantId, [
      Permission.ORG_READ,
    ]);

    const res = await app.request(
      '/v1/test/agent-delete',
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

  it('should block agent access to human-only routes requiring organization context', async () => {
    const agentId = crypto.randomUUID();
    const token = await ctx.tokenService.signAgentToken(agentId, ctx.tenantId, [
      Permission.ORG_READ,
    ]);

    const res = await app.request(
      '/v1/orgs/some-org-id/members',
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
