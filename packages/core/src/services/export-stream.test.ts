import { Writable } from 'node:stream';
import { insertTenant, insertUsersBulk, type schema } from '@axiom/database';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TestContext } from '../testing/test-context';
import { ExportStreamService } from './export-stream.service';

class NullWritable extends Writable {
  _write(_chunk: any, _encoding: BufferEncoding, callback: (error?: Error | null) => void) {
    callback();
  }
}

describe('Data Export Stream Test', () => {
  let ctx: TestContext;
  let tenant: schema.Tenant;

  beforeEach(async () => {
    ctx = await TestContext.create();
    tenant = await insertTenant(ctx.db);
  });

  afterEach(async () => {
    await ctx.teardown();
  });

  it('Should Save users and Export Data with strict memory limits', async () => {
    await insertUsersBulk(ctx.db, tenant.id, 1500);

    global.gc?.();
    const memoryBefore = process.memoryUsage().heapUsed;

    const service = new ExportStreamService(ctx.db);
    await service.exportTenantData(tenant.id, new NullWritable());

    global.gc?.();
    const memoryAfter = process.memoryUsage().heapUsed;

    const memDiff = (memoryAfter - memoryBefore) / 1024 / 1024;

    expect(memDiff).toBeLessThan(30);
  }, 30000);
});
