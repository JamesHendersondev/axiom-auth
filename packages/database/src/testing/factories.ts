import { faker } from '@faker-js/faker';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from '../schema';

export const createTenantData = (overrides?: Partial<typeof schema.tenants.$inferInsert>) => {
  const name = faker.company.name();
  return {
    name,
    slug: faker.helpers.slugify(name).toLowerCase() + faker.string.alphanumeric(5),
    ...overrides,
  };
};

export const createUserData = (
  tenantId: string,
  overrides?: Partial<typeof schema.users.$inferInsert>,
) => {
  return {
    email: faker.internet.email().toLowerCase(),
    name: faker.person.fullName(),
    tenantId,
    ...overrides,
  };
};

export const insertTenant = async (
  db: PostgresJsDatabase<typeof schema>,
  overrides?: Partial<typeof schema.tenants.$inferInsert>,
) => {
  const data = createTenantData(overrides);
  const [record] = await db.insert(schema.tenants).values(data).returning();
  return record;
};

export const insertUser = async (
  db: PostgresJsDatabase<typeof schema>,
  tenantId: string,
  overrides?: Partial<typeof schema.users.$inferInsert>,
) => {
  const data = createUserData(tenantId, overrides);
  const [record] = await db.insert(schema.users).values(data).returning();
  return record;
};

export const insertIdentity = async (
  db: PostgresJsDatabase<typeof schema>,
  userId: string,
  overrides?: Partial<typeof schema.identities.$inferInsert>,
) => {
  const [record] = await db
    .insert(schema.identities)
    .values({
      userId,
      provider: 'email',
      providerId: faker.internet.email().toLowerCase(),
      passwordHash: faker.string.alphanumeric(60),
      ...overrides,
    })
    .returning();
  return record;
};

export const getFakeIp = (): string => faker.internet.ip();

export const getFakeUserAgent = (): string => faker.internet.userAgent();
