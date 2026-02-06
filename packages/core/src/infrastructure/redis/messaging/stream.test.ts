import { env } from '@axiom/utils';
import Redis from 'ioredis';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { IoRedisAdapter } from '@/infrastructure/redis/adapters/ioredis.adapter';
import { StreamConsumer } from '@/infrastructure/redis/messaging/stream.consumer';
import { StreamProducer } from '@/infrastructure/redis/messaging/stream.producer';
import { RedisService } from '@/infrastructure/redis/services/redis.service';

let redisClient: Redis;
let redisService: RedisService;

beforeAll(() => {
  redisClient = new Redis(env.REDIS_URL);
  redisService = new RedisService(new IoRedisAdapter(redisClient));
});

afterAll(async () => {
  await redisService.quit();
});

describe('Redis Stream Testing', async () => {
  it('should process events published before the consumer started', async () => {
    const streamKey = 'test:stream:durability';
    const groupName = 'test:group:durability';

    const streamProducer = new StreamProducer(redisService);

    await streamProducer.publish(streamKey, 'TEST_EVENT', { id: 123 });

    const redisResponse = await redisService.client.xlen(streamKey);

    expect(redisResponse).toBeGreaterThan(0);

    let receivedPayload: any;

    const handler = {
      async handle(_eventName: string, payload: unknown, _messageId: string) {
        receivedPayload = payload;
      },
    };

    const consumer = new StreamConsumer(
      redisService,
      streamKey,
      groupName,
      'test-worker-1',
      handler,
    );

    await consumer.init();
    await consumer.process();

    expect(receivedPayload).toEqual({ id: 123 });
  });
});
