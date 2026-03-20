import 'reflect-metadata';
import { STREAM_CONFIG } from '@axiom/config';
import { IoRedisAdapter, RedisService, StreamConsumer } from '@axiom/core';
import { auditWorkerEnvSchema, logger } from '@axiom/utils';
import { createEnv } from '@axiom/utils/env-factory';
import * as dotenv from 'dotenv';
import Redis from 'ioredis';
import { container } from 'tsyringe';
import { ClickHouseService } from '@/infrastructure/clickhouse/clickhouse.service';
import { AuditStreamHandler } from '@/infrastructure/redis/audit-stream.handler';

dotenv.config();

const bootstrap = async () => {
  logger.info('🏗️ Axiom Audit Worker starting...');

  try {
    const workerEnv = createEnv(auditWorkerEnvSchema);

    const redisClient = new Redis(workerEnv.REDIS_URL);
    const redisAdapter = new IoRedisAdapter(redisClient);

    container.registerInstance(RedisService, new RedisService(redisAdapter));

    const clickhouse = container.resolve(ClickHouseService);
    const handler = container.resolve(AuditStreamHandler);
    const redisService = container.resolve(RedisService);

    const consumer = new StreamConsumer(
      redisService,
      STREAM_CONFIG.AUTH_EVENTS.KEY,
      STREAM_CONFIG.AUTH_EVENTS.GROUPS.AUDIT,
      `worker-${crypto.randomUUID().slice(0, 8)}`,
      handler,
    );

    await clickhouse.ping();
    await consumer.init();

    logger.info('🚀 Audit Worker initialized and listening for events.');

    while (true) {
      try {
        await consumer.process();
      } catch (err) {
        logger.error({ err }, 'Error during stream processing cycle');
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
  } catch (error) {
    logger.error({ err: error }, '❌ Failed to start Audit Worker');
    process.exit(1);
  }
};

bootstrap();
