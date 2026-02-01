import { logger } from '@axiom/utils';
import type { RedisOptions } from 'ioredis';
import Redis from 'ioredis';

export class RedisService {
  private redisClient: Redis;

  constructor(redisConnectionString: string, ioredis: Redis) {
    this.redisClient = ioredis;

    const options: RedisOptions = {
      lazyConnect: true,
      maxRetriesPerRequest: 3,
      retryStrategy: (times: number) => {
        const delay = Math.min(times * 50, 2000);
        logger.info(`Redis retry attempt ${times}, waiting ${delay}ms`);
        return delay;
      },
      reconnectOnError: (err: Error) => {
        const targetErrors = ['READONLY', 'ECONNRESET'];
        return targetErrors.some((targetError) => err.message.includes(targetError));
      },
    };

    this.redisClient = new Redis(redisConnectionString, options);
    this.setupEventListeners();
    this.connect();
  }

  private setupEventListeners(): void {
    this.redisClient.on('connect', () => {
      logger.debug('[Redis] Connected successfully');
    });

    this.redisClient.on('ready', () => {
      logger.debug('[Redis] Client is ready to accept commands');
    });

    this.redisClient.on('error', (err: Error) => {
      logger.error({ err }, '[Redis] Connection error');
    });

    this.redisClient.on('reconnecting', (timeToReconnect: number) => {
      logger.info(`[Redis] Reconnecting in ${timeToReconnect}ms`);
    });

    this.redisClient.on('close', () => {
      logger.info('[Redis] Connection closed');
    });

    this.redisClient.on('end', () => {
      logger.info('[Redis] Connection ended');
    });
  }

  private async connect(): Promise<void> {
    try {
      await this.redisClient.connect();
    } catch (err) {
      logger.error({ err }, '[Redis] Failed to connect on initialization');
    }
  }

  async get(key: string): Promise<string | null> {
    try {
      return await this.redisClient.get(key);
    } catch (err) {
      logger.error({ err, key }, `[Redis] Error getting key "${key}"`);
      throw err;
    }
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    try {
      if (ttl !== undefined && ttl > 0) {
        await this.redisClient.setex(key, ttl, value);
      } else {
        await this.redisClient.set(key, value);
      }
    } catch (err) {
      logger.error({ err, key }, `[Redis] Error setting key "${key}"`);
      throw err;
    }
  }

  async del(key: string): Promise<number> {
    try {
      return await this.redisClient.del(key);
    } catch (err) {
      logger.error({ err, key }, `[Redis] Error deleting key "${key}"`);
      throw err;
    }
  }

  isReady(): boolean {
    return this.redisClient.status === 'ready';
  }

  async quit(): Promise<void> {
    try {
      await this.redisClient.quit();
      logger.info('[Redis] Connection closed gracefully');
    } catch (err) {
      logger.error({ err }, '[Redis] Error during quit');
      throw err;
    }
  }

  disconnect(): void {
    this.redisClient.disconnect();
  }

  get client(): Redis {
    return this.redisClient;
  }
}
