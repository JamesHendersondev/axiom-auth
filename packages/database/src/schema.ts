import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

// -----------------------------------------------------------------------------
// 1. Tenants (The Container)
// -----------------------------------------------------------------------------
export const tenants = pgTable('tenants', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
