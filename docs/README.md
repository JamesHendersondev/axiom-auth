# Project Axiom

- **Status:** Active Development
- **Runtime Target:** Cloudflare Workers (Edge) & Node.js (Control Plane)
- **Architecture:** Distributed Monorepo

## 1. Overview

Axiom is a high-performance, edge-native Identity-as-a-Service (IDaaS) platform. It is engineered for zero-latency authentication, strict multi-tenant isolation, and radical data portability.

The system utilizes a **Data Plane / Control Plane** separation. The Data Plane (Authentication) runs on the Edge for global performance, while the Control Plane (Management) handles administrative logic and heavy compute.

## 2. Core Capabilities

- **Edge-Native Authentication**: Full authentication lifecycle (Registration, Login, Token Issuance) running on Cloudflare Workers.
- **Account Recovery**: Stateful nonce-based reset flow with global session invalidation.
- **Agent-First Auth (M2M)**: Dedicated OAuth 2.1 Client Credentials flow for AI agents and microservices with capability-based scoping.
- **Strict Multi-Tenancy**: Data isolation enforced via the `TenantScope` pattern and Row-Level Security logic in the repository layer.
- **Fractal Identity**: Support for multiple Organizations per user with context-specific permissions.
- **Split-Token Architecture**:
  - **Stateless Access Tokens**: PASETO v4 (Public) signed with Ed25519.
  - **Stateful Refresh Tokens**: Opaque, high-entropy tokens stored in `__Host-` prefixed HttpOnly cookies.
- **Multi-Factor Authentication (MFA)**: TOTP-based step-up authentication with backup code support.
- **Session Security**:
  - **Automatic Token Rotation**: Detects and prevents refresh token replay attacks.
  - **Device Fingerprinting**: Binds sessions to hardware/network signatures to detect hijacking.
- **Cryptographic Standards**:
  - Passwords hashed via **Argon2id** (WASM-optimized).
  - Key Management System (KMS) with support for active, standby, and retired keys.
- **Transactional Integrity**: Implements the **Unit of Work** pattern to ensure atomic database operations and side-effect consistency (Outbox pattern).
- **Social Identity Federation**: Supports OAuth 2.1 / OIDC providers (Google, GitHub) with automatic identity linking and database-driven configuration.

## 3. Documentation Map

The documentation is categorized by intent to help developers and architects navigate the system.

### 🏛️ Architecture (Design & Strategy)

_High-level design docs for understanding system topology and security._

- **[Monorepo Structure](./architecture/01-monorepo-structure.md)**: Workspace boundaries, dependency rules, and governance.
- **[Database Design](./architecture/02-database-design.md)**: Schema definitions, Unit of Work, and Repository patterns.
- **[Authentication Flow](./architecture/03-authentication-flow.md)**: Sequence of registration, login (including MFA), and token verification.
- **[Session Management](./architecture/04-session-management.md)**: Rotation logic, revocation, and cookie security.
- **[Security & Cryptography](./architecture/05-security-cryptography.md)**: KMS implementation and hashing standards.
- **[CQRS & Bus Architecture](./architecture/06-cqrs-bus-architecture.md)**: Internal messaging and transactional integrity.
- **[Fractal Identity & Context Switching](./architecture/07-fractal-identity.md)**: Hierarchical B2B authorization and token re-minting.
- **[Audit & Analytics Strategy](./architecture/08-audit-strategy.md)**: Columnar storage and high-velocity ingestion patterns.
- **[Webhook Dispatcher System](./architecture/09-webhook-dispatcher.md)**: Reliable event delivery and retry logic.
- **[Agent-First Auth & M2M](./architecture/10-agent-auth-m2m.md)**: Rationale for machine identity and secret hashing.
- **[Security Hardening](./architecture/11-security-hardening.md)**: Impossible travel detection, brute-force lockouts, and HIBP integration.
- **[OIDC Discovery & Metadata](./architecture/12-oidc-discovery.md)**: Standardized provider auto-configuration and RFC compliance.

### 📘 Guides (Implementation)

_Practical details for backend developers building features._

- **[Database Schema Guide](./guides/01-database-schema.md)**: Naming conventions, relations, and enums.
- **[Error Handling](./guides/02-error-handling.md)**: Standardized `ApiError` usage and response envelopes.
- **[Configuration & Infrastructure](./guides/03-configuration-redis.md)**: Environment variables and Redis key factories.
- **[MFA Integration](./guides/04-mfa-integration.md)**: TOTP setup, activation, and verification flows.
- **[Universal Login UI (SSR Renderer)](./guides/05-theming-customization.md)**: Edge-rendered login pages with multi-tenant branding.
- **[RBAC Reference](./guides/06-rbac-reference.md)**: Default roles and granular permission keys.
- **[Billing & Subscriptions](./guides/07-billing-integration.md)**: Stripe synchronization, plan mapping, and entitlement enforcement.
- **[Audit Log Service](./guides/08-audit-log-service.md)**: ClickHouse integration and batching logic.
- **[Agent Authentication](./guides/11-agent-authentication.md)**: How to obtain and use M2M tokens.
- **[Webhook Integration](./guides/09-webhook-integration.md)**: How to receive and verify Axiom webhooks.
- **[Communication Service](./guides/10-communication-service.md)**: Event-driven email delivery, React templates, and provider adapters.
- **[Node.js SDK](./packages/axiom-node/README.md)**: Official library for integrating Axiom into Node.js backends (Express, Fastify, NestJS).
- **[Data Portability & Exports](./guides/12-DATA_PORTABILITY.md)**: Technical spec for the JSONL export format and password migration.
- **[Passwordless Auth (Magic Links)](./guides/13-PASSWORDLESS_FLOW.md)**: Stateful nonce architecture and replay protection.
- **[Observability & Tracing](./guides/14-observability-tracing.md)**: Distributed tracing waterfalls and OTel configuration.
- **[Email Verification & Gated Access](./guides/16-email-verification.md)**: Stateful nonces, the `ev` claim, and 403 error handling.
- **[Account Recovery & Hygiene](./guides/15-account-recovery.md)**: Stateful reset flows and global session invalidation.
- **[User Self-Service & Session Management](./guides/17-user-self-service.md)**: Source of Truth profile fetching and the security "Kill Switch" for sessions.
- **[Avatar Management & CORS](./guides/18-STORAGE_CORS_SETUP.md)**: Technical spec for direct-to-S3 uploads and CORS configuration.
- **[Administrative CRUD & User Status](./guides/19-management-api-security.md)**: How to manage user states, perform searches, and execute global revocations.

### 📚 Reference

- **[Audit Event Dictionary](./reference/audit-events.md)**: Complete list of system events and metadata schemas.

### 🧪 Testing

_Standards for quality assurance and CI/CD._

- **[Testing Strategy](./testing/01-testing-strategy.md)**: Integration patterns, `TestContext`, and isolation.

## 4. Repository Structure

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

## 5. Governance & Quality

Axiom enforces strict architectural boundaries to ensure performance and security:

1.  **Edge Isolation**: The `auth-edge` application is forbidden from importing Node.js built-ins (`fs`, `crypto`, `net`).
2.  **Logic Flow**: Shared packages cannot depend on application-layer code.
3.  **Dead Code**: `Knip` is used to detect and remove unused exports and dependencies.
4.  **Performance**: `Biome` (Rust-based) handles all linting and formatting in milliseconds.

## 6. Development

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
