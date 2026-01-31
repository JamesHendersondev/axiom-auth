#### **1. The Nervous System (Redis Streams)**

We use Redis Streams as our durable, asynchronous message bus. This decouples the primary request-response cycle from side effects.

**Core Principles:**

- **Durability:** Events persist in Redis until acknowledged.
- **At-Least-Once Delivery:** Uses the Pending Entries List (PEL) for reliability.
- **Consumer Groups:** Enables horizontal scaling of workers.

**Stream Catalog (from `constants.ts`):**

- **Stream Key:** `stream:auth:events`
- **Consumer Groups:** `group:audit`, `group:email`, `group:webhooks`

**The Contract:**
Every message in the stream contains two fields:

1.  `name`: The event identifier (e.g., `USER_CREATED`).
2.  `data`: A JSON-stringified object containing the payload.

#### **2. Caching Strategy**

We use the `@Cacheable` decorator for declarative caching.

**Key Generation:**
The key is constructed as: `${prefix}:${ClassName}:${MethodName}:${JSON.stringify(args)}`.

- **Note:** If no prefix is provided, it defaults to `cache`.

**The Singleflight Pattern:**
The decorator maintains a `pendingRequests` Map. If multiple calls for the same key occur while the first call is still "in-flight," all subsequent calls will wait for and return the result of the **same Promise**. This prevents database "stampedes."

**Requirement:**
Any class using this decorator **must** have a property named `redis` that holds an instance of `RedisService`.

#### **3. Best Practices**

1.  **Serialization:** Ensure payloads passed to `@Cacheable` or `StreamProducer` are JSON-serializable. Avoid passing complex class instances with methods.
2.  **Error Handling:** The `StreamConsumer` automatically logs failures but will `ACK` a message if the payload is malformed (to prevent "poison pill" messages from blocking the stream).
3.  **TTL:** Always specify a TTL in seconds. For `TenantConfig`, we recommend `3600` (1 hour).
