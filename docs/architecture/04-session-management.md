# Architecture: Session Management

## 1. Overview

While Access Tokens are stateless, Axiom maintains a stateful session layer to allow for revocation and theft detection. Sessions are stored in PostgreSQL and verified against the request context.

## 2. The Refresh Token

- **Storage**: The client receives the Refresh Token via an `HttpOnly`, `Secure`, `SameSite=Lax` cookie named `__Host-refresh_token`.
- **Persistence**: The database stores a SHA-256 hash of the token (`token_hash`). The raw token is never stored.
- **Validation**: On every refresh request, the provided token is hashed and matched against the database.

## 3. Token Rotation (Implemented)

Axiom enforces strict **Refresh Token Rotation**:

1.  When `/v1/auth/refresh` is called, the system validates the existing token.
2.  **Revocation**: The old session record is immediately deleted from the database (`sessionService.revokeSession`).
3.  **Replacement**: A new Refresh Token and a new Session record are created.
4.  **Result**: If an old token is reused, the database lookup will fail, returning `AUTH.INVALID_SESSION`. This effectively breaks the session chain for an attacker who intercepted an old token.

## 4. Device Fingerprinting (Theft Detection)

To prevent session hijacking, sessions are bound to the client's environment:

- **Generation**: A fingerprint is generated using `SHA256(IP_Address + User_Agent)`.
- **Validation**:
  - The fingerprint is recorded during initial login.
  - On every refresh, the current request's fingerprint is re-calculated.
  - If the fingerprints do not match (e.g., the cookie was moved to a different browser or IP), the system revokes the session immediately and returns `AUTH.SESSION_HIJACKED`.

## 5. Logout

- **Endpoint**: `/v1/auth/logout`.
- **Action**: The session record is deleted from the database, and the client-side cookie is cleared by setting `Max-Age=0`.
