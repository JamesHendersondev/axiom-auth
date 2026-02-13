# Architecture: Session Management

## 1. Overview

Axiom utilizes a **Split-Token Architecture** to maintain user sessions. This model balances the high-performance requirements of global API authorization (stateless) with the security requirements of session control and revocation (stateful).

## 2. Key Components

- **Access Token**: A short-lived (15 min) stateless PASETO v4 token used for API authorization.
- **Refresh Token**: A long-lived (30 day) opaque high-entropy token stored in a secure cookie.
- **`SessionService`**: Manages the lifecycle, hashing, and database persistence of sessions.
- **`CookieService`**: Manages the injection and clearing of the `__Host-` prefixed cookies on the Edge.

## 3. Architecture & Data Flow

### The Refresh Loop (Token Rotation)

1. **Request**: The client sends a `POST /v1/auth/refresh` request. The browser automatically includes the `__Host-refresh_token` cookie.
2. **Validation**: The system hashes the provided token and queries the `sessions` table.
3. **Rotation**:
   - The existing session record is **immediately deleted** from the database.
   - A brand-new Refresh Token and Session record are generated.
4. **Response**: The server returns a new Access Token (JSON) and sets a new Refresh Token (Cookie).

## 4. Implementation Details

- **Cookie Security**: Cookies are configured with `HttpOnly`, `Secure`, `SameSite=Lax`, and the `__Host-` prefix to prevent XSS, CSRF, and subdomain shadowing.
- **Device Fingerprinting**: Every session is bound to a fingerprint generated via `SHA-256(IP Address + User-Agent)`. If a refresh request comes from a different fingerprint, the session is revoked.
- **Storage**: Only the **SHA-256 hash** of the Refresh Token is stored in the database.

## 5. Security Considerations

- **Replay Attack Detection**: Because tokens are rotated (deleted) upon use, an attacker attempting to use a stolen, previously-used token will fail the database lookup.
  - _Note_: Currently, this breaks the specific session chain. A future "Family Revocation" feature is planned to invalidate all user sessions upon replay detection.
- **Session Hijacking**: Fingerprint validation ensures that a stolen cookie cannot be easily used from a different network or device context.
