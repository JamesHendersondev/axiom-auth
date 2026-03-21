import 'reflect-metadata';
import { STREAM_CONFIG } from '@axiom/config';
import {
  ConsoleEmailProvider,
  IoRedisAdapter,
  RedisService,
  ResendEmailProvider,
  StreamConsumer,
} from '@axiom/core';
import { emailWorkerEnvSchema, logger } from '@axiom/utils';
import { createEnv } from '@axiom/utils/env-factory';
import * as dotenv from 'dotenv';
import Redis from 'ioredis';
import { container } from 'tsyringe';
import { EmailStreamHandler } from './handlers/email-stream.handler';

dotenv.config();

async function bootstrap() {
  try {
    const env = createEnv(emailWorkerEnvSchema);

    if (env.EMAIL_PROVIDER === 'resend') {
      if (!env.RESEND_API_KEY) {
        throw new Error('RESEND_API_KEY is required for resend provider');
      }
      container.registerInstance(
        'IEmailProvider',
        new ResendEmailProvider(env.RESEND_API_KEY, env.DEFAULT_FROM_EMAIL),
      );
    } else {
      container.registerInstance('IEmailProvider', new ConsoleEmailProvider());
    }

    const redisClient = new Redis(env.REDIS_URL);
    const redisAdapter = new IoRedisAdapter(redisClient);
    const redisService = new RedisService(redisAdapter);

    container.registerInstance(RedisService, redisService);

    const handler = container.resolve(EmailStreamHandler);

    const consumer = new StreamConsumer(
      redisService,
      STREAM_CONFIG.AUTH_EVENTS.KEY,
      'email-service-group',
      `worker-${crypto.randomUUID().slice(0, 8)}`,
      handler,
    );

    await consumer.init();

    logger.info({ provider: env.EMAIL_PROVIDER }, '🚀 Axiom Email Worker initialized');

    while (true) {
      try {
        await consumer.process();
      } catch (err) {
        logger.error({ err }, 'Stream processing cycle failed');
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
  } catch (error) {
    logger.fatal({ err: error }, 'Email Worker bootstrap failed');
    process.exit(1);
  }
}

bootstrap();
