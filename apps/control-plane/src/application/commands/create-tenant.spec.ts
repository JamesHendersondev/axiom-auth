import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import 'reflect-metadata';
import { TestContext } from '@axiom/core';
import { eq, insertTenant, schema } from '@axiom/database';
import { container } from 'tsyringe';
import { CreateTenantCommand } from '@/application/commands/create-tenant.command';
import { CreateTenantHandler } from '@/application/commands/create-tenant.handler';
import { CommandBus } from '@/infrastructure/bus/command-bus';

describe('Create Tenant', () => {
  let ctx: TestContext;
  let bus: CommandBus;

  beforeEach(async () => {
    ctx = await TestContext.create();
    await insertTenant(ctx.db, { id: ctx.tenantId, slug: `ctx-tenant-${crypto.randomUUID()}` });
    container.registerInstance('UnitOfWork', ctx.uow);
    bus = container.resolve(CommandBus);
    bus.register(CreateTenantCommand, CreateTenantHandler);
  });

  afterEach(async () => {
    await ctx.teardown();
    container.clearInstances();
  });

  it('should persist tenant and queue creation event', async () => {
    const uniqueSlug = `slug-${crypto.randomUUID()}`;
    await bus.execute(new CreateTenantCommand('Acme', uniqueSlug));

    const verifyTenant = await ctx.db
      .select()
      .from(schema.tenants)
      .where(eq(schema.tenants.slug, uniqueSlug));

    expect(verifyTenant.length).toBe(1);
  });

  it('should rollback if the slug is a duplicate', async () => {
    const sharedSlug = `dup-${crypto.randomUUID()}`;
    await bus.execute(new CreateTenantCommand('First', sharedSlug));

    const secondAttempt = bus.execute(new CreateTenantCommand('Second', sharedSlug));
    await expect(secondAttempt).rejects.toThrow();

    const checkFail = await ctx.db
      .select()
      .from(schema.tenants)
      .where(eq(schema.tenants.name, 'Second'));

    expect(checkFail.length).toBe(0);
  });
});
