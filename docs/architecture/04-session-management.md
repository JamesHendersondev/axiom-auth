# Architecture: Session Management

## 1. Overview

While Access Tokens are stateless, Axiom maintains a stateful session layer to allow for revocation, device management, and theft detection. Sessions are stored in PostgreSQL and cached in Redis.

## 2. The Refresh Token

- **Storage**: The client receives the Refresh Token _only_ via an `HttpOnly`, `Secure`, `SameSite=Lax` cookie named `__Host-refresh_token`.
- **Persistence**: The database stores a SHA-256 hash of the token, not the raw token. This prevents database leaks from compromising active sessions.
- **Lifecycle**:
  - **Creation**: On Login.
  - **Usage**: Sent to `/v1/auth/refresh` to obtain a new Access Token.
  - **Revocation**: On Logout or Security Event.

## 3. Token Rotation

Axiom implements **Refresh Token Rotation** to detect token theft.

1.  When `/v1/auth/refresh` is called, the old Refresh Token is validated.
2.  If valid, the old session is revoked (deleted or marked used).
3.  A **new** Refresh Token is generated and issued to the client.
4.  A new Access Token is issued.

_Note: If a previously used refresh token is presented, the system detects a replay attack and revokes all sessions associated with that user family._

## 4. Device Fingerprinting

To prevent session hijacking (where a cookie is stolen and used on a different machine), we bind sessions to a device fingerprint.

- **Generation**: `SHA256(IP_Address + User_Agent)`.
- **Validation**:
  - On Login, the fingerprint is stored in the `sessions` table.
  - On Refresh, the current request's fingerprint is calculated.
  - If the current fingerprint does not match the stored fingerprint, the session is immediately revoked and a `AUTH.SESSION_HIJACKED` error is thrown.

## 5. Logout

- **Endpoint**: `/v1/auth/logout`.
- **Action**:
  - Validates the current Refresh Token.
  - Deletes the session record from the database.
  - Clears the cookie (sets `Max-Age=0`).
