/** biome-ignore-all lint/style/useNamingConvention: ENV */
/** biome-ignore-all lint/security/noSecrets: Testing... */
import { Permission, RATE_LIMIT_CONFIG } from '@axiom/config';
import { TestContext } from '@axiom/core';
import { eq, insertTenant, insertUser, schema } from '@axiom/database';
import {
  assertApiResponse,
  getAuthHeaders,
  getTestBindings,
  mockExecutionContext,
} from '@axiom/utils/testing';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ClientService } from '@/lib/client.service';
import { CookieService } from '@/lib/cookie.service';
import * as servicesLib from '@/lib/services';
import requireAuth from '@/middleware/auth';
import { requirePermission } from '@/middleware/rbac';
import { servicesMiddleware } from '@/middleware/services';
import { validate } from '@/middleware/validation';
import { AuthHeadersSchema } from '@/schemas/auth';
import { app } from '../index';
import { clearServicesCache } from '../lib/services';

vi.mock('@axiom/utils', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@axiom/utils')>();
  return {
    ...actual,
    isPasswordPwned: vi.fn().mockResolvedValue(false),
  };
});

describe('Email Verification & Gated Access Suite', () => {
  let ctx: TestContext;
  let testEnv: any;
  let tenantId: string;

  beforeAll(async () => {
    ctx = await TestContext.create();

    await insertTenant(ctx.db, { id: ctx.tenantId });
    tenantId = ctx.tenantId;

    testEnv = getTestBindings(ctx.redisPrefix);
    await ctx.keyService.generateKey('active');

    /**
     * SERVICE INJECTION MOCK
     * We force the app to use the TestContext services (backed by ioredis/TCP).
     * This avoids connection protocol mismatches between Upstash/HTTP and ioredis.
     */
    vi.spyOn(servicesLib, 'createServices').mockImplementation(
      () =>
        ({
          authService: ctx.authService,
          redisService: ctx.redis,
          tokenService: ctx.tokenService,
          passwordService: ctx.passwordService,
          uof: ctx.uow,
          mfaService: ctx.mfaService,
          verificationService: ctx.verificationService,
          sessionService: ctx.sessionService,
          recoveryTokenService: ctx.recoveryTokenService,
          magicLinkService: ctx.magicLinkService,
          cookieService: new CookieService(),
          clientService: new ClientService(),
          oauthStateService: {} as any,
          stripeService: {} as any,
          entitlementService: {} as any,
        }) as any,
    );

    /**
     * SETUP TEST ROUTES
     */
    app.get(
      '/v1/test/sensitive-action',
      validate({ headerSchema: AuthHeadersSchema }),
      servicesMiddleware,
      requireAuth,
      requirePermission(Permission.ORG_UPDATE),
      (c) => c.json({ success: true }),
    );

    app.get(
      '/v1/test/profile-only',
      validate({ headerSchema: AuthHeadersSchema }),
      servicesMiddleware,
      requireAuth,
      (c) => c.json({ success: true }),
    );
  });

  beforeEach(() => {
    clearServicesCache();
  });

  afterAll(async () => {
    await ctx.teardown();
    vi.restoreAllMocks();
  });

  it('1. [RBAC] should block unverified humans from permission-guarded routes', async () => {
    const user = await insertUser(ctx.db, tenantId, { emailVerifiedAt: null });

    const token = await ctx.tokenService.signAccessToken({
      sub: user.id,
      tid: tenantId,
      ev: false,
      role: user.role,
      orgId: 'org_123',
      orgPermissions: [Permission.ORG_UPDATE],
    });

    const res = await app.request(
      '/v1/test/sensitive-action',
      {
        method: 'GET',
        headers: getAuthHeaders(tenantId, token),
      },
      testEnv,
      mockExecutionContext,
    );

    await assertApiResponse(res, 'AUTH.VERIFICATION_REQUIRED');
  });

  it('2. [RBAC] should allow verified humans to access permission-guarded routes', async () => {
    const user = await insertUser(ctx.db, tenantId, { emailVerifiedAt: new Date() });

    const token = await ctx.tokenService.signAccessToken({
      sub: user.id,
      tid: tenantId,
      ev: true,
      role: user.role,
      orgId: 'org_123',
      orgPermissions: [Permission.ORG_UPDATE],
    });

    const res = await app.request(
      '/v1/test/sensitive-action',
      {
        method: 'GET',
        headers: getAuthHeaders(tenantId, token),
      },
      testEnv,
      mockExecutionContext,
    );

    expect(res.status).toBe(200);
  });

  it('3. [Profile] should allow unverified users to access non-permissioned routes', async () => {
    const user = await insertUser(ctx.db, tenantId, { emailVerifiedAt: null });
    const token = await ctx.tokenService.signAccessToken({
      sub: user.id,
      tid: tenantId,
      ev: false,
      role: user.role,
    });

    const res = await app.request(
      '/v1/test/profile-only',
      {
        method: 'GET',
        headers: getAuthHeaders(tenantId, token),
      },
      testEnv,
      mockExecutionContext,
    );

    expect(res.status).toBe(200);
  });

  it('4. [Agent] should exempt agents from the verification gate', async () => {
    const token = await ctx.tokenService.signAgentToken('agent_123', tenantId, [
      Permission.ORG_UPDATE,
    ]);

    const res = await app.request(
      '/v1/test/sensitive-action',
      {
        method: 'GET',
        headers: getAuthHeaders(tenantId, token),
      },
      testEnv,
      mockExecutionContext,
    );

    expect(res.status).toBe(200);
  });

  it('5. [Logic] should verify email and burn token atomically', async () => {
    const user = await insertUser(ctx.db, tenantId, { emailVerifiedAt: null });

    const token = await ctx.verificationService.generateToken(user.email, tenantId);

    const res1 = await app.request(
      '/v1/auth/verify-email',
      {
        method: 'POST',
        headers: getAuthHeaders(tenantId),
        body: JSON.stringify({ token }),
      },
      testEnv,
      mockExecutionContext,
    );

    expect(res1.status).toBe(200);

    const updatedUser = await ctx.db.query.users.findFirst({
      where: eq(schema.users.id, user.id),
    });
    expect(updatedUser?.emailVerifiedAt).not.toBeNull();

    const res2 = await app.request(
      '/v1/auth/verify-email',
      {
        method: 'POST',
        headers: getAuthHeaders(tenantId),
        body: JSON.stringify({ token }),
      },
      testEnv,
      mockExecutionContext,
    );

    await assertApiResponse(res2, 'AUTH.INVALID_SESSION');
  });

  it('6. [RateLimit] should enforce cooldown on verification resends', async () => {
    const user = await insertUser(ctx.db, tenantId, { emailVerifiedAt: null });
    const token = await ctx.tokenService.signAccessToken({
      sub: user.id,
      tid: tenantId,
      ev: false,
      role: user.role,
    });

    const res1 = await app.request(
      '/v1/auth/verify-email/resend',
      {
        method: 'POST',
        headers: getAuthHeaders(tenantId, token),
      },
      testEnv,
      mockExecutionContext,
    );
    expect(res1.status).toBe(200);

    const res2 = await app.request(
      '/v1/auth/verify-email/resend',
      {
        method: 'POST',
        headers: getAuthHeaders(tenantId, token),
      },
      testEnv,
      mockExecutionContext,
    );

    await assertApiResponse(res2, 'SYSTEM.RATE_LIMIT_EXCEEDED');
    expect(res2.headers.get('Retry-After')).toBe(
      RATE_LIMIT_CONFIG.EMAIL_RESEND.DURATION_SECONDS.toString(),
    );
  });
});
