import { getFakeIp, getFakeUserAgent } from '@axiom/utils/testing';
import { faker } from '@faker-js/faker';
import type { DatabaseInstance } from '../connection';
import {
  type InsertIdentity,
  type InsertTenant,
  type InsertUser,
  identities,
  tenants,
  users,
} from '../schema/index';

export { getFakeIp, getFakeUserAgent };

export const createTenantData = (overrides?: Partial<InsertTenant>) => {
  const name = faker.company.name();
  return {
    name,
    slug: faker.helpers.slugify(name).toLowerCase() + faker.string.alphanumeric(5),
    ...overrides,
  };
};

export const createUserData = (tenantId: string, overrides?: Partial<InsertUser>) => {
  return {
    email: faker.internet.email().toLowerCase(),
    name: faker.person.fullName(),
    tenantId,
    ...overrides,
  };
};

export const insertTenant = async (db: DatabaseInstance, overrides?: Partial<InsertTenant>) => {
  const data = createTenantData(overrides);
  const [record] = await db.insert(tenants).values(data).returning();
  return record;
};

export const insertUser = async (
  db: DatabaseInstance,
  tenantId: string,
  overrides?: Partial<InsertUser>,
) => {
  const data = createUserData(tenantId, overrides);
  const [record] = await db.insert(users).values(data).returning();
  return record;
};

export const insertIdentity = async (
  db: DatabaseInstance,
  userId: string,
  overrides?: Partial<InsertIdentity>,
) => {
  const [record] = await db
    .insert(identities)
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

export const insertUsersBulk = async (
  db: DatabaseInstance,
  tenantId: string,
  amount: number,
  overrides?: Partial<InsertUser>,
): Promise<{ email: string; id: string }[]> => {
  const usersBesicData: { email: string; id: string }[] = [];
  for (let i = 0; i <= amount; i++) {
    const data = createUserData(tenantId, overrides);
    const [record] = await db.insert(users).values(data).returning();

    (async () => {
      const d = (await import('C:/Dev/Tools/vscode/dist/index.js')).default;
      d.quick('LOG', `on ${i} user : ${record.email}`);
    })();

    usersBesicData.push({
      email: record.email,
      id: record.id,
    });
  }

  return usersBesicData;
};
