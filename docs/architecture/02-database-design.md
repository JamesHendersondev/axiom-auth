# Architecture: Database Design & Access Patterns

## 1. Overview

Axiom uses **PostgreSQL** (via Neon/Drizzle) as its primary relational store. The architecture enforces strict multi-tenancy and ensures transactional integrity through a layered approach: Context -> Coordination -> Persistence.

## 2. Key Components

- **`UnitOfWork`**: Manages the database transaction boundary. It ensures that all operations within a business flow (e.g., Registering a user + creating an identity) succeed or fail together.
- **`TenantScope`**: A logical coordinator provided by the `UnitOfWork`. It provides access to specialized repositories and manages "Post-Commit Hooks" and the "Staged Events" (Outbox).
- **Repositories**: Specialized classes (e.g., `UserRepository`, `MfaRepository`, `BackupCodeRepository`) that handle the actual SQL generation via Drizzle. They are injected with the `tenant_id` to ensure data isolation.

## 3. Architecture & Data Flow

### The Repository Pattern

To adhere to the Single Responsibility Principle, data logic is extracted from the business services and the transaction coordinator.

1. **`UserRepository`**: Manages `users` and `identities` tables.
2. **`MfaRepository`**: Manages the `mfa_factors` table (secrets and status).
3. **`BackupCodeRepository`**: Manages the `backup_codes` table (storage and "check-and-burn" logic).

### The Transactional Outbox Pattern

1. **Transaction Start**: The `UnitOfWork` opens a Postgres transaction.
2. **Business Logic**: The `AuthService` uses `scope.users.create()` and `scope.users.createIdentity()`.
3. **Event Staging**: A `USER.REGISTERED` event is queued via `scope.queueEvent()`.
4. **Commit**: The UoW writes the event to the `outbox` table and commits the SQL transaction.
5. **Publishing**: The `outboxProcessor` middleware reads the table and publishes to Redis _after_ the DB commit.
