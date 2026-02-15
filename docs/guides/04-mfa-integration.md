# Multi-Factor Authentication (MFA) Engine

## 1. Overview

The Axiom MFA Engine provides a robust "Step-Up" authentication layer designed to protect user accounts against credential theft. By implementing the Time-based One-Time Password (TOTP) standard (RFC 6238), Axiom ensures compatibility with all industry-standard authenticator applications (Google Authenticator, Authy, 1Password, etc.).

The system is built on the **Intermediate Token Pattern**. Instead of granting full access immediately upon password verification, the system pauses the authentication lifecycle for MFA-enabled users, issuing a restricted, short-lived "Pending" token. This architecture ensures that even a compromised password is insufficient to gain access to protected resources or establish a long-lived session.

## 2. Key Components

- **`TotpService`**: The cryptographic core responsible for generating random Base32 secrets, producing `otpauth://` URIs for QR codes, and validating 6-digit tokens with clock-drift compensation.
- **`mfa_factors` Table**: The persistence layer for shared secrets. It tracks the lifecycle of a factor through `pending` (setup) and `active` (verified) states.
- **`backup_codes` Table**: Stores one-time recovery codes. To maintain zero-knowledge security, codes are stored as Argon2id hashes rather than plain text.
- **`mfa_pending` Token**: A restricted PASETO v4 token issued after a successful password check. It carries a specific scope that is only authorized to hit the MFA verification endpoint.
- **`AuthService`**: The orchestrator that detects active MFA factors during the login flow and manages the transition between authentication states.

## 3. Architecture & Data Flow

### A. Enrollment Flow (Setup & Activation)

1. **Initiation**: The user requests `POST /v1/mfa/setup`. The system generates a 20-byte random secret.
2. **Staging**: The secret is saved to `mfa_factors` with a `pending` status. A QR code (Data URL) is returned to the frontend.
3. **Proof of Possession**: The user scans the code and submits the 6-digit token to `POST /v1/mfa/activate`.
4. **Finalization**: The system verifies the token. If valid, the status is flipped to `active`, and 10 hashed backup codes are generated and returned to the user (once).

### B. Authentication Flow (The Step-Up)

1. **Primary Check**: User submits credentials to `POST /v1/auth/login`. The system verifies the password.
2. **Interruption**: If an active MFA factor is found, the system returns `mfaRequired: true` and an `mfaToken`. No session cookie is issued.
3. **Secondary Check**: The frontend presents the TOTP UI. The user submits the 6-digit code and the `mfaToken` to `POST /v1/auth/mfa/verify`.
4. **Resolution**: The system validates the token signature and the TOTP code. Upon success, it issues the final `accessToken` and the `__Host-refresh_token` cookie.

## 4. Implementation Details

- **Pattern**: **Intermediate Token Pattern**. This keeps the authentication state machine stateless on the server side, as the "pending" state is encapsulated in the signed token held by the client.
- **Algorithm**: **TOTP (RFC 6238)** using SHA-1, 6 digits, and a 30-second step period.
- **Drift Compensation**: The system allows a window of **1** (±30 seconds) to account for network latency or slight clock desynchronization between the user's device and the Edge runtime.
- **Libraries**:
  - `otpauth` for cryptographic token logic.
  - `qrcode` for scannable image generation.
  - `hash-wasm` (Argon2id) for secure backup code hashing on the Edge.

## 5. Security Considerations

- **Token Scoping**: The `mfaToken` is strictly scoped. If an attacker attempts to use this token to access `/v1/users/me` or other protected routes, the `requireAuth` middleware will reject it due to the `mfa_pending` scope.
- **Brute Force Mitigation**: The `mfa/verify` endpoint is subject to strict rate limiting (Sliding Window) to prevent attackers from guessing the 6-digit code.
- **Backup Code Burning**: Backup codes are "Single-Use." The system performs an atomic "Check-and-Burn" operation; once a backup code is used to login, its `used_at` timestamp is set, rendering it invalid for future attempts.
- **Secret Encryption**: MFA secrets are sensitive. While currently stored in the DB, they should be treated as PII and are planned for transition to a dedicated KMS-backed encryption layer in future hardening phases.
