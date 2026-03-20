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

  it('should flush after the time interval (5s) even if the buffer is not full', async () => {
    const entry = createEntry('time-trigger-entry');
    processor.push(entry);

    expect(insertMock).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(5001);

    expect(insertMock).toHaveBeenCalledTimes(1);

    const firstCall = insertMock.mock.calls[0];
    if (!firstCall) throw new Error('Insert was not called');

    expect(firstCall[0]).toHaveLength(1);
    expect(firstCall[0][0].id).toBe('time-trigger-entry');
  });

  it('should handle retries by moving failed batches to the retry buffer', async () => {
    const entry = createEntry('fail-entry');

    insertMock.mockRejectedValueOnce(new Error('ClickHouse Down'));

    processor.push(entry);

    await vi.advanceTimersByTimeAsync(5001);

    expect(insertMock).toHaveBeenCalledTimes(1);

    insertMock.mockResolvedValueOnce(undefined);

    await vi.advanceTimersByTimeAsync(5001);

    expect(insertMock).toHaveBeenCalledTimes(2);

    const secondCall = insertMock.mock.calls[1];
    expect(secondCall[0]).toHaveLength(1);
    expect(secondCall[0][0].id).toBe('fail-entry');
  });

  it('should prevent concurrent flushes using the isFlushing lock', async () => {
    const entries = Array.from({ length: 1000 }, (_, i) => createEntry(`id-${i}`));

    let resolveInsert: (val: unknown) => void;
    const slowInsert = new Promise((resolve) => {
      resolveInsert = resolve;
    });
    insertMock.mockReturnValue(slowInsert as Promise<void>);

    for (const entry of entries) {
      processor.push(entry);
    }

    expect(insertMock).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(5001);

    expect(insertMock).toHaveBeenCalledTimes(1);

    resolveInsert!(undefined);
  });
});
