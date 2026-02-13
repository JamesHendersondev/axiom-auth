# Guide: Error Handling & API Responses

## 1. Overview

Axiom uses a centralized error handling strategy to ensure consistent API responses. We do not throw generic `Error` objects; we throw typed `ApiError` instances that map to specific standardized messages defined in `@axiom/utils`.

## 2. The `ApiError` Class

Located in `packages/utils/src/errors.ts`.

When business logic fails, throw an `ApiError` with a **Message Key**:

```typescript
import { ApiError } from "@axiom/utils";

// Throwing a known error
throw new ApiError("AUTH.INVALID_CREDENTIALS");

// Throwing with an underlying cause (for internal logging)
throw new ApiError("SYSTEM.INTERNAL_ERROR", originalError);
```

## 3. Message Registry (`MESSAGES`)

Located in `packages/utils/src/lib/messages.ts`.

This file acts as the "Source of Truth" for all API outcomes. It groups messages by category (`AUTH`, `SYSTEM`, `JWKS`).

**Structure:**

```typescript
export const MESSAGES = {
  AUTH: {
    INVALID_SESSION: {
      status: 401,
      message: "Session is invalid or expired",
      code: "INVALID_SESSION",
    },
    // ...
  },
} as const;
```

## 4. Standard Response Envelope

All API responses (Success and Failure) follow the `ApiResponse<T>` interface defined in `packages/utils/src/types.ts`.

### Success Response (HTTP 2xx)

```json
{
  "success": true,
  "data": { "user": { "id": "..." } },
  "message": "Login successful",
  "code": "LOGIN_SUCCESS",
  "meta": { "page": 1 } // Optional
}
```

### Error Response (HTTP 4xx/5xx)

The global error handler in `apps/auth-edge` automatically catches errors and formats them:

```json
{
  "success": false,
  "error": "ApiError",
  "message": "Session is invalid or expired",
  "code": "INVALID_SESSION",
  "traceId": "req_123abc"
}
```

## 5. Frontend Consumption

Frontend clients should parse errors using the **`code`** field, not just the HTTP status or the human-readable message.

- **DO NOT** match against `message` string (it may change).
- **DO** match against `code` (e.g., `if (res.code === 'AUTH.SESSION_HIJACKED') logout()`).
