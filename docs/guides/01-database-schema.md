# Guide: Database Schema & Conventions

## 1. Overview

Axiom uses **PostgreSQL** managed by **Drizzle ORM**. The schema is defined in `packages/database/src/schema.ts`. We adhere to strict naming conventions to ensure consistency between the SQL layer (snake_case) and the TypeScript application layer (camelCase).

## 2. Key Components

- **`packages/database`**: Contains all schema definitions and migrations.
- **`@axiom/config`**: Contains Enums used in the schema (`UserRole`, `MfaStatus`, etc.).

## 3. Core Schema Patterns

### Multi-Tenancy (`tenant_id`)

- **Rule**: Every entity that belongs to a customer **MUST** have a `tenant_id` column.
- **Referential Integrity**: `tenant_id` always references `tenants.id` with `onDelete: 'cascade'`.

## 4. Key Tables

| Table                      | Description                                                                 | Key Columns                                 |
| :------------------------- | :-------------------------------------------------------------------------- | :------------------------------------------ |
| **`tenants`**              | The root container for data.                                                | `slug` (unique), `name`                     |
| **`users`**                | Profiles within a tenant.                                                   | `email`, `role` (default: 'member')         |
| **`identities`**           | Auth credentials (password/social).                                         | `provider` ('email'), `password_hash`       |
| **`sessions`**             | Active refresh sessions.                                                    | `token_hash`, `device_fingerprint`          |
| **`keys`**                 | KMS storage (Ed25519).                                                      | `public_key`, `private_key`, `status`       |
| **`mfa_factors`**          | TOTP secrets.                                                               | `secret`, `status` ('pending'/'active')     |
| **`backup_codes`**         | Hashed recovery codes.                                                      | `code_hash`, `used_at`                      |
| **`outbox`**               | Event bus buffer.                                                           | `event_name`, `payload`, `status`           |
| **`tenant_oauth_configs`** | Stores provider-specific credentials (Client ID/Secret) scoped to a tenant. | `tenant_id` (FK), `provider` (Unique Index) |

## 5. Implementation Details

### Enums

Enums are defined in `packages/config` and imported into the schema.

- **`UserRole`**: `'admin'`, `'member'`, `'moderator'`
- **`MfaStatus`**: `'pending'`, `'active'`
- **`OutboxStatus`**: `'PENDING'`, `'PROCESSED'`
