import { env } from '@axiom/utils/env';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import * as schema from './schema/index';
import { UnitOfWork } from './unit-of-work';

describe('UnitOfWork Transaction', () => {
  const sql = postgres(env.DATABASE_URL);
  const db = drizzle(sql, { schema });
  let tenantId: string;
  let uof: UnitOfWork;

  beforeAll(async () => {
    const [tenant] = await db
      .insert(schema.tenants)
      .values({
        name: 'Transaction Test Tenant',
        slug: `tx-test-${crypto.randomUUID()}`,
      })
      .returning();

    tenantId = tenant.id;
    uof = new UnitOfWork(tenantId, db);
  });

  afterAll(async () => {
    await sql.end();
  });

  it('should rollback changes if an error occurs', async () => {
    const email = `rollback-test-${crypto.randomUUID()}@axiom.com`;

    await expect(
      uof.execute(async (scope) => {
        await scope.db.insert(schema.users).values({
          email,
          tenantId,
          name: 'Rollback User',
        });

        throw new Error('Simulated Failure');
      }),
    ).rejects.toThrow('Simulated Failure');

    const userInDb = await db.select().from(schema.users).where(eq(schema.users.email, email));

    expect(userInDb.length).toBe(0);
  });
});
