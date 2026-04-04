# Guide: User Self-Service & Session Management

## 1. Overview

The User Self-Service module provides authenticated users with direct access to their "Source of Truth" identity data and active security sessions. While PASETO tokens provide stateless authorization at the Edge, these endpoints allow the frontend to synchronize with the latest database state and manage account security.

## 2. Identity Management (The Source of Truth)

### GET `/v1/user/me`

Retrieves the absolute latest profile data. This is used to resolve "Stale Token" issues where a user's attributes (like their name) have changed but their current access token has not yet expired.

**Data Sanitization:**
The response is strictly mapped to a DTO. We explicitly exclude:

- Password hashes
- Provider-specific internal IDs
- Full identity objects

### PATCH `/v1/user/me`

Allows partial updates to the user profile.

- **Validation:** Enforced via Valibot (`UpdateProfileSchema`).
- **Constraints:** Minimum 2 characters, maximum 100 characters for names.
- **Audit:** Every update triggers an automatic refresh of the `updatedAt` timestamp.

## 3. Session Auditing & Revocation

Axiom provides users with full transparency into who is accessing their account.

### Listing Sessions (`GET /v1/user/me/sessions`)

Returns a list of all active refresh tokens associated with the user.

- **isCurrent Logic:** The system identifies the "Current" device by hashing the request's refresh cookie and comparing it against the database records.
- **Sanitization:** Sensitive fields like `tokenHash` and `deviceFingerprint` are **never** leaked to the client.

### Targeted Revocation (`DELETE /v1/user/me/sessions/:id`)

Allows a user to remotely log out a specific device (e.g., a lost phone or a public computer).

- **Security:** Implements strict **IDOR (Insecure Direct Object Reference) Protection**. The database query requires both the `sessionId` and the `userId` to match, preventing users from revoking sessions belonging to others.

### The "Nuclear Option" (`POST /v1/user/me/sessions/revoke-others`)

A security "Kill Switch" that invalidates every active session globally _except_ for the one currently being used.

- **Mechanism:** Performs a bulk deletion where `userId == current` AND `tokenHash != current`.

## 4. Architectural Patterns

- **DTO Mapping:** We use explicit object literals in the route handlers to define the public API contract, decoupling our database schema from our JSON responses.
- **Atomic Burn:** Session revocation is immediate at the database level. Because our `auth-edge` checks the database during the `/refresh` flow, a revoked session can never obtain a new access token.
- **Type Safety:** We use Discriminated Unions for API responses to ensure the frontend can safely handle both success and error states.
