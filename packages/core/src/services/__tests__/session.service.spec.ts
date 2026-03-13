import { eq, getFakeIp, getFakeUserAgent, insertTenant, insertUser, schema } from '@axiom/database';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TestContext } from '@/testing/test-context';

describe('Session Service Unit Testing', async () => {
  let ctx: TestContext;
  let tenant: typeof schema.tenants.$inferSelect;
  let user: typeof schema.users.$inferSelect;

  beforeEach(async () => {
    ctx = await TestContext.create();
    tenant = await insertTenant(ctx.db);
    user = await insertUser(ctx.db, tenant.id);
  });

  afterEach(async () => {
    await ctx.teardown();
  });

  it('should return a raw token and save the hashed version', async () => {
    const ip = getFakeIp();
    const token = await ctx.sessionService.createSession(user.id, getFakeUserAgent(), ip);

    const sessions = (
      await ctx.db
        .select()
        .from(schema.sessions)
        .where(eq(schema.sessions.id, token.session.id))
        .limit(1)
        .execute()
    )[0];

    expect(token.refreshToken).toBeDefined();
    expect(token.session.id).toBeDefined();
    expect(token.session.id).toBe(sessions.id);
    expect(sessions.ipAddress).toBe(ip);
  });

  it('should return the session if the token is valid and not expired.', async () => {
    const ip = getFakeIp();
    const token = await ctx.sessionService.createSession(user.id, getFakeUserAgent(), ip);

    const isValid = await ctx.sessionService.validateSession(token.refreshToken);
    if (!isValid) throw new Error('Token Is not Valid');

    expect(token.refreshToken).toBeDefined();
    expect(token.session.id).toBeDefined();
    expect(isValid).toBeDefined();
    expect(token.session.id).toBe(isValid.id);
  });
});
