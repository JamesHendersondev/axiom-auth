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
