import { TestContext } from '@axiom/core';
import { schema } from '@axiom/database';
import { ApiError } from '@axiom/utils';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

describe('Hierarchical Organization Isolation', () => {
  let ctx: TestContext;

  beforeEach(async () => {
    ctx = await TestContext.create();
  });

  afterEach(async () => {
    await ctx.teardown();
  });

  it('should prevent a user from switching to an organization they do not belong to', async () => {
    let userId: string;
    let orgBlueId: string;
    let orgRedId: string;

    await ctx.uow.execute(async (scope) => {
      const [tenant] = await scope.db
        .insert(schema.tenants)
        .values({ id: ctx.tenantId, name: 'Acme Corp', slug: `acme-${crypto.randomUUID()}` })
        .returning();

      const orgBlue = await scope.organizations.create('Blue Team', 'blue');
      const orgRed = await scope.organizations.create('Red Team', 'red');

      const user = await scope.users.create({ email: 'alice@acme.com', name: 'Alice' });
      const [role] = await scope.db
        .insert(schema.roles)
        .values({ tenantId: tenant.id, name: 'Member' })
        .returning();

      await scope.organizations.addMember(orgBlue.id, user.id, role.id);

      userId = user.id;
      orgBlueId = orgBlue.id;
      orgRedId = orgRed.id;
    });

    await ctx.keyService.generateKey('active');

    const token = await ctx.authService.switchOrganization(userId!, orgBlueId!);
    expect(token).toBeDefined();

    const illegalSwitch = ctx.authService.switchOrganization(userId!, orgRedId!);
    await expect(illegalSwitch).rejects.toThrow(ApiError);
    await expect(illegalSwitch).rejects.toMatchObject({ code: 'INVALID_SESSION' });
  });

  it('should return empty permissions for organizations without membership', async () => {
    await ctx.uow.execute(async (scope) => {
      await scope.db.insert(schema.tenants).values({
        id: ctx.tenantId,
        name: 'Test Tenant',
        slug: `test-${crypto.randomUUID()}`,
      });

      const user = await scope.users.create({ email: 'bob@acme.com' });
      const randomOrgId = crypto.randomUUID();

      const permissions = await scope.organizations.getMemberPermissions(randomOrgId, user.id);

      expect(permissions).toBeInstanceOf(Array);
      expect(permissions.length).toBe(0);
    });
  });
});
