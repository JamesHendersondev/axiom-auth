# Architecture: Authentication Flow

## 1. Overview

Axiom implements a split-token architecture with support for Multi-Factor Authentication (MFA).

1.  **Access Tokens**: Short-lived, stateless **PASETO v4** tokens (Public) signed with Ed25519.
2.  **Refresh Tokens**: Long-lived, stateful opaque tokens stored in **HttpOnly cookies**.
3.  **MFA Pending Tokens**: Short-lived, restricted PASETO tokens used during the MFA step-up process.

## 2. Key Components

- **`AuthService`**: Orchestrates the login/registration logic.
- **`TokenService`**: Handles signing and verification of PASETO tokens.
- **`MfaService`**: Validates TOTP codes and manages backup codes.

## 3. Architecture & Data Flow

### Registration Flow (`POST /v1/auth/register`)

1.  **Validation**: `Valibot` validates email format and password complexity.
2.  **Hashing**: `PasswordService` hashes the password using **Argon2id**.
3.  **Transaction**:
    - `UserRepository` checks for existing email within the `tenant_id`.
    - Inserts `User` record.
    - Inserts `Identity` record.
    - Queues `USER.REGISTERED` event.
4.  **Response**: Returns the created user object.

### Login Flow (`POST /v1/auth/login`)

1.  **Lookup**: `UserRepository` fetches user and identity by email + tenant.
2.  **Verification**: Verifies password against stored hash.
3.  **MFA Check**:
    - The system checks `mfa_factors` for an active factor.
    - **If MFA Active**:
      - Issues a `mfa_pending` scoped PASETO token.
      - Returns `200 OK` with `{ mfaRequired: true, mfaToken: "..." }`.
    - **If MFA Inactive**:
      - Proceeds to **Session Creation**.

### MFA Verification Flow (`POST /v1/auth/mfa/verify`)

1.  **Input**: Client sends `mfaToken` and `code` (TOTP or Backup Code).
2.  **Token Check**: `TokenService` verifies the `mfaToken` has the `mfa_pending` scope.
3.  **Code Check**: `MfaService` verifies the TOTP code or checks against `BackupCodeRepository`.
4.  **Session Creation**:
    - Generates Refresh Token (stored in `sessions` table as hash).
    - Sets `__Host-refresh_token` cookie.
    - Mints Access Token.
5.  **Response**: Returns Access Token and User profile.

## 4. Implementation Details

- **Token Format**: PASETO v4 (Public).
- **Verification Strategy**:
  - Extract `kid` (Key ID) from the token footer.
  - `KeyService` fetches the corresponding Public Key.
  - Verify signature, expiration, and issuer.

## 5. Security Considerations

- **MFA Scope**: The `mfa_pending` token cannot be used to access protected API resources; it is strictly for the `/mfa/verify` endpoint.
- **Brute Force**: Rate limiting is applied to the login and verify endpoints to prevent code guessing.

## 6. Social Authentication Flow (OAuth/OIDC)

1. **Redirect** – The client initiates authentication by hitting the social login endpoint (e.g., `/v1/auth/social/google`). The system generates a high-entropy `nonce`, signs a `state` payload containing the `tenantId` and `redirectTo` URL for CSRF protection, and redirects the user to the OAuth provider's authorization page.

2. **Callback** – After the user authenticates, the provider redirects back to `/v1/auth/callback/{provider}` with an authorization `code` and the `state`. The system verifies the `state` signature against the `AUTH_PEPPER`, validates the nonce, and exchanges the `code` for an OIDC Access Token to retrieve the user's verified email and provider ID.

3. **Identity Linking** – The system attempts to match the profile to an existing user record by email within the scoped tenant.
   - **Match Found**: If the user exists but lacks an identity for this provider, a new `Identity` record is created and linked to the existing `User`.
   - **No Match**: A new `User` record and the associated `Identity` record are created atomically within a `UnitOfWork`.
   - **Finalization**: A stateful session is established, and a stateless PASETO v4 token is issued.
