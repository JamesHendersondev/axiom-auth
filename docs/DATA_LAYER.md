# 💾 Data Layer Handbook (Drizzle & Multi-Tenancy)

The Axiom data layer is built on **Drizzle ORM** and **PostgreSQL**. Our core principle is **Row-Level Isolation**, meaning it must be syntactically impossible to access data without an explicit tenant context.

## 1. Entity Relationship Diagram (ERD)

We use a normalized schema to handle complex identity management.

| Table        | Role                                       | Key Relationships                         | Multi-Tenancy Key                  |
| :----------- | :----------------------------------------- | :---------------------------------------- | :--------------------------------- |
| `tenants`    | The root container (Workspace).            | 1:N with `users`                          | `id` (Primary Key)                 |
| `users`      | The internal profile (e.g., name, role).   | N:1 with `tenants`, 1:N with `identities` | `tenant_id` (Foreign Key)          |
| `identities` | The credentials (password hash, OAuth ID). | N:1 with `users`                          | Inherits `tenant_id` via `user_id` |

**Key Constraint:** The `users_tenant_email_idx` ensures that an email address is only unique _within_ a single tenant. Alice can sign up for both "Acme Corp" and "Beta Corp" with the same email.

## 2. Access Patterns: The Golden Rules

All interactions with the database must be done through one of the following patterns, which enforce security and transactional integrity.

### 2.1. Tenant-Scoped Access (`TenantScope`)

This is the standard way to read and write data. The `TenantScope` class ensures that a `WHERE tenant_id = ?` clause is automatically appended to every query.

**Usage:**

```typescript
// ❌ Anti-Pattern: Do not use the raw DB client for tenant data.
// const results = await db.select().from(users); // DANGEROUS!

// ✅ Correct Pattern: Instantiate with Tenant ID
const scope = new TenantScope(dbClient, "tenant_123");

// This query is guaranteed to only return users belonging to 'tenant_123'
const user = await scope.findUserByEmail("user@example.com");
```

**Security Enforcement:**
The `TenantScope` constructor accepts the `tenantId` and uses it as a private property. When executing write operations (like `createUser`), it **forces** the `tenant_id` to match the scope's context, ignoring any malicious or accidental ID passed in the input data.

### 2.2. Atomic Transactions (`UnitOfWork`)

For operations that involve multiple steps (e.g., creating a user and their first identity), we must wrap them in a transaction to ensure atomicity. The **Unit of Work (UoW)** pattern abstracts Drizzle's transaction API and provides the necessary `TenantScope` within the transaction context.

**Usage:**

```typescript
const uow = new UnitOfWork(dbClient, "tenant_123");

const result = await uow.execute(async (scope) => {
  // Step 1: Create the User (atomic)
  const [newUser] = await scope.createUser({
    email: "new@user.com",
    name: "New User",
  });

  // Step 2: Create the Identity (atomic)
  const [newIdentity] = await scope.createIdentity({
    userId: newUser.id,
    provider: "email",
    providerId: newUser.email,
    passwordHash: "argon2_hash",
  });

  // If Step 2 fails, Step 1 is rolled back.
  return { user: newUser, identity: newIdentity };
});
```

## 3. Anti-Patterns (Security Risks)

The following practices are forbidden in business logic files (`packages/core`, `apps/auth-edge`, `apps/control-plane`):

1.  **Direct Drizzle Client Usage:** Do not use the raw `db` client for any operation involving the `tenants`, `users`, or `identities` tables. **Always use `TenantScope` or `UnitOfWork`.**
2.  **Manual Transaction Management:** Do not manually pass Drizzle transaction objects (`tx`) between services. Use the `UnitOfWork` abstraction.
3.  **Missing `tenantId` in API:** Never rely on the client or user input to provide the `tenantId` for security checks. The `tenantId` must be derived from the authenticated session or the request context (e.g., domain name resolution) and injected into the `TenantScope`.
