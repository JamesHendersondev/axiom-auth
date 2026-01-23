import { faker } from '@faker-js/faker';

export interface Tenant {
  id: string;
  name: string;
  slug: string;
}

export interface User {
  id: string;
  email: string;
  tenantId: string;
  passwordHash: string;
}

const createTenant = (): Tenant => {
  const name = faker.company.name();
  return {
    id: faker.string.uuid(),
    name,
    slug: faker.helpers.slugify(name).toLowerCase(),
  };
};

const createUser = (tenantId: string): User => {
  return {
    id: faker.string.uuid(),
    email: faker.internet.email(),
    tenantId,
    passwordHash: faker.string.alphanumeric(60),
  };
};

export { createTenant, createUser };
