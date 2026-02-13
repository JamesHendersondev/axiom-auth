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

### Multi-Tenancy (`tenant_id`)

Multi-tenancy is enforced at the schema level.

- **Rule**: Every entity that belongs to a customer **MUST** have a `tenant_id` column.
- **Referential Integrity**: `tenant_id` always references `tenants.id` with `onDelete: 'cascade'`. This ensures that if a tenant is deleted, all their data is wiped automatically.

### Entity Relations

We use Drizzle's `relations` helper to define logical connections for the query builder.

**Example (One-to-Many):**

```typescript
// Users belong to a Tenant and have many Identities
export const usersRelations = relations(users, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [users.tenantId],
    references: [tenants.id],
  }),
  identities: many(identities),
}));
```

## 4. Key Tables & Enums

| Table            | Description                         | Key Columns                           |
| :--------------- | :---------------------------------- | :------------------------------------ |
| **`tenants`**    | The root container for data.        | `slug` (unique), `name`               |
| **`users`**      | Profiles within a tenant.           | `email`, `role` (default: 'member')   |
| **`identities`** | Auth credentials (password/social). | `provider` ('email'), `password_hash` |
| **`sessions`**   | Active refresh sessions.            | `token_hash`, `device_fingerprint`    |
| **`keys`**       | KMS storage (Ed25519).              | `public_key`, `private_key`, `status` |
| **`outbox`**     | Event bus buffer.                   | `event_name`, `payload`, `status`     |

### Enums & Constants

While we use raw strings in the DB for portability, valid values are enforced by the application layer constants in `@axiom/config`.

- **Key Status**: `'active'`, `'standby'`, `'retired'`
- **Outbox Status**: `'PENDING'`, `'PROCESSED'`
- **Algorithms**: `'EdDSA'`
