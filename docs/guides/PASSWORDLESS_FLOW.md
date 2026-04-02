# Guide: Passwordless Authentication (Magic Links)

## 1. Overview

Axiom provides a highly secure, passwordless authentication flow via "Magic Links." This flow allows users to authenticate by clicking a cryptographically secure, single-use link sent to their email address.

Unlike stateless JWT-based magic links, which can be vulnerable to replay attacks if intercepted, Axiom uses a **Stateful Server-Side Nonce** architecture. The token's state is managed in Redis, guaranteeing that the link is strictly single-use and expires reliably.

## 2. Key Components

- **`MagicLinkService`**: The core service responsible for generating high-entropy tokens, storing them in Redis, and atomically verifying/deleting them.
- **`AuthService`**: Orchestrates the final session creation once the magic link is verified.
- **Redis**: Acts as the high-speed, ephemeral storage layer for the active magic link tokens.
- **Transactional Outbox**: Ensures that the intent to send the magic link email is durably recorded in PostgreSQL before the HTTP response is sent.

## 3. Architecture & Data Flow

1. **Input (The Request)**: The user submits their email to `POST /v1/auth/magic/login`.
2. **Process (Generation)**:
   - The system verifies the user exists (silently, to prevent enumeration).
   - `MagicLinkService` generates 32 bytes of cryptographic randomness (hex encoded).
   - The token, mapped to the user's email and tenant ID, is stored in Redis with a 15-minute TTL (Time-To-Live).
3. **Storage (Event Emission)**: An `AUTH.MAGIC_LINK_REQUESTED` event is written to the PostgreSQL `outbox` table within a transaction.
4. **Delivery**: The background Email Worker consumes the event from Redis Streams, renders the email template, and dispatches it via the configured provider (e.g., Resend).
5. **Output (Verification)**:
   - The user clicks the link, navigating to `GET /v1/auth/magic/verify?t=<TOKEN>`.
   - The system executes an atomic Lua script in Redis to fetch and immediately delete the token.
   - A standard refresh cookie and PASETO access token are issued.

## 4. Implementation Details

- **Pattern**: **Stateful Nonce** combined with the **Transactional Outbox Pattern**.
- **Algorithm**: Tokens are generated using `node:crypto`'s `randomBytes(32)`, yielding 256 bits of entropy.
- **Atomicity**: Verification utilizes a custom Redis Lua script (`GET_AND_DEL_LUA`) to ensure that concurrent requests using the same token cannot both succeed.

## 5. Security Considerations

- **Threat Model: Replay Attacks / Token Interception**
  - _Mitigation_: The atomic "Get-and-Delete" Lua script guarantees the token is destroyed the exact millisecond it is read. If an attacker intercepts the link and clicks it after the user, or if a network retry causes a double-click, the second request will fail with a `401 Unauthorized`.
- **Threat Model: User Enumeration**
  - _Mitigation_: The `POST /login` endpoint always returns a `200 OK` with a generic success message, regardless of whether the email exists in the database. Attackers cannot use this endpoint to scrape valid email addresses.
- **Threat Model: Stale Tokens**
  - _Mitigation_: Redis automatically evicts the token key after 15 minutes (`900` seconds), strictly limiting the window of opportunity for an intercepted link to be used.
