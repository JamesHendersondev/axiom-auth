import 'reflect-metadata';
import { TestContext } from '@axiom/core';
import { eq, schema, type TenantScope } from '@axiom/database';
import { container, injectable } from 'tsyringe';
import { afterEach, describe, expect, it } from 'vitest';
import type { Command } from '@/application/core/command';
import type { CommandHandler } from '@/application/core/command-handler';
import { CommandBus } from '@/infrastructure/bus/command-bus';

class SuccessCommand implements Command {
  constructor(
    public readonly name: string,
    public readonly slug: string,
  ) {}
}

@injectable()
class SuccessHandler implements CommandHandler<SuccessCommand, void> {
  async handle(command: SuccessCommand, scope: TenantScope): Promise<void> {
    await scope.db.insert(schema.tenants).values({
      name: command.name,
      slug: command.slug,
    });
  }
}

@injectable()
class FailHandler implements CommandHandler<SuccessCommand, void> {
  async handle(command: SuccessCommand, scope: TenantScope): Promise<void> {
    await scope.db.insert(schema.tenants).values({
      name: command.name,
      slug: command.slug,
    });

    throw new Error('VOLUNTARY_CRASH');
  }
}

describe('CommandBus Integration', () => {
  afterEach(() => {
    container.clearInstances();
  });

  it('should commit database changes when the handler succeeds', async () => {
    const ctx = await TestContext.create();

    try {
      container.registerInstance('UnitOfWork', ctx.uow);
      const bus = container.resolve(CommandBus);

      bus.register(SuccessCommand, SuccessHandler);

      const testName = 'Success Tenant';
      const testSlug = `success-slug-${crypto.randomUUID()}`;

      await bus.execute(new SuccessCommand(testName, testSlug));

      const result = await ctx.db
        .select()
        .from(schema.tenants)
        .where(eq(schema.tenants.slug, testSlug));

      expect(result.length).toBe(1);
      expect(result[0].name).toBe(testName);
    } finally {
      await ctx.teardown();
    }
  });

  it('should rollback database changes when the handler throws an error', async () => {
    const ctx = await TestContext.create();

    try {
      container.registerInstance('UnitOfWork', ctx.uow);
      const bus = container.resolve(CommandBus);

      bus.register(SuccessCommand, FailHandler);

      const testSlug = 'should-not-exist';

      await expect(bus.execute(new SuccessCommand('Fail Tenant', testSlug))).rejects.toThrow(
        'VOLUNTARY_CRASH',
      );

      const result = await ctx.db
        .select()
        .from(schema.tenants)
        .where(eq(schema.tenants.slug, testSlug));

      expect(result.length).toBe(0);
    } finally {
      await ctx.teardown();
    }
  });
});
