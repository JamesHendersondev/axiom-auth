# Architecture: Database Design & Access Patterns

## 1. Overview

Axiom uses **PostgreSQL** as the primary data store, managed via **Drizzle ORM**. The database design prioritizes strict multi-tenancy, data integrity via foreign keys, and transactional atomicity using the Unit of Work pattern.

## 2. Schema Definitions

### Core Tables

- **`tenants`**: The root entity. Contains `slug` and `name`. All user data flows from a tenant.
- **`users`**: Represents a human entity.
  - **Constraint**: Scoped to `tenant_id`.
  - **Indices**: Composite index on `(tenant_id, email)` for fast login lookups.
- **`identities`**: Handles authentication credentials.
  - **Fields**: `provider` (e.g., 'email'), `provider_id` (email address), `password_hash`.
  - **Relation**: One-to-Many with Users (A user can theoretically have multiple auth methods).
- **`sessions`**: Stateful session tracking.
  - **Fields**: `token_hash` (Refresh Token), `device_fingerprint`, `expires_at`.
- **`keys`**: Key Management System (KMS) storage.
  - **Fields**: `public_key`, `private_key` (Ed25519), `status` (active/standby/retired).
- **`outbox`**: Transactional Outbox pattern.
  - **Fields**: `event_name`, `payload`, `status` (PENDING/PROCESSED).

## 3. Access Patterns

### The Unit of Work (UoW)

To ensure data consistency, we implement a `UnitOfWork` class (`packages/database/src/unit-of-work.ts`).

- **Atomic Transactions**: All operations within `uow.execute()` run inside a single database transaction.
- **Tenant Scoping**: The UoW initializes a `TenantScope`. This scope automatically injects the `tenant_id` into queries, preventing cross-tenant data leaks.
- **Transactional Outbox**: Side effects (like `USER_REGISTERED` events) are written to the `outbox` table _within_ the same transaction as the user creation. This guarantees that events are never lost even if the process crashes immediately after commit.

### Repository Pattern

We utilize repositories (`KeyRepository`, `OutboxRepository`) to abstract raw Drizzle queries.

- Repositories accept a `PostgresJsDatabase` instance.
- They encapsulate complex `WHERE` clauses (e.g., filtering active keys).

## 4. Migration Strategy

Database changes are managed via `drizzle-kit`.

- **Generation**: `pnpm db:generate` creates SQL files based on TypeScript schema changes.
- **Execution**: `pnpm db:migrate` applies pending migrations.
