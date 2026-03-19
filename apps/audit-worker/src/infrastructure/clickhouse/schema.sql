CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID,
    tenant_id UUID,
    actor_id UUID,
    event String,
    ip_address String,
    metadata String,
    timestamp DateTime64(3, 'UTC')
)
ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (tenant_id, timestamp, event);
