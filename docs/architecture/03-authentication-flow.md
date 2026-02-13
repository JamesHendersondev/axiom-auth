# Architecture: Authentication Flow

## 1. Overview

Axiom implements a split-token architecture:

1.  **Access Tokens**: Short-lived, stateless **PASETO v4** tokens (Public) signed with Ed25519.
2.  **Refresh Tokens**: Long-lived, stateful opaque tokens stored in **HttpOnly cookies**.

## 2. Registration Flow (`POST /v1/auth/register`)

1.  **Validation**: `Valibot` validates email format and password complexity.
2.  **Hashing**: `PasswordService` hashes the password using **Argon2id** (via `hash-wasm` for Edge compatibility).
3.  **Transaction**:
    - Checks for existing user email within the specific `tenant_id`.
    - Inserts `User` record.
    - Inserts `Identity` record (provider: 'email').
    - Writes `USER.REGISTERED` event to the `outbox` table.
4.  **Response**: Returns the created user object (sanitized).

## 3. Login Flow (`POST /v1/auth/login`)

1.  **Lookup**: Fetches user and identity by email + tenant.
2.  **Verification**: Verifies password against stored hash using `hash-wasm`.
3.  **Session Creation**:
    - Generates a high-entropy random hex string (Refresh Token).
    - Hashes the token (SHA-256).
    - Stores the _hash_ in the `sessions` table.
    - Sets the raw refresh token in a secure HttpOnly cookie (`__Host-refresh_token`).
4.  **Token Minting**:
    - `TokenService` signs a PASETO v4 Access Token using the active private key from KMS.
    - Payload includes `sub` (userId), `tid` (tenantId), and `role`.
5.  **Response**: Returns JSON containing the Access Token and User profile.

## 4. Token Verification

- **Format**: PASETO v4 (Public).
- **Verification Strategy**:
  - Extract `kid` (Key ID) from the token footer.
  - `KeyService` fetches the corresponding Public Key from Redis (or DB fallback).
  - Verify signature.
  - Enforce expiration (`exp`) and issuer (`iss`).
