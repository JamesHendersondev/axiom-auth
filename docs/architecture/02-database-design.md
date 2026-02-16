# Architecture: Database Design & Access Patterns

## 1. Overview

Axiom uses **PostgreSQL** (via Neon/Drizzle) as its primary relational store. The architecture is designed to enforce strict multi-tenancy at the query level and ensure transactional integrity for complex business operations via the Repository and Unit of Work patterns.

## 2. Key Components

- **`UnitOfWork`**: Manages database transactions and ensures atomic side effects.
- **`TenantScope`**: A logical wrapper that injects `tenant_id` into repositories to prevent cross-tenant data leaks.
- **Repositories**:
  - **`UserRepository`**: Handles User and Identity creation/retrieval scoped to a tenant.
  - **`BackupCodeRepository`**: Manages hashed MFA backup codes.
  - **`OutboxRepository`**: Manages the persistence of events that must be published to Redis.

## 3. Architecture & Data Flow

### The Transactional Outbox Pattern

1. **Transaction Start**: The `UnitOfWork` opens a Postgres transaction.
2. **Business Logic**: The `AuthService` calls `scope.users.create()` and `scope.users.createIdentity()`.
3. **Event Staging**: A `USER.REGISTERED` event is queued in the `TenantScope`.
4. **Commit**: The UoW writes the event to the `outbox` table and commits the transaction simultaneously.
5. **Publishing**: The `outboxProcessor` middleware reads the table and publishes to Redis _after_ the DB commit is successful.

## 4. Implementation Details

- **ORM**: Drizzle ORM is used for type-safe SQL and schema relations.
- **Migrations**: Managed via `drizzle-kit` with SQL files stored in `packages/database/drizzle`.
- **Repository Pattern**: All data access is abstracted into specific repositories (e.g., `UserRepository`, `KeyRepository`) to keep the `TenantScope` and `AuthService` clean and focused on orchestration.

## 5. Security Considerations

- **Logical Isolation**: Every table contains a `tenant_id`. The `TenantScope` ensures that developers cannot easily query data without a tenant filter via the repositories.
- **Outbox Sweeper Resilience**: The `OutboxSweeperService` exists to pick up and publish any "stale" events that failed to publish during the initial request.
- **Key Grace Periods**: The `keys` table supports a `retired` status. The `KeyRepository` allows verification against `retired` keys to prevent authentication downtime during rotation.
