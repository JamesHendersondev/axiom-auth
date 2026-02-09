import { env } from '@axiom/utils';
import Redis from 'ioredis';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { redisConstants } from '@/constants';
import { IoRedisAdapter } from '../adapters/ioredis.adapter';
import { StreamConsumer } from '../messaging/stream.consumer';
import { RedisService } from '../services/redis.service';

describe('ModuleName', () => {
  let redisService: RedisService;
  beforeAll(async () => {
    redisService = new RedisService(new IoRedisAdapter(new Redis(env.REDIS_URL)));
  });

  afterAll(async () => {
    redisService.quit();
  });

  it('should acknowledge and skip malformed JSON messages to prevent stream blockage', async () => {
    const streamKey = redisConstants.stream.authEvents;
    const groupName = 'test-resilience-group';

    await redisService.client.xadd(streamKey, '*', {
      name: 'MALFORMED_EVENT',
      data: 'this-is-not-json',
    });

    const handler = {
      handle: vi.fn(),
    };

    const consumer = new StreamConsumer(redisService, streamKey, groupName, 'test', handler);

    await consumer.init();
    await consumer.process();

    expect(handler.handle).not.toHaveBeenCalled();

    const pendingData = await redisService.client.eval(
      "return redis.call('XPENDING', KEYS[1], ARGV[1])",
      [streamKey],
      [groupName],
    );
    expect(pendingData[0]).toBe(0);
  });
});
