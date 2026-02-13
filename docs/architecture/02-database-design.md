# Architecture: Database Design & Access Patterns

## 1. Overview

Axiom uses **PostgreSQL** as the primary data store, managed via **Drizzle ORM**. The database design prioritizes strict multi-tenancy, data integrity via foreign keys, and transactional atomicity using the Unit of Work pattern.

## 2. Schema Definitions

### Core Tables

- **`tenants`**: The root entity. Contains `slug` and `name`. All user data flows from a tenant.
- **`users`**: Represents a human entity.
  - **Constraint**: Scoped to `tenant_id`.
  - **Indices**: Composite index on `(tenant_id, email)` for fast login lookups.
- **`identities`**: Handles authentication credentials.
  - **Fields**: `provider` (e.g., 'email'), `provider_id` (email address), `password_hash`.
  - **Relation**: One-to-Many with Users (A user can theoretically have multiple auth methods).
- **`sessions`**: Stateful session tracking.
  - **Fields**: `token_hash` (Refresh Token), `device_fingerprint`, `expires_at`.
- **`keys`**: Key Management System (KMS) storage.
  - **Fields**: `public_key`, `private_key` (Ed25519), `status` (active/standby/retired).
- **`outbox`**: Transactional Outbox pattern.
  - **Fields**: `event_name`, `payload`, `status` (PENDING/PROCESSED).
