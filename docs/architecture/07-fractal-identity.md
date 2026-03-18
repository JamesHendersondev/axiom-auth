# Architecture: Fractal Identity & Context Switching

## 1. Overview

In Project Axiom, identity is not a flat attribute. We utilize a **Fractal Identity** model where a single User (authenticated globally within a Tenant) can operate across multiple **Organizations** (teams or workspaces) with distinct authority levels in each.

To maintain zero-latency performance at the Edge, we use **Claims-Based Authorization** via **Context Switching**.

## 2. The Context Switching Flow

Instead of checking the database for permissions on every request, we perform a "Context Switch" when the user selects an organization:

1.  **Request**: The client calls `POST /v1/auth/org/switch` with a target `orgId`.
2.  **Verification**: The `AuthService` verifies the user's membership in that specific organization.
3.  **Flattening**: The system retrieves all permissions associated with the user's role in that org and flattens them into a simple array of strings.
4.  **Re-minting**: A new PASETO access token is issued, "baking" the `orgId` and `orgPermissions` into the token claims.
5.  **Persistence**: The client uses this new token for all subsequent requests to that organization.

## 3. Token Claims Structure

A context-aware token contains the following specialized claims:

```json
{
  "sub": "user_uuid",
  "tid": "tenant_uuid",
  "orgId": "org_uuid",
  "orgRole": "Admin",
  "orgPermissions": ["org:delete", "member:invite", "member:read"]
}
```

## 4. Security & Performance Benefits

- **Stateless Enforcement**: Our Edge runtime (`auth-edge`) can authorize requests in sub-milliseconds by simply checking if a permission string exists in the token's `orgPermissions` array.
- **Zero Database Overhead**: No SQL joins are required for authorization after the initial context switch.
- **Cryptographic Integrity**: Because the token is signed with Ed25519, the permissions cannot be tampered with by the client.
- **Atomic Revocation**: If a user is removed from an organization, their context-specific token is invalidated during the next session refresh or via a global revocation event.
