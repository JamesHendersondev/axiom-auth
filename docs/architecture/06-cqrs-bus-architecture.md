# Axiom Control Plane: CQRS & Bus Architecture

## 1. Overview

The Axiom Control Plane is built on the **Command Query Responsibility Segregation (CQRS)** pattern. This architecture enforces a strict separation between operations that modify state (**Commands**) and operations that retrieve data (**Queries**).

By segregating these concerns, we ensure that our write logic is transactional and consistent, while our read logic remains lightweight and highly performant.

---

## 2. The Command Bus (Writes)

Commands represent a specific business intent to change the system state (e.g., `CreateTenant`, `UpdateBranding`).

### 2.1. Transactional Integrity

Every command executed through the `CommandBus` is automatically wrapped in a **PostgreSQL Transaction** via the `UnitOfWork`.

- **Atomicity:** If any part of a command handler fails, the entire database transaction is rolled back.
- **Isolation:** Changes made during a command are not visible to other operations until the command successfully completes.

### 2.2. Execution Flow

1.  **Dispatch:** The application calls `commandBus.execute(new MyCommand())`.
2.  **Resolution:** The Bus uses `tsyringe` to resolve the registered `CommandHandler`.
3.  **Transaction Start:** The `UnitOfWork` opens a new database connection and starts a transaction.
4.  **Scope Creation:** A `TenantScope` is created, providing the handler with a transactional database client and an event queue.
5.  **Handling:** The Handler executes the business logic using the provided scope.
6.  **Event Staging:** Any events queued via `scope.queueEvent()` are prepared for the Outbox.
7.  **Commit/Rollback:**
    - If successful: The DB changes and the Outbox events are committed together.
    - If failure: Everything is discarded; the system state remains unchanged.

---

## 3. The Query Bus (Reads)

Queries are read-only operations used to fetch data for the UI or external APIs (e.g., `GetUserQuery`).

### 3.1. Performance Optimization

Unlike Commands, Queries **do not** use the `UnitOfWork` transaction wrapper. This reduces overhead on the database and prevents unnecessary locks, allowing for high-concurrency read access.

### 3.2. Data Transfer Objects (DTOs)

Query Handlers are strictly forbidden from returning raw Database Entities. They must return **DTOs**—plain objects tailored to the needs of the consumer. This prevents internal database schema details from leaking into the API layer.

---

## 4. The Transactional Outbox Pattern

A critical feature of our Bus architecture is the **Outbox Pattern**. This ensures that side effects (like invalidating a Redis cache or sending an email) only happen if the database update succeeds.

1.  **Stage:** Inside a Handler, we call `scope.queueEvent('NAME', payload)`.
2.  **Persist:** The `UnitOfWork` saves this event into the `outbox` table as part of the SQL transaction.
3.  **Process:** An asynchronous `outboxProcessor` (Middleware or Worker) reads the table and dispatches the event to Redis Streams.

---

## 5. Real-World Example: `CreateTenant`

The `CreateTenant` flow demonstrates the power of this architecture:

1.  **Command:** `CreateTenantCommand('Acme', 'acme-slug')` is dispatched.
2.  **Handler:** `CreateTenantHandler` inserts a row into the `tenants` table.
3.  **Event:** The handler queues `TENANT.CREATED`.
4.  **Safety:** If the slug `'acme-slug'` already exists, the database throws a unique constraint error. The `CommandBus` catches this, rolls back the transaction, and the `TENANT.CREATED` event is **never** saved to the outbox.

---

## 6. Developer Implementation Guide

### Adding a New Feature

1.  **Define the Command/Query:** Create an immutable class in `src/application/commands` or `src/application/queries`.
2.  **Implement the Handler:** Create a class decorated with `@singleton()` that implements `CommandHandler` or `QueryHandler`.
3.  **Register:** Add the mapping to the `bootstrap` function in `src/index.ts`:
    ```typescript
    container.resolve(CommandBus).register(MyCommand, MyHandler);
    ```

### Testing Standards

Every handler must have an associated `.spec.ts` file that verifies:

- **Success:** Data is persisted and events are queued.
- **Rollback:** No data is persisted if an error is thrown.
- **Isolation:** The handler only affects the data it is authorized to touch.
