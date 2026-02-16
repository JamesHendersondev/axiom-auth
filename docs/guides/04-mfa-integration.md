# Multi-Factor Authentication (MFA) Engine

## 1. Overview

The Axiom MFA Engine provides a robust "Step-Up" authentication layer. By implementing the Time-based One-Time Password (TOTP) standard (RFC 6238), Axiom ensures compatibility with all industry-standard authenticator applications.

The system uses an **Intermediate Token Pattern**. Instead of granting full access immediately upon password verification, the system pauses the authentication lifecycle for MFA-enabled users, issuing a restricted "Pending" token.

## 2. Key Components

- **`MfaService`**: The cryptographic core responsible for generating secrets, validating 6-digit tokens, and managing backup code generation.
- **`MfaRepository`**: Manages the `mfa_factors` table (secrets).
- **`BackupCodeRepository`**: Manages the `backup_codes` table (hashed codes).
- **`mfa_pending` Token**: A restricted PASETO v4 token issued after a successful password check.
- **`AuthService`**: The orchestrator that detects active MFA factors during login.

## 3. Architecture & Data Flow

### Enrollment Flow (Setup & Activation)

1. **Initiation**: User requests `POST /v1/mfa/setup`. `MfaService` generates a secret.
2. **Staging**: Secret saved to `mfa_factors` (status: `pending`). QR code returned.
3. **Proof of Possession**: User submits code to `POST /v1/mfa/activate`.
4. **Finalization**:
   - `MfaService` validates code.
   - Factor status updated to `active`.
   - 10 backup codes are generated, hashed, and stored via `BackupCodeRepository`.
   - Plaintext backup codes returned to user once.

### Authentication Flow (The Step-Up)

1. **Primary Check**: `AuthService` verifies password.
2. **Interruption**: If MFA active, return `mfaRequired: true` and `mfaToken`.
3. **Secondary Check**: User submits code + `mfaToken` to `POST /v1/auth/mfa/verify`.
4. **Resolution**: `AuthService` validates token scope and calls `MfaService` to verify TOTP or Backup Code. On success, issues session.

## 4. Implementation Details

- **Pattern**: **Intermediate Token Pattern**.
- **Algorithm**: **TOTP (RFC 6238)** using SHA-1, 6 digits, 30s period.
- **Drift**: ±30 seconds (window of 1).
- **Backup Codes**: Stored as **Argon2id hashes**. "Check-and-Burn" logic ensures single use via `used_at` timestamp.

## 5. Security Considerations

- **Token Scoping**: The `mfaToken` has `scope: 'mfa_pending'`. It cannot be used for standard API access.
- **Backup Code Security**: Codes are never stored in plaintext. If the DB is compromised, the backup codes remain secure.
