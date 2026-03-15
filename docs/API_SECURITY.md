# API Security & M2M Authentication

## 1. API Key Architecture

Axiom uses high-entropy API Keys for service-level authentication. Our implementation follows the "Secret Hashing" principle.

### Key Structure

- **Format:** `ax_live_[64_CHAR_HEX_SECRET]`
- **Prefix:** `ax_live_` (Used for secret scanning compatibility with GitHub/GitLab).
- **Entropy:** 32 bytes of random data generated via `node:crypto`.

## 2. Storage Strategy

**We never store raw API keys.**

1.  **Generation:** The `ApiKeyService` generates the `rawKey`.
2.  **Hashing:** We compute a **SHA-256** hash of the `rawKey`.
3.  **Persistence:** Only the `keyHash` and a `keyPreview` (e.g., `ax_live_********abcd`) are saved to the database.
4.  **Exposure:** The `rawKey` is returned to the user **exactly once** during creation.

## 3. Validation Flow

When a request arrives at the API:

1.  The incoming key is extracted from the `Authorization` header.
2.  The system computes the SHA-256 hash of the incoming key.
3.  A constant-time lookup is performed in the `api_keys` table using the computed hash.
4.  If a match is found, the request is scoped to the associated `tenantId`.

## 4. Security Recommendations

- **Rotation:** Keys should be rotated every 90 days.
- **Least Privilege:** Keys are currently scoped to the Tenant. Future iterations will support "Scoped Keys" (e.g., `read-only`).
- **Environment Isolation:** Use different keys for `development` and `production` environments.
