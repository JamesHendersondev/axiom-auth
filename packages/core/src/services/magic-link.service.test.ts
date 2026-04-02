import { createUserData, insertTenant, type schema } from '@axiom/database';
import { ApiError, MESSAGES } from '@axiom/utils';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TestContext } from '@/testing/test-context';

describe('Magic Link Testing', () => {
  let ctx: TestContext;
  let tenant: schema.Tenant;

  beforeEach(async () => {
    ctx = await TestContext.create();
    tenant = await insertTenant(ctx.db, { id: ctx.tenantId });
  });

  afterEach(async () => {
    await ctx.teardown();
  });

  it('should fail if the same token is used twice', async () => {
    const dummyUser = createUserData(tenant.id);
    const token = await ctx.magicLinkService.createToken(dummyUser.email, tenant.id);

    const firstResult = await ctx.magicLinkService.verifyToken(token);
    expect(firstResult.email).toBe(dummyUser.email);

    await expect(ctx.magicLinkService.verifyToken(token)).rejects.toThrow(ApiError);

    try {
      await ctx.magicLinkService.verifyToken(token);
    } catch (err) {
      const error = err as ApiError;
      expect(error.code).toBe(MESSAGES.AUTH.INVALID_SESSION.code);
      expect(error.statusCode).toBe(MESSAGES.AUTH.INVALID_SESSION.status);
    }
  });

  it('should record a MAGIC_LINK_REQUESTED event in the outbox', async () => {
    const dummyUser = createUserData(tenant.id);
    const token = await ctx.magicLinkService.createToken(dummyUser.email, tenant.id);

    const events = await ctx.db.query.outbox.findMany({
      where: (outbox, { eq }) => eq(outbox.tenantId, tenant.id),
    });

    expect(events).toHaveLength(1);
    expect(events[0].eventName).toBe('AUTH.MAGIC_LINK_REQUESTED');

    const payload = events[0].payload as any;
    expect(payload.email).toBe(dummyUser.email);
    expect(payload.token).toBe(token);
  });
});
