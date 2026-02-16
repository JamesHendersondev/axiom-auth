# Project Axiom

- **Status:** Active Development
- **Runtime Target:** Cloudflare Workers (Edge) & Node.js (Control Plane)
- **Architecture:** Distributed Monorepo

## 📖 Project Overview

Axiom is a high-performance, edge-native Identity-as-a-Service (IDaaS) platform. It is engineered for zero-latency authentication, strict multi-tenant isolation, and radical data portability.

The system utilizes a **Data Plane / Control Plane** separation. The Data Plane (Authentication) runs on the Edge for global performance, while the Control Plane (Management) handles administrative logic and heavy compute.

## 🚀 Core Capabilities

- **Edge-Native Authentication**: Full authentication lifecycle (Registration, Login, Token Issuance) running on Cloudflare Workers.
- **Strict Multi-Tenancy**: Data isolation enforced via the `TenantScope` pattern and specialized Repository layers.
- **Split-Token Architecture**:
  - **Stateless Access Tokens**: PASETO v4 (Public) signed with Ed25519.
  - **Stateful Refresh Tokens**: Opaque, high-entropy tokens stored in `__Host-` prefixed HttpOnly cookies.
- **Session Security**:
  - **Automatic Token Rotation**: Detects and prevents refresh token replay attacks.
  - **Device Fingerprinting**: Binds sessions to hardware/network signatures to detect hijacking.
- **Cryptographic Standards**:
  - Passwords hashed via **Argon2id** (WASM-optimized).
  - Key Management System (KMS) with support for active, standby, and retired keys.
- **Transactional Integrity**: Implements the **Unit of Work** pattern to ensure atomic database operations and side-effect consistency (Outbox pattern).

---

## 🛠️ Repository Structure

```text
.
├── apps/
│   └── auth-edge/       # Hono API running on Cloudflare Workers.
├── packages/
│   ├── config/          # System-wide constants, Enums (UserRole), and Config.
│   ├── core/            # Business logic, Services (MfaService, AuthService), and Crypto.
│   ├── database/        # Drizzle Schema, UoW, and Tenant Isolation.
│   │   └── src/
│   │       └── repositories/ # Specialized Data Access (UserRepository, MfaRepository, etc.)
│   └── utils/           # Shared Logger, ApiError, and Environment validation.
├── docs/                # Architectural and Technical documentation.
└── tests/               # Global test configuration and infrastructure setup.
```
