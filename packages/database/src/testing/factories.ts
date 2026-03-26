import { randomUUID } from 'node:crypto';
import { getFakeIp, getFakeUserAgent } from '@axiom/utils/testing';
import { faker } from '@faker-js/faker';
import type { DatabaseInstance } from '../connection';
import {
  agentKeys,
  agents,
  type InsertAgentKeys,
  type InsertAgents,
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
    email: `${randomUUID()}-${faker.internet.email().toLowerCase()}`,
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
  const userBulk = Array.from({ length: amount + 1 }, (_) => createUserData(tenantId, overrides));
  const records = await db.insert(users).values(userBulk).returning();
  return records.map(({ id, email }) => ({ id, email }));
};

export const insertAgent = async (
  db: DatabaseInstance,
  tenantId: string,
  createdById: string,
  overrides?: Partial<InsertAgents>,
) => {
  const [record] = await db
    .insert(agents)
    .values({
      tenantId,
      createdById,
      name: `${faker.commerce.productName()} Bot`,
      ...overrides,
    })
    .returning();
  return record;
};

export const insertAgentKey = async (
  db: DatabaseInstance,
  agentId: string,
  clientId: string,
  clientSecretHash: string,
  overrides?: Partial<InsertAgentKeys>,
) => {
  const [record] = await db
    .insert(agentKeys)
    .values({
      agentId,
      clientId,
      clientSecretHash,
      scopes: [],
      ...overrides,
    })
    .returning();
  return record;
};
