# Testing Strategy & Quality Assurance

## 1. Overview

Axiom uses **Vitest** for testing. Our strategy emphasizes **Integration Testing** over granular Unit Testing for business logic, ensuring that the entire flow (DB -> Service -> Redis) works as expected.

## 2. Tooling

- **Test Runner**: Vitest (configured for threaded parallelism).
- **Assertions**: Vitest `expect`.
- **Database**: `testcontainers` (Postgres) or local Docker instance.
- **Redis**: `ioredis` (mocked or local Docker instance).
- **Scaffolding**: `TestContext` helper class.

## 3. The `TestContext` Helper

Located in `packages/core/src/testing/test-context.ts`.

To avoid boilerplate and ensure isolation, we use a `TestContext` class. This class:

1.  Initializes a database connection pool.
2.  Initializes a Redis client with a **random prefix** (to isolate keys).
3.  Generates a unique **Tenant ID** for the test run.
4.  Instantiates all Services (`AuthService`, `KeyService`, etc.) wired together with the `UnitOfWork`.

**Usage:**

```typescript
import { TestContext } from '@axiom/core';

describe('Auth Flow', () => {
  let ctx: TestContext;

  beforeEach(async () => {
    // Spin up fresh context with unique Tenant ID
    ctx = await TestContext.create();
  });

  afterEach(async () => {
    // Close connections
    await ctx.teardown();
  });

  it('should register a user', async () => {
    const user = await ctx.authService.register({ ... });
    expect(user.tenantId).toBe(ctx.tenantId);
  });
});
```
