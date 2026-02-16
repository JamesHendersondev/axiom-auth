# Guide: Configuration & Infrastructure

## 1. Environment Variables

Axiom uses `dotenv` and `zod` for strict environment validation. The schema is defined in `packages/utils/src/config/env.ts`.

| Variable               | Description                                      | Required? |
| :--------------------- | :----------------------------------------------- | :-------- |
| **`DATABASE_URL`**     | PostgreSQL connection string (`postgres://...`). | Yes       |
| **`EDGE_REDIS_URL`**   | Upstash/Redis HTTP URL for Edge runtime.         | Yes       |
| **`EDGE_REDIS_TOKEN`** | Upstash/Redis Auth Token.                        | Yes       |
| **`AUTH_PEPPER`**      | Secret string for Argon2id password hashing.     | Yes       |
| **`APP_ENV`**          | `development`, `production`, or `test`.          | Yes       |
| **`ALLOWED_ORIGINS`**  | Comma-separated list of CORS origins.            | Yes       |

## 2. Redis Key Strategy

To prevent key collisions and ensure type safety, we use a central key factory located in `packages/core/src/infrastructure/redis/utils/keys.ts`. **Do not use raw string literals for Redis keys.**

### `CacheKeys` Factory

- **KMS (Key Management)**
  - `kms:private:active` -> Current signing key.
  - `kms:jwks` -> Cached JWKS JSON.
  - `kms:rotation:lock` -> Distributed lock for key rotation.

- **Auth**
  - `auth:session:{sessionId}` -> Cached session data.
  - `auth:ratelimit:{ip}` -> Sliding window log for IP.

- **Streams**
  - `stream:auth:events` -> The main event bus stream.

## 3. Shared Configuration Constants

Business logic configuration and Enums are centralized in `packages/config/src/index.ts`.

### Configuration Objects

#### `KMS_CONFIG`

- **Rotation Interval**: 30 days.
- **Grace Period**: 7 days (old keys remain valid for verification).
- **Cache TTL**:
  - Private Key: 1 hour.
  - Public Key: 24 hours.

#### `RATE_LIMIT_CONFIG`

- **Default**: 10 requests per 60 seconds.
- **Strict**: 5 requests per 60 seconds (for sensitive endpoints).

#### `AUTH_CONFIG`

- **Session Expiry**: 30 days.
- **Cookie Name**: `__Host-refresh_token`.

#### `MFA_CONFIG`

- **Issuer**: 'Axiom' (Default issuer name displayed in Authenticator apps).

### System Enums

Centralized enums to ensure type safety across Database and Application layers.

- **`UserRole`**: `admin`, `member`, `moderator`
- **`MfaStatus`**: `pending`, `active`
- **`MfaType`**: `totp`
- **`TokenScope`**: `access`, `mfa_pending`
- **`OutboxStatus`**: `PENDING`, `PROCESSED`
