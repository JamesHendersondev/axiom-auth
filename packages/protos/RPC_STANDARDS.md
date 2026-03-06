# Axiom gRPC Communication Standards

## 1. Naming Conventions

To ensure consistency across the distributed system, all Protobuf definitions must adhere to the following:

- **Services**: Must use `PascalCase` and end with the suffix `Service` (e.g., `UserService`).
- **Methods**: Must use `PascalCase` (e.g., `GetUser`).
- **Messages**: Must use `PascalCase` (e.g., `GetUserRequest`).
- **Fields**: Must use `snake_case` in `.proto` files. The `ts-proto` pipeline will automatically convert these to `camelCase` for TypeScript usage.
- **Enums**: Enum names must be `PascalCase`, and values must be `SCREAMING_SNAKE_CASE` prefixed with the enum name to avoid collisions.

## 2. Versioning Strategy

Axiom uses a "Package-Based Versioning" strategy.

- Every `.proto` file must reside in a versioned namespace: `axiom.[service].v[N]`.
- Breaking changes (removing fields, renaming methods) require the creation of a new version directory (e.g., `v2`).
- Non-breaking changes (adding optional fields) can be applied to the current version.
