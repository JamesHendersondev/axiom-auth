CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID,
    tenantId UUID,
    actorId UUID,
    event String,
    ipAddress String,
    metadata String,
    timestamp DateTime64(3, 'UTC')
)
ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (tenantId, timestamp, event);
