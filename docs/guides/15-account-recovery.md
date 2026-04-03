# Guide: Account Recovery & Security Hygiene

## 1. Overview

Axiom implements a high-security, stateful account recovery flow. Unlike traditional stateless JWT recovery links—which are vulnerable to replay attacks and difficult to revoke—Axiom utilizes a **Stateful Nonce Pattern** backed by Redis. This ensures that recovery links are strictly one-time-use and provide a definitive "Kill Switch" for compromised accounts.

## 2. The Recovery Lifecycle

### Phase A: Initiation (Forgot Password)

1. **Endpoint**: `POST /v1/auth/password/forgot`
2. **Enumeration Protection**: The API utilizes a "Blind Success" pattern. It always returns `200 OK` with a generic message, regardless of whether the email exists.
3. **Token Generation**: If the user exists, a 256-bit high-entropy token is generated and stored in Redis with a 15-minute TTL.
4. **Outbox Integration**: An `AUTH.PASSWORD_RECOVERY_REQUESTED` event is written to the PostgreSQL Outbox within the same transaction that verifies the user, ensuring the email is only sent if the database is consistent.

### Phase B: Verification & Consumption (The Reset)

1. **Endpoint**: `POST /v1/auth/password/reset`
2. **Atomic Burn**: Verification is performed via a Redis Lua script (`GET_AND_DEL_LUA`). This ensures that the token is read and destroyed in a single atomic operation, preventing race conditions and replay attacks.
3. **Global Revocation**: Upon a successful reset, the system executes a "Security Reset." Every active session for that user in the `sessions` table is deleted, forcing a logout on all devices globally.

## 3. Security Features

### Stateful Nonce vs. Stateless JWT

| Feature          | Stateless (JWT)         | Axiom (Stateful)            |
| :--------------- | :---------------------- | :-------------------------- |
| **Revocation**   | Impossible until expiry | Instant (Delete from Redis) |
| **One-Time Use** | Requires DB tracking    | Native (Atomic Burn)        |
| **Payload Size** | Large (Claims)          | Tiny (Hex String)           |

### Re-Authentication Requirement

For the `PATCH /v1/user/me/password` endpoint (used by logged-in users), we enforce a **Re-authentication** check. The user must provide their `currentPassword` to prevent session hijacking attacks from modifying account credentials.

## 4. Technical Implementation

- **Algorithm**: Argon2id (for password hashing).
- **Entropy**: 32 bytes (via `node:crypto`).
- **Atomicity**: Redis Lua Scripts.
- **Consistency**: Transactional Outbox Pattern.
