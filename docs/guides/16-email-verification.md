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
