# Architecture: Authentication Flow

## 1. Overview

Axiom implements a split-token architecture, separating short-lived authorization from long-lived session management.

## 2. Login Flow (`POST /v1/auth/login`)

1.  **Lookup**: `AuthService` fetches user and identity by email + tenant via the `UserRepository`.
2.  **Verification**: Verifies password against stored hash using `Argon2id`.
3.  **MFA Check**:
    - If an active MFA factor exists, the flow is interrupted.
    - The system returns `AUTH.MFA_REQUIRED` with a restricted `mfaToken` (scope: `mfa_pending`).
4.  **Finalization**: If no MFA is required, a session is created and a PASETO v4 Access Token is issued.

## 3. MFA Verification Flow (`POST /v1/auth/mfa/verify`)

1.  **Token Validation**: The `AuthService` verifies the `mfaToken`. It strictly enforces the `mfa_pending` scope and ensures the token has not expired.
2.  **Challenge**: The `MfaService` validates the 6-digit TOTP code or a Backup Code.
3.  **Promotion**: Upon successful verification, the system "promotes" the request to a full session, issuing the `accessToken` and the `__Host-refresh_token` cookie.

## 4. Token Verification (General)

- **Format**: PASETO v4 (Public).
- **Verification Strategy**:
  - Extract `kid` (Key ID) from the token footer.
  - `KeyService` fetches the corresponding Public Key from Redis (or DB fallback).
  - Verify signature and enforce expiration (`exp`).
