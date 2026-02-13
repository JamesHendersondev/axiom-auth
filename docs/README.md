# Project Axiom

- **Status:** Active Development
- **Runtime Target:** Cloudflare Workers (Edge) & Node.js (Control Plane)
- **Architecture:** Distributed Monorepo

## 📖 Project Overview

Axiom is a high-performance, edge-native Identity-as-a-Service (IDaaS) platform. It is engineered for zero-latency authentication, strict multi-tenant isolation, and radical data portability.

The system utilizes a **Data Plane / Control Plane** separation. The Data Plane (Authentication) runs on the Edge for global performance, while the Control Plane (Management) handles administrative logic and heavy compute.

## 🚀 Core Capabilities

- **Edge-Native Authentication**: Full authentication lifecycle (Registration, Login, Token Issuance) running on Cloudflare Workers.
- **Strict Multi-Tenancy**: Data isolation enforced via the `TenantScope` pattern and Row-Level Security logic in the repository layer.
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

## 📚 Documentation Map

The documentation is categorized by intent to help developers and architects navigate the system.

### 🏛️ Architecture (Design & Strategy)

_High-level design docs for understanding system topology and security._

- **[Monorepo Structure](./architecture/01-monorepo-structure.md)**: Workspace boundaries, dependency rules, and governance.
- **[Database Design](./architecture/02-database-design.md)**: Schema definitions, Unit of Work, and multi-tenancy.
- **[Authentication Flow](./architecture/03-authentication-flow.md)**: Sequence of registration, login, and token verification.
- **[Session Management](./architecture/04-session-management.md)**: Rotation logic, revocation, and cookie security.
- **[Security & Cryptography](./architecture/05-security-cryptography.md)**: KMS implementation and hashing standards.

### 📘 Guides (Implementation)

_Practical details for backend developers building features._

- **[Database Schema Guide](./guides/01-database-schema.md)**: Naming conventions, relations, and enums.
- **[Error Handling](./guides/02-error-handling.md)**: Standardized `ApiError` usage and response envelopes.
- **[Configuration & Infrastructure](./guides/03-configuration-redis.md)**: Environment variables and Redis key factories.

### 🧪 Testing

_Standards for quality assurance and CI/CD._

- **[Testing Strategy](./testing/01-testing-strategy.md)**: Integration patterns, `TestContext`, and isolation.

---

## 🛠️ Repository Structure

```text
.
├── apps/
│   └── auth-edge/       # Hono API running on Cloudflare Workers.
├── packages/
│   ├── config/          # System-wide constants and Enums.
│   ├── core/            # Business logic, Services, and Cryptography.
│   ├── database/        # Drizzle Schema, Repositories, and UoW.
│   └── utils/           # Shared Logger, Errors, and Environment validation.
├── docs/                # Architectural and Technical documentation.
└── tests/               # Global test configuration and infrastructure setup.
```

## 🚦 Governance & Quality

Axiom enforces strict architectural boundaries to ensure performance and security:

1.  **Edge Isolation**: The `auth-edge` application is forbidden from importing Node.js built-ins (`fs`, `crypto`, `net`).
2.  **Logic Flow**: Shared packages cannot depend on application-layer code.
3.  **Dead Code**: `Knip` is used to detect and remove unused exports and dependencies.
4.  **Performance**: `Biome` (Rust-based) handles all linting and formatting in milliseconds.

## ⚡ Development

```bash
# Install dependencies
pnpm install

# Start local Postgres/Redis
docker-compose up -d

# Run migrations
pnpm db:migrate

# Start Edge development server
pnpm dev

# Run full test suite
pnpm test
```
