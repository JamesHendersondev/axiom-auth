import 'reflect-metadata';
import { createHash } from 'node:crypto';
import { TestContext } from '@axiom/core';
import { insertTenant } from '@axiom/database';
import { container } from 'tsyringe';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ApiKeyService } from '@/application/services/api-key.service';

describe('ApiKeyService Security Logic', () => {
  let ctx: TestContext;
  let service: ApiKeyService;

  beforeEach(async () => {
    ctx = await TestContext.create();
    await insertTenant(ctx.db, { id: ctx.tenantId });
    container.registerInstance('database', ctx.db);
    service = container.resolve(ApiKeyService);
  });

  afterEach(async () => {
    await ctx.teardown();
    container.clearInstances();
  });

  it('should generate a cryptographically secure key and store only the hash', async () => {
    const keyName = 'Production Integration';
    const result = await service.generate(ctx.tenantId, keyName);

    expect(result.rawKey.startsWith('ax_live_')).toBe(true);

    expect(result.record.keyPreview).toMatch(/^ax_live_\*{8}[a-f0-9]{4}$/);

    expect(result.rawKey).not.toBe(result.record.keyHash);

    const manualHash = createHash('sha256').update(result.rawKey).digest('hex');
    expect(manualHash).toBe(result.record.keyHash);
  });

  it('should associate the key with the correct tenant', async () => {
    const result = await service.generate(ctx.tenantId, 'Tenant Key');
    expect(result.record.tenantId).toBe(ctx.tenantId);
  });
});
