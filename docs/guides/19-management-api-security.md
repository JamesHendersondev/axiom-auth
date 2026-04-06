# Management API Security & High-Privilege Access

## 1. Overview

The Management API provides programmatic access to administrative functions, such as user searching, status updates (banning), and tenant configuration. Because these actions bypass standard RBAC, they are protected by a specialized security model distinct from standard user sessions.

## 2. Key Architecture

Axiom Management Keys utilize a "Secret-Hashed" storage pattern to ensure that even a full database dump does not compromise the raw keys.

- **Format:** `ax_mgmt_[64_CHAR_HEX_SECRET]`
- **Entropy:** 256-bit random data generated via `node:crypto`.
- **Storage Strategy:**
  1. The raw key is shown to the administrator **exactly once** upon creation.
  2. The system computes a **SHA-256 hash** of the raw key.
  3. Only the `keyHash` and a `keyPreview` (e.g., `ax_mgmt_********abcd`) are persisted in the `api_keys` table.
