import { TestContext } from '@axiom/core';
import { eq, schema } from '@axiom/database';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@axiom/utils', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@axiom/utils')>();
  return { ...actual, isPasswordPwned: vi.fn().mockResolvedValue(false) };
});

describe('Social Identity Linking Integration', () => {
  let ctx: TestContext;

  beforeEach(async () => {
    ctx = await TestContext.create();
  });

  afterEach(async () => {
    await ctx.teardown();
  });

  it('should link a new social identity to an existing email-based user', async () => {
    const uniqueSlug = `social-link-${crypto.randomUUID()}`;
    const email = `sarah-${crypto.randomUUID()}@example.com`;

    await ctx.uow.execute(async (scope) => {
      await scope.db
        .insert(schema.tenants)
        .values({ id: ctx.tenantId, name: 'Test', slug: uniqueSlug });
    });

    const user = await ctx.uow.execute(async (scope) => {
      return await scope.users.create({ email });
    });

    await ctx.uow.execute(async (scope) => {
      await scope.users.createIdentity(user.id, 'email', email, { passwordHash: 'hash' });
    });

    await ctx.keyService.generateKey('active');

    await ctx.authService.loginWithSocial(
      ctx.tenantId,
      'google',
      `google-id-${crypto.randomUUID()}`,
      email,
      '127.0.0.1',
      'agent',
    );

    const usersInDb = await ctx.db.select().from(schema.users).where(eq(schema.users.email, email));
    expect(usersInDb.length).toBe(1);
    const identities = await ctx.db
      .select()
      .from(schema.identities)
      .where(eq(schema.identities.userId, user.id));
    expect(identities.length).toBe(2);
  });
});
