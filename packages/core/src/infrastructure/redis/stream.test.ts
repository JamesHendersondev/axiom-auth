import path from 'node:path';
import { env } from '@axiom/utils';
import dotenv from 'dotenv';
import Redis from 'ioredis';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { RedisService } from '@/infrastructure/redis/redis.service';
import { StreamConsumer } from '@/infrastructure/redis/stream.consumer';
import { StreamProducer } from '@/infrastructure/redis/stream.producer';

dotenv.config({ path: path.resolve(__dirname, '../.env.test') });

let redisClient: Redis;
let redisService: RedisService;

beforeAll(() => {
  redisClient = new Redis(env.REDIS_URL!);
  redisService = new RedisService(env.REDIS_URL!, redisClient);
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
