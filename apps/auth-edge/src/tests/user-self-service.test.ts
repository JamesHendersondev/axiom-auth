/** biome-ignore-all lint/style/useNamingConvention: Testing Environment */
import { TestContext } from '@axiom/core';
import { eq, insertTenant, insertUser, schema } from '@axiom/database';
import {
  assertApiResponse,
  getAuthHeaders,
  getTestBindings,
  mockExecutionContext,
} from '@axiom/utils/testing';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app } from '../index';
import { clearServicesCache } from '../lib/services';

interface ProfileDTO {
  id: string;
  email: string;
  name: string | null;
  role: string;
}

interface SessionDTO {
  id: string;
  ipAddress: string | null;
  userAgent: string | null;
  isCurrent: boolean;
  lastActiveAt: string | Date;
}

describe('User Self-Service - Professional Chaos Suite', () => {
  let ctx: TestContext;
  let testEnv: any;
  let tenantId: string;

  beforeAll(async () => {
    ctx = await TestContext.create();
    tenantId = ctx.tenantId;
    testEnv = getTestBindings(ctx.redisPrefix);
    clearServicesCache();
    await ctx.keyService.generateKey('active');

    await insertTenant(ctx.db, { id: tenantId });
  });

  afterAll(async () => {
    await ctx.teardown();
  });

  describe('GET /v1/user/me (Identity Integrity)', () => {
    it('should return the latest profile data and match the database exactly', async () => {
      const user = await insertUser(ctx.db, tenantId, { name: 'Anna Architect' });
      const token = await ctx.tokenService.signAccessToken({
        sub: user.id,
        tid: tenantId,
        email: user.email,
        role: user.role,
        ev: true,
      });

      const res = await app.request(
        '/v1/user/me',
        {
          headers: getAuthHeaders(tenantId, token),
        },
        testEnv,
        mockExecutionContext,
      );

      const body = await assertApiResponse<ProfileDTO>(res, 'SYSTEM.SUCCESS');

      if (body.success) {
        expect(body.data.name).toBe('Anna Architect');
        expect(body.data.email).toBe(user.email);
      }
    });

    it('should fail with 404 if the user record was purged but the token is still valid', async () => {
      const user = await insertUser(ctx.db, tenantId);
      const token = await ctx.tokenService.signAccessToken({
        sub: user.id,
        tid: tenantId,
        email: user.email,
        role: user.role,
        ev: true,
      });

      await ctx.db.delete(schema.users).where(eq(schema.users.id, user.id));

      const res = await app.request(
        '/v1/user/me',
        {
          headers: getAuthHeaders(tenantId, token),
        },
        testEnv,
        mockExecutionContext,
      );

      await assertApiResponse(res, 'AUTH.USER_NOT_FOUND');
    });
  });

  describe('PATCH /v1/user/me (Mutation Boundaries)', () => {
    it('should successfully update the display name', async () => {
      const user = await insertUser(ctx.db, tenantId);
      const token = await ctx.tokenService.signAccessToken({
        sub: user.id,
        tid: tenantId,
        email: user.email,
        role: user.role,
        ev: true,
      });

      const res = await app.request(
        '/v1/user/me',
        {
          method: 'PATCH',
          headers: getAuthHeaders(tenantId, token),
          body: JSON.stringify({ name: 'New Identity' }),
        },
        testEnv,
        mockExecutionContext,
      );

      const body = await assertApiResponse<ProfileDTO>(res, 'SYSTEM.SUCCESS');
      if (body.success) {
        expect(body.data.name).toBe('New Identity');
      }
    });

    it('should reject a name that is only 1 character (Min Length Violation)', async () => {
      const user = await insertUser(ctx.db, tenantId);
      const token = await ctx.tokenService.signAccessToken({
        sub: user.id,
        tid: tenantId,
        email: user.email,
        role: user.role,
        ev: true,
      });

      const res = await app.request(
        '/v1/user/me',
        {
          method: 'PATCH',
          headers: getAuthHeaders(tenantId, token),
          body: JSON.stringify({ name: 'X' }),
        },
        testEnv,
        mockExecutionContext,
      );

      await assertApiResponse(res, 'SYSTEM.INVALID_REQUEST_BODY');
    });

    it('should reject a name exceeding 100 characters (Max Length Violation)', async () => {
      const user = await insertUser(ctx.db, tenantId);
      const token = await ctx.tokenService.signAccessToken({
        sub: user.id,
        tid: tenantId,
        email: user.email,
        role: user.role,
        ev: true,
      });

      const res = await app.request(
        '/v1/user/me',
        {
          method: 'PATCH',
          headers: getAuthHeaders(tenantId, token),
          body: JSON.stringify({ name: 'a'.repeat(101) }),
        },
        testEnv,
        mockExecutionContext,
      );

      await assertApiResponse(res, 'SYSTEM.INVALID_REQUEST_BODY');
    });
  });

  describe('GET /v1/user/me/sessions (Session Auditing)', () => {
    it('should flag the current session correctly using cookie-to-db comparison', async () => {
      const user = await insertUser(ctx.db, tenantId);

      const current = await ctx.authService.finalizeAuthentication(user, '1.1.1.1', 'Chrome/Mac');

      await ctx.sessionService.createSession(user.id, 'Safari/iPhone', '2.2.2.2');

      const res = await app.request(
        '/v1/user/me/sessions',
        {
          headers: {
            ...getAuthHeaders(tenantId, current.accessToken),
            Cookie: `__Host-refresh_token=${current.refreshToken}`,
          },
        },
        testEnv,
        mockExecutionContext,
      );

      const body = await assertApiResponse<SessionDTO[]>(res, 'SYSTEM.SUCCESS');
      if (body.success) {
        const currentDevice = body.data.find((s) => s.userAgent === 'Chrome/Mac');
        const otherDevice = body.data.find((s) => s.userAgent === 'Safari/iPhone');

        expect(currentDevice?.isCurrent).toBe(true);
        expect(otherDevice?.isCurrent).toBe(false);
      }
    });

    it('should return false for all "isCurrent" flags if the refresh cookie is missing', async () => {
      const user = await insertUser(ctx.db, tenantId);
      await ctx.sessionService.createSession(user.id, 'Device A', '1.1.1.1');
      const token = await ctx.tokenService.signAccessToken({
        sub: user.id,
        tid: tenantId,
        email: user.email,
        role: user.role,
        ev: true,
      });

      const res = await app.request(
        '/v1/user/me/sessions',
        {
          headers: getAuthHeaders(tenantId, token),
        },
        testEnv,
        mockExecutionContext,
      );

      const body = await assertApiResponse<SessionDTO[]>(res, 'SYSTEM.SUCCESS');
      if (body.success) {
        expect(body.data[0].isCurrent).toBe(false);
      }
    });

    it('should strictly sanitize output and never leak token hashes', async () => {
      const user = await insertUser(ctx.db, tenantId);
      const token = await ctx.tokenService.signAccessToken({
        sub: user.id,
        tid: tenantId,
        email: user.email,
        role: user.role,
        ev: true,
      });
      await ctx.sessionService.createSession(user.id, 'Test', '0.0.0.0');

      const res = await app.request(
        '/v1/user/me/sessions',
        {
          headers: getAuthHeaders(tenantId, token),
        },
        testEnv,
        mockExecutionContext,
      );

      const rawJson = (await res.json()) as any;
      const firstSession = rawJson.data[0];

      expect(firstSession).not.toHaveProperty('tokenHash');
      expect(firstSession).not.toHaveProperty('deviceFingerprint');
    });
  });

  describe('DELETE /v1/user/me/sessions/:id (Targeted Revocation)', () => {
    it('should allow a user to revoke their own specific session', async () => {
      const user = await insertUser(ctx.db, tenantId);
      const session = await ctx.sessionService.createSession(user.id, 'Burner Phone', '4.4.4.4');
      const token = await ctx.tokenService.signAccessToken({
        sub: user.id,
        tid: tenantId,
        email: user.email,
        role: user.role,
        ev: true,
      });

      const res = await app.request(
        `/v1/user/me/sessions/${session.session.id}`,
        {
          method: 'DELETE',
          headers: getAuthHeaders(tenantId, token),
        },
        testEnv,
        mockExecutionContext,
      );

      await assertApiResponse(res, 'SYSTEM.SUCCESS');

      const check = await ctx.db.query.sessions.findFirst({
        where: eq(schema.sessions.id, session.session.id),
      });
      expect(check).toBeUndefined();
    });

    it("should protect against IDOR by refusing to delete another user's session", async () => {
      const victim = await insertUser(ctx.db, tenantId, { email: 'victim@test.com' });
      const attacker = await insertUser(ctx.db, tenantId, { email: 'attacker@test.com' });
      const vSession = await ctx.sessionService.createSession(victim.id, 'Victim PC', '5.5.5.5');

      const aToken = await ctx.tokenService.signAccessToken({
        sub: attacker.id,
        tid: tenantId,
        email: attacker.email,
        role: attacker.role,
        ev: true,
      });

      const res = await app.request(
        `/v1/user/me/sessions/${vSession.session.id}`,
        {
          method: 'DELETE',
          headers: getAuthHeaders(tenantId, aToken),
        },
        testEnv,
        mockExecutionContext,
      );

      await assertApiResponse(res, 'SYSTEM.SUCCESS');

      const check = await ctx.db.query.sessions.findFirst({
        where: eq(schema.sessions.id, vSession.session.id),
      });
      expect(check).toBeDefined();
      expect(check?.userId).toBe(victim.id);
    });

    it('should return success for a non-existent session ID (Enumeration Protection)', async () => {
      const user = await insertUser(ctx.db, tenantId);
      const token = await ctx.tokenService.signAccessToken({
        sub: user.id,
        tid: tenantId,
        email: user.email,
        role: user.role,
        ev: true,
      });

      const res = await app.request(
        `/v1/user/me/sessions/${crypto.randomUUID()}`,
        {
          method: 'DELETE',
          headers: getAuthHeaders(tenantId, token),
        },
        testEnv,
        mockExecutionContext,
      );

      await assertApiResponse(res, 'SYSTEM.SUCCESS');
    });
  });

  describe('POST /v1/user/me/sessions/revoke-others (The Kill Switch)', () => {
    it('should purge all sessions except the one associated with the request cookie', async () => {
      const user = await insertUser(ctx.db, tenantId);

      const current = await ctx.authService.finalizeAuthentication(user, '1.1.1.1', 'Keep Me');
      await ctx.sessionService.createSession(user.id, 'Delete Me 1', '2.2.2.2');
      await ctx.sessionService.createSession(user.id, 'Delete Me 2', '3.3.3.3');

      const res = await app.request(
        '/v1/user/me/sessions/revoke-others',
        {
          method: 'POST',
          headers: {
            ...getAuthHeaders(tenantId, current.accessToken),
            Cookie: `__Host-refresh_token=${current.refreshToken}`,
          },
        },
        testEnv,
        mockExecutionContext,
      );

      await assertApiResponse(res, 'SYSTEM.SUCCESS');

      const remaining = await ctx.db.query.sessions.findMany({
        where: eq(schema.sessions.userId, user.id),
      });

      expect(remaining).toHaveLength(1);
      expect(remaining[0].userAgent).toBe('Keep Me');
    });

    it('should fail with 401 if the user attempts to revoke others without a valid session cookie', async () => {
      const user = await insertUser(ctx.db, tenantId);
      const token = await ctx.tokenService.signAccessToken({
        sub: user.id,
        tid: tenantId,
        email: user.email,
        role: user.role,
        ev: true,
      });

      const res = await app.request(
        '/v1/user/me/sessions/revoke-others',
        {
          method: 'POST',
          headers: getAuthHeaders(tenantId, token),
        },
        testEnv,
        mockExecutionContext,
      );

      await assertApiResponse(res, 'AUTH.INVALID_SESSION');
    });
  });
});
