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
