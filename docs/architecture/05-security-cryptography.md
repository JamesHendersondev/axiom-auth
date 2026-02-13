# Architecture: Security & Cryptography

## 1. Overview

Axiom's security architecture is designed for the hostile environment of the public internet. We prioritize standard algorithms, secure defaults, and strict key management.

## 2. Key Management System (KMS)

We implement a custom KMS backed by Postgres and Redis.

- **Algorithm**: **Ed25519** (EdDSA) for signing and verification.
- **Storage**:
  - Keys are generated via `node:crypto` (or Web Crypto API).
  - Private Keys are stored as JWKs in the `keys` table.
  - Active keys are cached in Redis for performance.
- **Rotation**:
  - Keys have a status: `active`, `standby`, or `retired`.
  - `KeyService` supports rotating keys. New tokens are signed with the new `active` key, while the verification logic can still resolve `retired` keys (until they are purged) to prevent downtime during rotation.
- **JWKS Endpoint**: Public keys are exposed at `/.well-known/jwks.json` to allow downstream services to verify tokens offline.

## 3. Password Security

- **Algorithm**: **Argon2id**.
- **Configuration**:
  - Memory: 64 MB (`m=65536`)
  - Iterations: 3 (`t=3`)
  - Parallelism: 1 (`p=1`)
- **Implementation**: We use `hash-wasm` to ensure high-performance execution within the Cloudflare Workers environment, which does not support native Node.js C++ bindings for Argon2.
