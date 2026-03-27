import { Permission } from '@axiom/config';
import { TestContext } from '@axiom/core';
import { schema } from '@axiom/database';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

describe('Token Re-minting & Claims Integrity', () => {
  let ctx: TestContext;

  beforeEach(async () => {
    ctx = await TestContext.create();
    await ctx.keyService.generateKey('active');
  });

  afterEach(async () => {
    await ctx.teardown();
  });

  it('should include organization context and flattened permissions in the PASETO claims', async () => {
    let userId: string;
    let orgId: string;

    await ctx.uow.execute(async (scope) => {
      await scope.db
        .insert(schema.tenants)
        .values({
          id: ctx.tenantId,
          name: 'Acme Corp',
          slug: `acme-remint-${crypto.randomUUID()}`,
        });

      const org = await scope.organizations.create('Engineering', `eng-${crypto.randomUUID()}`);
      orgId = org.id;

      const user = await scope.users.create({
        email: `lead-${crypto.randomUUID()}@acme.com`,
        name: 'Alice',
      });
      userId = user.id;

      // FIX: Use onConflictDoUpdate to handle parallel threads inserting global permissions
      const [p1] = await scope.db
        .insert(schema.permissions)
        .values({ key: Permission.ORG_DELETE, description: 'Can delete the org' })
        .onConflictDoUpdate({
          target: schema.permissions.key,
          set: { description: 'Can delete the org' },
        })
        .returning();

      const [p2] = await scope.db
        .insert(schema.permissions)
        .values({ key: Permission.MEMBER_INVITE, description: 'Can invite members' })
        .onConflictDoUpdate({
          target: schema.permissions.key,
          set: { description: 'Can invite members' },
        })
        .returning();

      const [role] = await scope.db
        .insert(schema.roles)
        .values({ tenantId: ctx.tenantId, name: 'Admin' })
        .returning();

      await scope.db.insert(schema.rolePermissions).values([
        { roleId: role.id, permissionId: p1.id },
        { roleId: role.id, permissionId: p2.id },
      ]);

      await scope.organizations.addMember(org.id, user.id, role.id);
    });

    const token = await ctx.authService.switchOrganization(userId!, orgId!);
    const claims = await ctx.tokenService.verifyToken(token);

    expect(claims.sub).toBe(userId!);
    expect(claims.orgPermissions).toContain(Permission.ORG_DELETE);
    expect(claims.orgPermissions).toContain(Permission.MEMBER_INVITE);
  });
});
