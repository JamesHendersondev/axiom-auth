import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import 'reflect-metadata';
import { AxiomEvent } from '@axiom/config';
import { TestContext } from '@axiom/core';
import { eq, insertTenant, schema } from '@axiom/database';
import { logger } from '@axiom/utils';
import { container } from 'tsyringe';
import { CreateTenantCommand } from '@/application/commands/create-tenant.command';
import { CreateTenantHandler } from '@/application/commands/create-tenant.handler';
import { CommandBus } from '@/infrastructure/bus/command-bus';

describe('Create Tenant', () => {
  let ctx: TestContext;
  let bus: CommandBus;
  beforeEach(async () => {
    ctx = await TestContext.create();
    await insertTenant(ctx.db, { id: ctx.tenantId });
    container.registerInstance('UnitOfWork', ctx.uow);
    bus = container.resolve(CommandBus);
    bus.register(CreateTenantCommand, CreateTenantHandler);
  });

  afterEach(async () => {
    await ctx.teardown();
    container.clearInstances();
  });

  it('should persist tenant and queue creation event', async () => {
    await bus.execute(new CreateTenantCommand('Acme', '123ABC'));

    const verifyTenant = await ctx.db
      .select()
      .from(schema.tenants)
      .where(eq(schema.tenants.slug, '123ABC'));

    const verifyOutbox = await ctx.db
      .select()
      .from(schema.outbox)
      .where(eq(schema.outbox.eventName, AxiomEvent.TENANT_CREATED));

    logger.info(verifyTenant);
    logger.info(verifyOutbox);

    expect(verifyTenant.length).toBe(1);
    expect(verifyOutbox[0].eventName).toBe(AxiomEvent.TENANT_CREATED);
  });

  it('should rollback if the slug is a duplicate', async () => {
    await bus.execute(new CreateTenantCommand('Acme', 'duplicate'));

    const secondAttempt = bus.execute(new CreateTenantCommand('Other Corp', 'duplicate'));

    await expect(secondAttempt).rejects.toThrow();

    const checkFail = await ctx.db
      .select()
      .from(schema.tenants)
      .where(eq(schema.tenants.name, 'Other Corp'));

    expect(checkFail.length).toBe(0);
  });
});
