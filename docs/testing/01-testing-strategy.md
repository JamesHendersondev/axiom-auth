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

## 4. Testing Layers

### 1. Core Logic Tests (`packages/core`)

- **Focus**: Business rules, Database interactions, Cryptography.
- **Location**: `packages/core/src/**/*.test.ts`.
- **Example**: `auth.service.test.ts` verifies that duplicate emails throw `AUTH.USER_ALREADY_EXISTS`.

### 2. Edge App Tests (`apps/auth-edge`)

- **Focus**: HTTP Contract, Middleware, Routing, Headers.
- **Location**: `apps/auth-edge/src/**/*.test.ts`.
- **Example**: `index.test.ts` verifies that the `/v1/health` endpoint returns 200 and security headers (`X-Content-Type-Options`).

## 5. Path Aliases

Tests use the same path aliases as the source code, defined in `tsconfig.json` and `vitest.config.ts`:

- `@/*` -> `./src/*`
- `@axiom/core` -> `packages/core/src/index.ts`
- `@axiom/utils/testing` -> `packages/utils/src/testing.ts` (Contains `assertApiResponse` helper).
