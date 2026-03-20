import 'reflect-metadata';
import { STREAM_CONFIG } from '@axiom/config';
import { IoRedisAdapter, RedisService, StreamConsumer } from '@axiom/core';
import { connect, UnitOfWork } from '@axiom/database';
import { logger } from '@axiom/utils';
import { env } from '@axiom/utils/env';
import Redis from 'ioredis';
import { container } from 'tsyringe';
import { WebhookStreamHandler } from '@/infrastructure/redis/webhook-stream.handler';

async function bootstrap() {
  logger.info('🚀 Axiom Webhook Worker starting...');

  try {
    const db = connect(env.DATABASE_URL);

    const redisClient = new Redis(env.REDIS_URL);
    const redisAdapter = new IoRedisAdapter(redisClient);
    const redisService = new RedisService(redisAdapter);

    container.registerInstance('database', db);
    container.registerInstance(RedisService, redisService);

    container.registerInstance('UnitOfWork', new UnitOfWork('system', db));

    const handler = container.resolve(WebhookStreamHandler);

    const consumer = new StreamConsumer(
      redisService,
      STREAM_CONFIG.AUTH_EVENTS.KEY,
      STREAM_CONFIG.AUTH_EVENTS.GROUPS.WEBHOOKS,
      `worker-${crypto.randomUUID().slice(0, 8)}`,
      handler,
    );

    await consumer.init();
    logger.info('✅ Webhook Consumer Group initialized.');

    logger.info('🎧 Listening for internal events...');

    while (true) {
      try {
        await consumer.process();
      } catch (err) {
        logger.error({ err }, 'Error during stream processing cycle');

        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
  } catch (error) {
    logger.fatal({ err: error }, '❌ Failed to start Webhook Worker');
    process.exit(1);
  }
}

bootstrap();
