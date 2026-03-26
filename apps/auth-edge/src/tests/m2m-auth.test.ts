/** biome-ignore-all lint/style/useNamingConvention: Body Req */

import { Permission } from '@axiom/config';
import { TestContext } from '@axiom/core';
import { schema } from '@axiom/database';
import { assertApiResponse, getAuthHeaders, getTestBindings } from '@axiom/utils/testing';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import app from '../index';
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

    const [tenant] = await ctx.db
      .insert(schema.tenants)
      .values({
        name: 'M2M Test Corp',
        slug: `m2m-test-${crypto.randomUUID().slice(0, 8)}`,
      })
      .returning();

    const [creator] = await ctx.db
      .insert(schema.users)
      .values({
        tenantId: tenant.id,
        email: `admin-${crypto.randomUUID()}@m2m-test.com`,
        name: 'Sarah Admin',
      })
      .returning();

    const [agent] = await ctx.db
      .insert(schema.agents)
      .values({
        tenantId: tenant.id,
        name: 'Audit-Bot',
        createdById: creator.id,
      })
      .returning();

    const hashedSecret = await ctx.passwordService.hash(rawSecret);

    await ctx.db.insert(schema.agentKeys).values({
      agentId: agent.id,
      clientId: clientId,
      clientSecretHash: hashedSecret,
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
    );

    const body = await assertApiResponse<{
      access_token: string;
      token_type: string;
      expires_in: number;
    }>(res, 'AUTH.TOKEN_ISSUED');

    if (body.success) {
      expect(body.data.access_token).toBeDefined();
      expect(body.data.token_type).toBe('Bearer');

      const claims = await ctx.tokenService.verifyToken(body.data.access_token);
      expect(claims.sub).toBe(agent.id);
      expect(claims.tid).toBe(tenant.id);
      expect(claims.isAgent).toBe(true);
      expect(claims.scopes).toContain(Permission.ORG_READ);
      expect(claims.scopes).toContain(Permission.MEMBER_READ);
    } else {
      throw new Error(`Test expected success but got error: ${body.error}`);
    }
  });

  it('should reject the handshake if the client secret is incorrect', async () => {
    const rawSecret = 'correct-secret';
    const wrongSecret = 'wrong-secret';
    const clientId = `client-id-${crypto.randomUUID()}`;

    const [tenant] = await ctx.db
      .insert(schema.tenants)
      .values({
        name: 'Failure Test Corp',
        slug: `fail-test-${crypto.randomUUID()}`,
      })
      .returning();

    const [creator] = await ctx.db
      .insert(schema.users)
      .values({
        tenantId: tenant.id,
        email: `fail-${crypto.randomUUID()}@test.com`,
      })
      .returning();

    const [agent] = await ctx.db
      .insert(schema.agents)
      .values({
        tenantId: tenant.id,
        name: 'Fail-Bot',
        createdById: creator.id,
      })
      .returning();

    const hashedSecret = await ctx.passwordService.hash(rawSecret);

    await ctx.db.insert(schema.agentKeys).values({
      agentId: agent.id,
      clientId: clientId,
      clientSecretHash: hashedSecret,
      scopes: [],
    });

    const res = await app.request(
      '/v1/auth/token',
      {
        method: 'POST',
        headers: getAuthHeaders(tenant.id),
        body: JSON.stringify({
          grant_type: 'client_credentials',
          client_id: clientId,
          client_secret: wrongSecret,
        }),
      },
      testEnv,
    );

    await assertApiResponse(res, 'AUTH.INVALID_CREDENTIALS');
    expect(res.status).toBe(401);
  });

  it('should reject the handshake if the agent belongs to a different tenant', async () => {
    const rawSecret = 'secret';
    const clientId = `cross-tenant-id-${crypto.randomUUID()}`;

    const [tenantA] = await ctx.db
      .insert(schema.tenants)
      .values({ name: 'Tenant A', slug: `slug-a-${crypto.randomUUID()}` })
      .returning();
    const [tenantB] = await ctx.db
      .insert(schema.tenants)
      .values({ name: 'Tenant B', slug: `slug-b-${crypto.randomUUID()}` })
      .returning();

    const [user] = await ctx.db
      .insert(schema.users)
      .values({ tenantId: tenantA.id, email: `a-${crypto.randomUUID()}@test.com` })
      .returning();
    const [agent] = await ctx.db
      .insert(schema.agents)
      .values({
        tenantId: tenantA.id,
        name: 'Agent A',
        createdById: user.id,
      })
      .returning();

    const hashedSecret = await ctx.passwordService.hash(rawSecret);
    await ctx.db.insert(schema.agentKeys).values({
      agentId: agent.id,
      clientId: clientId,
      clientSecretHash: hashedSecret,
      scopes: [],
    });

    const res = await app.request(
      '/v1/auth/token',
      {
        method: 'POST',
        headers: getAuthHeaders(tenantB.id),
        body: JSON.stringify({
          grant_type: 'client_credentials',
          client_id: clientId,
          client_secret: rawSecret,
        }),
      },
      testEnv,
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
    );

    await assertApiResponse(res, 'AUTH.SESSION_HIJACKED');
    expect(res.status).toBe(403);
  });
});
