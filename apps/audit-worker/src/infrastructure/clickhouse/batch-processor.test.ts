import 'reflect-metadata';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BatchProcessor } from '@/infrastructure/clickhouse/batch-processor';
import type {
  AuditLogEntry,
  ClickHouseService,
} from '@/infrastructure/clickhouse/clickhouse.service';

describe('ModuleName', () => {
  let mockClickHouse: ClickHouseService;
  let processor: BatchProcessor;
  let insertMock: ReturnType<typeof vi.fn>;

  const createEntry = (id: string): AuditLogEntry => ({
    id,
    tenantId: '00000000-0000-0000-0000-000000000001',
    actorId: '00000000-0000-0000-0000-000000000002',
    event: 'TEST_EVENT',
    ipAddress: '127.0.0.1',
    metadata: JSON.stringify({ key: 'value' }),
    timestamp: new Date().toISOString(),
  });

  beforeEach(async () => {
    vi.useFakeTimers();

    insertMock = vi.fn().mockResolvedValue(undefined);

    mockClickHouse = {
      insert: insertMock,
      ping: vi.fn().mockResolvedValue(true),
    } as unknown as ClickHouseService;

    processor = new BatchProcessor(mockClickHouse);
  });

  it('should flush immediately when the buffer reaches MAX_BATCH_SIZE (1000)', async () => {
    const entries = Array.from({ length: 1000 }, (_, i) => createEntry(`id-${i}`));

    for (let i = 0; i < 999; i++) {
      processor.push(entries[i]);
    }
    expect(insertMock).not.toHaveBeenCalled();

    processor.push(entries[999]);

    expect(insertMock).toHaveBeenCalledTimes(1);

    const firstCall = insertMock.mock.calls[0];
    if (!firstCall) throw new Error('Insert was not called');

    expect(firstCall[0]).toHaveLength(1000);
    expect(firstCall[0][0].id).toBe('id-0');
  });
});
