# Guide: Database Schema & Conventions

## 1. Overview

Axiom uses **PostgreSQL** managed by **Drizzle ORM**. The schema is defined in `packages/database/src/schema.ts`. We adhere to strict naming conventions to ensure consistency between the SQL layer (snake_case) and the TypeScript application layer (camelCase).

## 2. Naming Conventions

- **Tables**: Plural, `snake_case` (e.g., `users`, `identities`, `api_keys`).
- **Columns (SQL)**: `snake_case` (e.g., `tenant_id`, `created_at`).
- **Properties (TypeScript)**: `camelCase` (e.g., `tenantId`, `createdAt`).
- **Primary Keys**: Always `id` (UUID v4).
- **Foreign Keys**: `[entity]_id` (e.g., `user_id`).

## 3. Core Schema Patterns

### Standard Fields

Almost every table in the system includes the following standard fields:

```typescript
export const exampleTable = pg.pgTable("example", {
  id: pg.uuid("id").defaultRandom().primaryKey(),
  tenantId: pg
    .uuid("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" }),
  createdAt: pg.timestamp("created_at").defaultNow().notNull(),
  updatedAt: pg.timestamp("updated_at").defaultNow().notNull(),
});
```
