# Testing Strategy & Quality Assurance

## 1. Overview

Axiom uses **Vitest** for testing. Our strategy emphasizes **Integration Testing** over granular Unit Testing for business logic, ensuring that the entire flow (DB -> Service -> Redis) works as expected.

## 2. Key Components

- **Test Runner**: Vitest (configured for threaded parallelism).
- **Database**: `testcontainers` (Postgres) or local Docker instance.
- **Helpers**: `TestContext`, `assertApiResponse`, `getTestBindings`.

## 3. The `TestContext` Helper

Located in `packages/core/src/testing/test-context.ts`.

This class initializes the entire backend stack for isolation:

1.  Initializes DB connection pool and `UnitOfWork`.
2.  Initializes Redis with a **random prefix**.
3.  Instantiates `AuthService`, `MfaService`, `TokenService`, etc.

**Usage:**

```typescript
import { TestContext } from '@axiom/core';

describe('Auth Flow', () => {
  let ctx: TestContext;

  beforeEach(async () => {
    ctx = await TestContext.create();
  });

  afterEach(async () => {
    await ctx.teardown();
  });

  it('should register a user', async () => {
    const user = await ctx.authService.register({ ... });
    expect(user.tenantId).toBe(ctx.tenantId);
  });
});
```

## 4. Testing Layers

### Core Logic Tests (`packages/core`)

- **Focus**: Business rules, Database interactions, Cryptography.
- **Example**: `auth.service.test.ts` verifies race conditions and MFA logic.

### Edge App Tests (`apps/auth-edge`)

- **Focus**: HTTP Contract, Middleware, Routing, Headers.
- **Helpers**:
  - `getTestBindings()`: Provides typesafe env vars.
  - `assertApiResponse(res, 'MESSAGE_KEY')`: Validates status code and error codes against `@axiom/utils`.

## 5. Implementation Details

Tests use path aliases defined in `tsconfig.json`:

- `@/*` -> `./src/*`
- `@axiom/core` -> `packages/core/src/index.ts`
- `@axiom/utils/testing` -> `packages/utils/src/testing.ts` (Contains `assertApiResponse`, `getAuthHeaders`, `extractRefreshCookie`).
