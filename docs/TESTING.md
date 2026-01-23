# 🧪 Testing Strategy & Guide

## The Core Philosophy

"Tests must be faster than coffee."

We enforce **Parallel Execution** and **Strict Isolation**. This means:

1.  **No Shared State:** Test A cannot depend on Test B running first.
2.  **Clean Slate:** The database is wiped (`TRUNCATE`) before _every_ test file.
3.  **Real Infrastructure:** We test against real Postgres and Redis instances (via Localhost or Docker), not mocks.

## 🚦 Running Tests

```bash
# Run all tests
pnpm test

# Run in watch mode (re-runs on save)
pnpm test:watch
```

## 🏭 The Factory Pattern

**NEVER** hardcode IDs or emails. Hardcoded data causes collision errors when tests run in parallel.

**❌ BAD:**

```typescript
const user = { id: "user_1", email: "bob@test.com" }; // Will fail if another test uses "bob"
```

**✅ GOOD:**

```typescript
import { createUser } from "./factories";

const user = createUser("tenant_123"); // Generates random, valid data
```

## 🧩 Writing a New Test

Create a file ending in `.spec.ts` or `.test.ts`.

```typescript
import { describe, it, expect } from "vitest";
import { Pool } from "pg";

describe("User Service", () => {
  it("should create a user", async () => {
    // 1. Arrange
    const tenant = createTenant();

    // 2. Act
    // ... call your service ...

    // 3. Assert
    expect(true).toBe(true);
  });
});
```

## ⚠️ Troubleshooting

- **"Relation does not exist"**: Ensure your test database (`axiom_test`) exists and migrations have run.
- **"Connection refused"**: Ensure Postgres/Redis are running on the ports defined in `.env.test`.
