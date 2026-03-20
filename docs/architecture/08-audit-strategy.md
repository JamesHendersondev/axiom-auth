# Architecture: Audit & Analytics Strategy

## 1. The Fundamental Conflict: OLTP vs. OLAP

In Project Axiom, we distinguish between two types of data workloads:

1.  **OLTP (Online Transactional Processing)**: Managed by PostgreSQL. This is for "Current State" data where we need ACID compliance, high-frequency small updates, and strict relational integrity (e.g., changing a user's password).
2.  **OLAP (Online Analytical Processing)**: Managed by ClickHouse. This is for "Historical State" data where we need to scan billions of rows to find patterns, calculate aggregates, or reconstruct a timeline (e.g., "Find all failed logins in the EU region").

**Strategy**: We never allow OLAP workloads to run on our OLTP database. Running heavy analytical queries on Postgres would lock tables and degrade the performance of our primary authentication flow.

## 2. Storage Strategy: Columnar vs. Row-Based

### The Row-Based Problem (Postgres)

In Postgres, data is stored in rows. If a table has 50 columns and you only want to see the `timestamp` and `event_name`, Postgres still reads the entire row from disk. For 100 million rows, this results in massive, unnecessary I/O.

### The Columnar Solution (ClickHouse)

ClickHouse stores data in columns. If you query only two columns, ClickHouse only reads those two files from the disk.

- **Compression**: Because data in a column is of the same type (e.g., all UUIDs or all Timestamps), ClickHouse can compress it by 10x-100x more effectively than Postgres.
- **Performance**: This allows us to perform "Full Table Scans" across hundreds of millions of records in milliseconds.

## 3. Ingestion Strategy: The Compacting Buffer

ClickHouse is optimized for large, sequential writes. Writing one row at a time (as we do in Postgres) is an anti-pattern that leads to "Too Many Parts" errors and system instability.

**The Axiom Ingestion Pipeline**:

1.  **Emission**: The Edge/Control Plane emits a small event to **Redis Streams**. This is a non-blocking, O(1) operation.
2.  **Collection**: The **Audit Worker** pulls these events and stores them in a local memory buffer.
3.  **Compaction**: Once the buffer hits 1,000 records or 5 seconds have passed, the worker "compacts" these into a single block.
4.  **Commit**: The block is sent to ClickHouse in one atomic `INSERT`.

## 4. Physical Data Layout (MergeTree)

We utilize the `MergeTree` engine with a specific physical layout to optimize for B2B SaaS requirements:

- **Partitioning (`PARTITION BY toYYYYMM(timestamp)`)**: We physically separate data by month. This allows us to implement a "Rolling Window" retention policy. To delete data older than 1 year, we simply drop the partition folder, which is an instant operation that doesn't use CPU-heavy `DELETE` queries.
- **Ordering (`ORDER BY (tenant_id, timestamp)`)**: Data is sorted on disk first by `tenant_id`. This ensures that in a multi-tenant environment, Sarah's data (Acme Corp) is physically located next to other Acme Corp data, minimizing disk head movement during her queries.

## 5. Scalability & Resilience

- **Horizontal Scaling**: If the volume of events increases, we can increase the number of Redis Streams shards and add more Audit Workers.
- **Backpressure**: If ClickHouse is temporarily down, events simply accumulate in the Redis Stream (which is persistent). Once ClickHouse returns, the workers resume consumption without data loss.
- **Decoupling**: The user's authentication request never waits for ClickHouse. If the Audit Service is slow, the user's login is still instant.
