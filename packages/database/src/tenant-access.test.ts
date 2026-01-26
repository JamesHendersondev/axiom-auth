import * as dotenv from 'dotenv';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import * as schema from './schema';
import { tenants, users } from './schema';
import { TenantScope } from './tenant-access';

dotenv.config({ path: '../../.env' });

describe('Tenant Isolation Layer', () => {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is missing');

  const client = postgres(connectionString);

  const db = drizzle(client, { schema });

  let tenantAId: string;
  let tenantBId: string;

  beforeEach(async () => {
    await db.delete(users);
    await db.delete(tenants);

    const [tA] = await db.insert(tenants).values({ name: 'Alpha Corp', slug: 'alpha' }).returning();
    const [tB] = await db.insert(tenants).values({ name: 'Beta Corp', slug: 'beta' }).returning();

    tenantAId = tA.id;
    tenantBId = tB.id;

    await db.insert(users).values({ tenantId: tenantAId, email: 'alice@alpha.com' });
    await db.insert(users).values({ tenantId: tenantBId, email: 'bob@beta.com' });
  });

  afterAll(async () => {
    await client.end();
  });

  it('should only return users belonging to the scoped tenant', async () => {
    const scope = new TenantScope(db, tenantAId);
    const results = await scope.getUsers();

    expect(results).toHaveLength(1);
    expect(results[0].email).toBe('alice@alpha.com');
  });

  it('should not find a user from another tenant by email', async () => {
    const scope = new TenantScope(db, tenantAId);
    const user = await scope.findUserByEmail('bob@beta.com');

    expect(user).toBeUndefined();
  });

  it('should override tenantId on creation, ignoring malicious input', async () => {
    const scope = new TenantScope(db, tenantAId);

    const baseInput = {
      email: 'hacker@alpha.com',
      name: 'Hacker',
    };

    const maliciousInput = {
      ...baseInput,
      tenantId: tenantBId,
    };

    const [newUser] = await scope.createUser(maliciousInput as any);

    expect(newUser.tenantId).toBe(tenantAId);
    expect(newUser.tenantId).not.toBe(tenantBId);
  });
});
