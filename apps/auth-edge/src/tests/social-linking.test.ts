import { TestContext } from '@axiom/core';
import * as schema from '@axiom/database';
import * as orm from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

describe('Social Identity Linking Integration', () => {
  let ctx: TestContext;

  beforeEach(async () => {
    ctx = await TestContext.create();
  });

  afterEach(async () => {
    await ctx.teardown();
  });

  it('should link a new social identity to an existing email-based user', async () => {
    await schema.insertTenant(ctx.db, { id: ctx.tenantId });

    const user = await schema.insertUser(ctx.db, ctx.tenantId, {
      email: 'sarah@example.com',
    });

    await schema.insertIdentity(ctx.db, user.id);
    await ctx.keyService.generateKey('active');

    const authService = await ctx.authService.loginWithSocial(
      ctx.tenantId,
      'google',
      'google-12345',
      'sarah@example.com',
      schema.getFakeIp(),
      schema.getFakeUserAgent(),
    );

    const isAssertIntegrity = (
      await ctx.db
        .select()
        .from(schema.users)
        .where(orm.eq(schema.users.email, 'sarah@example.com'))
    ).filter((userOnDb) => userOnDb.id === user.id && userOnDb.name === user.name);

    expect(isAssertIntegrity.length).toBe(1);

    const isAssertLinking = (
      await ctx.db.select().from(schema.identities).where(orm.eq(schema.identities.userId, user.id))
    ).filter((identities) => identities.userId === user.id);

    expect(isAssertLinking.length).toBe(2);
    expect(isAssertLinking[0].provider).toBe('email');
    expect(isAssertLinking[1].provider).toBe('google');
    expect(authService.status).toBe('SUCCESS');
    if (authService.status === 'SUCCESS') {
      expect(authService.user.id).toBe(user.id);
    }
  });
});
