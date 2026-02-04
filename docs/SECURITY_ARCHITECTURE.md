# 🛡️ Axiom Security Architecture & Cryptography Standards

---

## 1. Executive Summary

Axiom employs a **Zero-Trust, Edge-Native** security architecture. Unlike traditional systems that rely on perimeter defense (firewalls), Axiom assumes the network is hostile and enforces strict identity verification at the application layer.

We have explicitly rejected **JSON Web Tokens (JWT)** in favor of **PASETO (Platform-Agnostic Security Tokens)** to eliminate entire classes of cryptographic vulnerabilities (e.g., algorithm confusion attacks).

### Core Cryptographic Primitives

| Component            | Standard / Algorithm           | Usage                                                          |
| :------------------- | :----------------------------- | :------------------------------------------------------------- |
| **Access Tokens**    | **PASETO v4.public**           | Stateless API authorization. Signed using **Ed25519**.         |
| **Refresh Tokens**   | **High-Entropy Opaque String** | Stateful session management. Stored as **SHA-256** hash in DB. |
| **Data Encryption**  | **XChaCha20-Poly1305**         | Encryption of sensitive fields at rest (PII).                  |
| **Password Hashing** | **Argon2id**                   | User credential storage (Memory: 64MB, Iterations: 3).         |
| **Key Exchange**     | **ECDH (X25519)**              | Secure channel establishment where TLS is terminated.          |

---

## 2. Token Architecture (PASETO v4)

We use **PASETO v4** (Public) for Access Tokens. This format guarantees strong asymmetric signatures without the malleability of JWTs.

### 2.1 Why PASETO instead of JWT?

1.  **No Algorithm Negotiation:** JWT headers allow the attacker to specify the algorithm (`"alg": "none"` or switching HMAC for RSA). PASETO v4 hardcodes the algorithm (**Ed25519**), making "Algorithm Confusion" attacks impossible.
2.  **Canonical Format:** PASETO enforces a strict, distinct format that cannot be mistaken for other token types.
3.  **Modern Primitives:** v4 uses Ed25519 (EdDSA), which is faster and more secure against side-channel attacks than RSA.

### 2.2 Access Token Structure

The token is a URL-safe string composed of four parts separated by periods (`.`):

`v4.public.<payload>.<footer_optional>`

#### Payload Claims (JSON)

The payload is verified, not encrypted. It contains the minimal context required for authorization.

```json
{
  "iss": "axiom-auth",          // Issuer
  "sub": "user_01HGP...",       // Subject (User ID)
  "aud": "axiom-apps",          // Audience
  "exp": "2024-01-01T12:15:00Z",// Expiration (ISO 8601)
  "iat": "2024-01-01T12:00:00Z",// Issued At
  "jti": "tkn_8823...",         // Unique Token ID (for revocation checks)

  // Custom Claims (Context)
  "tid": "tenant_992...",       // Tenant ID (Multi-tenancy Scope)
  "org": "org_772...",          // Active Organization Context
  "role": "admin",              // Role within that Organization
  "scp": ["read:users", ...]    // Scopes / Capabilities
}
```

#### Footer (Plaintext)

The footer is authenticated by the signature but stored in plaintext. We use it for Key Identification to speed up verification.

```json
{
  "kid": "key_2024_v1" // Key ID used to sign this token
}
```

---
