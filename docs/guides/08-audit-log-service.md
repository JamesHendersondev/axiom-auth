# Audit Log Service (ClickHouse)

## 1. Overview

The Audit Log Service is Project Axiom's high-velocity historical data engine. Unlike our primary PostgreSQL database, which manages current application state, this service is designed to ingest, store, and query millions of immutable event records with sub-second latency.

By utilizing **ClickHouse**, a columnar OLAP (Online Analytical Processing) database, we ensure that analytical queries (e.g., "Count all logins for Tenant A in the last 90 days") do not impact the performance of our transactional systems.

## 2. Key Components

- **Audit Worker (`apps/audit-worker`)**: A standalone Node.js service that consumes events from Redis Streams.
- **Batch Processor**: A memory-resident buffer that aggregates individual events into large batches (1,000 rows or 5 seconds) to optimize ClickHouse write performance.
- **ClickHouse Service**: The infrastructure layer managing binary connections and the `MergeTree` storage engine.

## 3. Architecture & Data Flow

1. **Input**: Services (Edge or Control Plane) emit events to the `stream:auth:events` Redis Stream.
2. **Process**: The Audit Worker's `StreamConsumer` pulls events and normalizes them into a flat `AuditLogEntry` structure.
3. **Storage**: The `BatchProcessor` holds entries in memory. When a threshold is met, it performs a bulk `INSERT` into the `audit_logs` table using the `JSONEachRow` format.
4. **Output**: The Control Plane queries ClickHouse directly for dashboard visualizations and compliance exports.

## 4. Implementation Details

- **Storage Engine**: `MergeTree()`. This engine supports real-time data insertion and background data part merging.
- **Partitioning**: `PARTITION BY toYYYYMM(timestamp)`. Data is physically grouped by month, allowing for instant deletion of old data (TTL).
- **Indexing**: `ORDER BY (tenant_id, timestamp, event)`. This primary key is optimized for the most common access pattern: filtering by tenant and time range.
- **Batching Strategy**:
  - `MAX_BATCH_SIZE`: 1,000 records.
  - `FLUSH_INTERVAL`: 5,000ms.
  - This prevents "Too many parts" errors in ClickHouse by reducing the frequency of disk commits.

## 5. Security Considerations

- **Immutability**: Audit logs are append-only. The worker does not implement `UPDATE` or `DELETE` logic for individual rows.
- **Data Isolation**: While ClickHouse stores data globally, every query **MUST** include a `tenant_id` filter to maintain multi-tenant boundaries.
- **PII Handling**: Sensitive data in the `metadata` JSON string should be encrypted or redacted at the source before being emitted to the Redis Stream.
