# Multi-Factor Authentication (MFA) Engine

## 1. Overview

The Axiom MFA Engine provides a robust "Step-Up" authentication layer. It implements the Time-based One-Time Password (TOTP) standard (RFC 6238).

The system is built on the **Intermediate Token Pattern**. Instead of granting full access immediately, the system pauses the lifecycle for MFA-enabled users, issuing a restricted "MFA Pending" token.

## 2. Key Components

- **`MfaService`**: The domain logic core. It generates secrets, produces QR codes, and validates tokens.
- **`MfaRepository`**: Manages the lifecycle of authentication factors (`pending` vs `active`).
- **`BackupCodeRepository`**: Manages the generation and atomic "burning" of recovery codes.
- **`mfa_pending` Token**: A restricted PASETO v4 token that is only authorized for the `/v1/auth/mfa/verify` endpoint.

## 3. Architecture & Data Flow

### A. Enrollment Flow (Setup & Activation)

1. **Initiation**: User requests `POST /v1/mfa/setup`.
2. **Security Guard**: The `MfaService` checks if an active factor already exists. If so, it throws `MFA.ALREADY_ENABLED` (409 Conflict).
3. **Staging**: A 20-byte secret is saved as `pending`. A QR code is returned.
4. **Proof of Possession**: User submits a code to `POST /v1/mfa/activate`.
5. **Finalization**: If valid, the factor becomes `active`, and 10 hashed backup codes are issued.

### B. Authentication Flow (The Step-Up)

1. **Primary Check**: User submits credentials to `/login`.
2. **Interruption**: If an active MFA factor is found, the system returns `mfaRequired: true` and the `mfaToken`.
3. **Secondary Check**: User submits the TOTP code and the `mfaToken` to `/v1/auth/mfa/verify`.
4. **Resolution**: `AuthService` validates the token and the code, then issues the final session.

## 4. Implementation Details

- **Algorithm**: **TOTP (RFC 6238)** using SHA-1, 6 digits, and 30-second steps.
- **Drift Compensation**: A window of ±1 (30s) is allowed for clock desynchronization.
- **Backup Codes**: Single-use codes stored as Argon2id hashes.

## 5. Security Considerations

- **Token Scoping**: The `mfaToken` cannot be used to access standard protected routes.
- **Fail-Fast Error Handling**: The system throws specific `ApiError` keys (e.g., `MFA.INVALID_CODE`) to ensure the client can react appropriately.
