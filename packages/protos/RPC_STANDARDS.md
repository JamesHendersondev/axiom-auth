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

## 3. Error Handling & Mapping

Internal `ApiError` instances from `@axiom/utils` must be mapped to standard gRPC status codes when crossing the service boundary:

| Axiom Message Category        | gRPC Status Code        | Description                               |
| :---------------------------- | :---------------------- | :---------------------------------------- |
| `AUTH.INVALID_CREDENTIALS`    | `UNAUTHENTICATED` (16)  | Missing or invalid authentication.        |
| `AUTH.SESSION_HIJACKED`       | `PERMISSION_DENIED` (7) | Valid auth, but insufficient permissions. |
| `SYSTEM.INVALID_REQUEST_BODY` | `INVALID_ARGUMENT` (3)  | Client specified an invalid argument.     |
| `AUTH.USER_NOT_FOUND`         | `NOT_FOUND` (5)         | The requested resource was not found.     |
| `SYSTEM.INTERNAL_ERROR`       | `INTERNAL` (13)         | Unexpected server-side failure.           |

## 4. Service-to-Service Security

All internal RPC communication is protected via **Metadata Authentication**:

1. **The Secret**: A shared `INTERNAL_SERVICE_SECRET` must be configured in both the Edge and Control Plane environments.
2. **The Header**: Every request from the Edge must include an `authorization` metadata header.
3. **The Format**: The header value must be a Bearer token: `Bearer <INTERNAL_SERVICE_SECRET>`.
4. **Validation**: The Control Plane gRPC server must implement an interceptor that rejects any request with a missing or mismatched secret.
