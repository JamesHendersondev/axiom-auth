# Email Verification (Gated Access Model)

## 1. Overview

Axiom utilizes a **Gated Access** model for security and data integrity. While users can register and log in immediately, sensitive or resource-intensive actions are restricted until the user proves ownership of their email address.

This is enforced at the Edge using the `ev` (Email Verified) claim in the PASETO access token, ensuring zero-latency protection without database lookups on every request.

## 2. The Verification Lifecycle

### Phase A: Auto-Initiation

Upon successful registration via `POST /v1/auth/register`, the system:

1.  Generates a 32-byte high-entropy hex token.
2.  Stores the token in Redis with a 24-hour TTL.
3.  Emits a `USER.REGISTERED` event containing the token.
4.  The Email Worker dispatches the verification link to the user.

### Phase B: Atomic Consumption

When the user clicks the link:

1.  The frontend calls `POST /v1/auth/verify-email` with the token.
2.  The system executes an atomic Redis Lua script to "Burn-on-Read."
3.  The user's `emailVerifiedAt` timestamp is updated in PostgreSQL.
4.  Subsequent tokens issued to this user will contain `ev: true`.

## 3. The "ev" Claim & Middleware

The PASETO access token includes a boolean claim `ev`.

- **`ev: false`**: User can access their profile and basic dashboard but is blocked from "Permission-Guarded" routes (e.g., inviting members, deleting orgs).
- **`ev: true`**: Full access granted based on RBAC roles.
- **Agents**: AI Agents are exempt from this gate and always carry `ev: true`.

## 4. Handling 403 Verification Required

If a request is blocked, the API returns:

```json
{
  "success": false,
  "error": "ApiError",
  "message": "Email verification is required to perform this action.",
  "code": "VERIFICATION_REQUIRED",
  "traceId": "..."
}
```

**Recommended Frontend Flow:**

1.  Intercept the `VERIFICATION_REQUIRED` code.
2.  Redirect the user to a verification prompt page.
3.  Provide a "Resend Email" button that calls `POST /v1/auth/verify-email/resend`.

## 5. Rate Limiting

The `resend` endpoint is strictly rate-limited to **1 request every 2 minutes** per user to prevent mail server abuse and protect our domain reputation.
