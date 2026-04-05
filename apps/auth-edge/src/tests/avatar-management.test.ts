/** biome-ignore-all lint/style/useNamingConvention: Testing Environment */
import { TestContext } from '@axiom/core';
import { insertTenant, insertUser } from '@axiom/database';
import {
  assertApiResponse,
  getAuthHeaders,
  getTestBindings,
  mockExecutionContext,
} from '@axiom/utils/testing';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { app } from '../index';
import * as servicesLib from '../lib/services';
import { CookieService } from '../lib/cookie.service';
import { ClientService } from '../lib/client.service';

describe('Avatar Management Integration Suite', () => {
  let ctx: TestContext;
  let testEnv: any;
  let tenantId: string;

  beforeAll(async () => {
    ctx = await TestContext.create();
    tenantId = ctx.tenantId;
    testEnv = {
      ...getTestBindings(ctx.redisPrefix),
      STORAGE_PUBLIC_URL: 'https://assets.test-axiom.com',
    };

    await ctx.keyService.generateKey('active');
    await insertTenant(ctx.db, { id: tenantId });

    vi.spyOn(servicesLib, 'createServices').mockImplementation(
      () =>
        ({
          authService: ctx.authService,
          redisService: ctx.redis,
          tokenService: ctx.tokenService,
          passwordService: ctx.passwordService,
          uof: ctx.uow,
          storageService: ctx.storageService,
          cookieService: new CookieService(),
          clientService: new ClientService(),
        }) as any,
    );
  });

  afterAll(async () => {
    await ctx.teardown();
    vi.restoreAllMocks();
  });

  describe('POST /v1/user/me/avatar/upload-url', () => {
    it('should generate a valid presigned URL with AWS signature parameters', async () => {
      const user = await insertUser(ctx.db, tenantId);
      const token = await ctx.tokenService.signAccessToken({
        sub: user.id,
        tid: tenantId,
        email: user.email,
        ev: true,
      });

      const res = await app.request(
        '/v1/user/me/avatar/upload-url',
        {
          method: 'POST',
          headers: getAuthHeaders(tenantId, token),
          body: JSON.stringify({ contentType: 'image/png' }),
        },
        testEnv,
        mockExecutionContext,
      );

      const body = await assertApiResponse<{ uploadUrl: string; publicUrl: string }>(
        res,
        'SYSTEM.SUCCESS',
      );

      if (body.success) {
        expect(body.data.uploadUrl).toContain('X-Amz-Algorithm=AWS4-HMAC-SHA256');
        expect(body.data.uploadUrl).toContain('X-Amz-Signature=');

        expect(body.data.publicUrl).toContain(testEnv.STORAGE_PUBLIC_URL);
        expect(body.data.publicUrl).toContain(user.id);
      }
    });

    it('should reject non-image content types', async () => {
      const user = await insertUser(ctx.db, tenantId);
      const token = await ctx.tokenService.signAccessToken({
        sub: user.id,
        tid: tenantId,
        ev: true,
      });

      const res = await app.request(
        '/v1/user/me/avatar/upload-url',
        {
          method: 'POST',
          headers: getAuthHeaders(tenantId, token),
          body: JSON.stringify({ contentType: 'application/pdf' }),
        },
        testEnv,
        mockExecutionContext,
      );

      await assertApiResponse(res, 'SYSTEM.INVALID_REQUEST_BODY');
    });
  });

  describe('PATCH /v1/user/me/avatar', () => {
    it('should update the database when a valid internal storage URL is provided', async () => {
      const user = await insertUser(ctx.db, tenantId);
      const token = await ctx.tokenService.signAccessToken({
        sub: user.id,
        tid: tenantId,
        ev: true,
      });
      const validUrl = `${testEnv.STORAGE_PUBLIC_URL}/avatars/${tenantId}/${user.id}-photo.png`;

      const res = await app.request(
        '/v1/user/me/avatar',
        {
          method: 'PATCH',
          headers: getAuthHeaders(tenantId, token),
          body: JSON.stringify({ publicUrl: validUrl }),
        },
        testEnv,
        mockExecutionContext,
      );

      const body = await assertApiResponse<{ avatarUrl: string }>(res, 'SYSTEM.SUCCESS');
      if (body.success) {
        expect(body.data.avatarUrl).toBe(validUrl);
      }
    });

    it('should reject URLs pointing to unauthorized external domains (SSRF Protection)', async () => {
      const user = await insertUser(ctx.db, tenantId);
      const token = await ctx.tokenService.signAccessToken({
        sub: user.id,
        tid: tenantId,
        ev: true,
      });
      const evilUrl = 'https://malicious-site.com/stolen-avatar.png';

      const res = await app.request(
        '/v1/user/me/avatar',
        {
          method: 'PATCH',
          headers: getAuthHeaders(tenantId, token),
          body: JSON.stringify({ publicUrl: evilUrl }),
        },
        testEnv,
        mockExecutionContext,
      );

      await assertApiResponse(res, 'SYSTEM.INVALID_REQUEST_BODY');
    });
  });
});
