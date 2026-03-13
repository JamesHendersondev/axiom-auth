# Axiom Control Plane: CQRS & Bus Architecture Guide

## 1. Overview

The Control Plane utilizes **Command Query Responsibility Segregation (CQRS)** to maintain a strict boundary between operations that change data and operations that retrieve data. This separation ensures transactional integrity, high performance, and superior testability.

All operations are dispatched through a centralized **Bus** system, which handles cross-cutting concerns like Dependency Injection and Database Transactions automatically.

---

## 2. Changing Data (Commands)

Commands represent an **intent to change the state** of the system (e.g., Create Tenant, Update Password, Delete User).

### The Flow

1. **The Command**: A simple, immutable data class that implements the `Command` interface. It lives in `src/application/commands`.
2. **The Handler**: A specialized worker class that implements `CommandHandler`. It lives in the same directory as the Command.
3. **Safety**: Every Command is automatically wrapped in a **Postgres Transaction** via the `UnitOfWork`. If the handler throws an error, all database changes are rolled back.

### Implementation Rules

- Handlers **must** use the provided `scope` (TenantScope) for all database operations.
- Handlers should focus on a single atomic task.
- Business logic belongs in the Handler; data validation belongs in the Command (via DTOs).

---

## 3. Fetching Data (Queries)

Queries represent a **request for information**. They are read-only and never change the state of the database.

### The Flow

1. **The Query**: A data class that implements the `Query` interface. It lives in `src/application/queries`.
2. **The Handler**: A class that implements `QueryHandler`.
3. **Performance**: Queries do **not** use the `UnitOfWork` transaction bubble. This reduces database overhead and allows for high-speed concurrent reads.

### Implementation Rules

- Handlers should return plain DTOs (Data Transfer Objects), not raw database entities.
- Queries should be optimized for the specific needs of the UI or the calling service.

---

## 4. The Wiring (Registration)

The system uses **Dependency Injection (tsyringe)** to manage lifecycles. For a Command or Query to work, it must be "wired" into the Bus during the application bootstrap.

### Steps to Add a New Feature

1. **Define**: Create your Command/Query and Handler files.
2. **Annotate**: Mark your Handler with `@singleton()` and `@injectable()`.
3. **Register**: Open `src/index.ts` and add the registration line inside the `bootstrap` function:
   ```typescript
   // Example
   commandBus.register(CreateTenantCommand, CreateTenantHandler);
   ```

---

## 5. Testing Standards

All new Handlers must include an integration test in `src/infrastructure/bus/`.

- **Success Test**: Verify data is persisted.
- **Rollback Test**: Verify that an error prevents data persistence (Commands only).
