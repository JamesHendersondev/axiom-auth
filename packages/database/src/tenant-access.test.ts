import { env } from '@axiom/utils/env';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import * as schema from './schema/index';
import { tenants, users } from './schema/index';
import { TenantScope } from './tenant-access';

describe('Tenant Isolation Layer', () => {
  const connectionString = env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is missing');

  const client = postgres(connectionString);
  const db = drizzle(client, { schema });

  let tenantIdA: string;
  let tenantIdB: string;

  beforeEach(async () => {
    const suffix = crypto.randomUUID();
    const [tA] = await db
      .insert(tenants)
      .values({
        name: `Alpha Corp-${suffix}`,
        slug: `alpha-${suffix}`,
      })
      .returning();
    const [tB] = await db
      .insert(tenants)
      .values({ name: `Beta Corp-${suffix}`, slug: `beta-${suffix}` })
      .returning();

    tenantIdA = tA.id;
    tenantIdB = tB.id;

    await db.insert(users).values({ tenantId: tenantIdA, email: 'alice@alpha.com' });
    await db.insert(users).values({ tenantId: tenantIdB, email: 'bob@beta.com' });
  });

  afterAll(async () => {
    await client.end();
  });

  it('should only return users belonging to the scoped tenant', async () => {
    const scope = new TenantScope(db, tenantIdA);
    const results = await scope.users.getUsers();

    expect(results).toHaveLength(1);
    expect(results[0].email).toBe('alice@alpha.com');
  });

  it('should not find a user from another tenant by email', async () => {
    const scope = new TenantScope(db, tenantIdA);
    const user = await scope.users.findByEmail('bob@beta.com');

    expect(user).toBeUndefined();
  });

  it('should override tenantId on creation, ignoring malicious input', async () => {
    const scope = new TenantScope(db, tenantIdA);

    const baseInput = {
      email: 'hacker@alpha.com',
      name: 'Hacker',
    };

    const maliciousInput = {
      ...baseInput,
      tenantId: tenantIdB,
    };

    const newUser = await scope.users.create(maliciousInput as any);

    expect(newUser.tenantId).toBe(tenantIdA);
    expect(newUser.tenantId).not.toBe(tenantIdB);
  });
});
