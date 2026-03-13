import { TestContext } from '@axiom/core';
import { eq, schema } from '@axiom/database';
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
    await ctx.uow.execute(async (scope) => {
      await scope.db
        .insert(schema.tenants)
        .values({ id: ctx.tenantId, name: 'Test', slug: 'test' });
    });

    const user = await ctx.uow.execute(async (scope) => {
      return await scope.users.create({
        email: 'sarah@example.com',
      });
    });

    await ctx.uow.execute(async (scope) => {
      await scope.users.createIdentity(user.id, 'email', 'sarah@example.com', {
        passwordHash: 'hash',
      });
    });

    await ctx.keyService.generateKey('active');

    await ctx.authService.loginWithSocial(
      ctx.tenantId,
      'google',
      'google-12345',
      'sarah@example.com',
      '127.0.0.1',
      'agent',
    );

    const usersInDb = await ctx.db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'sarah@example.com'));

    expect(usersInDb.length).toBe(1);

    const identities = await ctx.db
      .select()
      .from(schema.identities)
      .where(eq(schema.identities.userId, user.id));

    expect(identities.length).toBe(2);
  });
});
