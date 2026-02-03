import { logger } from '@axiom/utils';
import { Redis as UpstashRedis } from '@upstash/redis';
import type { RedisOptions } from 'ioredis';
import IoRedis from 'ioredis';

type EdgeToken<T> = T extends UpstashRedis ? string : string | undefined;

export class RedisService<T extends IoRedis | UpstashRedis> {
  public readonly redisClient: T;

  constructor(redis: T, redisConnectionString: string, edgeToken: EdgeToken<T>) {
    if (redis instanceof IoRedis) {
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

      this.redisClient = new IoRedis(redisConnectionString, options) as T;
    } else {
      this.redisClient = new UpstashRedis({
        url: redisConnectionString,
        token: edgeToken as string,
      }) as T;
    }
  }

  private setupEventListeners(): void {
    if (!(this.redisClient instanceof IoRedis)) return;
    this.redisClient.on('connect', () => {
      logger.debug('[Redis] Connected successfully');
    });

    this.redisClient.on('ready', () => {
      logger.debug('[Redis] redisClient is ready to accept commands');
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
    if (!(this.redisClient instanceof IoRedis)) return;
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
      logger.error(
        { err, key },
        `[${this.redisClient instanceof UpstashRedis ? 'Upstash Redis' : 'Redis'}] Error getting key "${key}"`,
      );
      throw err;
    }
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    try {
      if (ttl !== undefined && ttl > 0) {
        if (this.redisClient instanceof UpstashRedis) {
          await await this.redisClient.set(key, value, { ex: ttl });
        } else {
          await this.redisClient.setex(key, ttl, value);
        }
      } else {
        await this.redisClient.set(key, value);
      }
    } catch (err) {
      logger.error(
        { err, key },
        `[${this.redisClient instanceof UpstashRedis ? 'Upstash Redis' : 'Redis'}] Error setting key "${key}"`,
      );
      throw err;
    }
  }

  async del(key: string): Promise<number> {
    try {
      return await this.redisClient.del(key);
    } catch (err) {
      logger.error(
        { err, key },
        `[${this.redisClient instanceof UpstashRedis ? 'Upstash Redis' : 'Redis'}] Error deleting key "${key}"`,
      );
      throw err;
    }
  }

  isReady(): boolean {
    if (this.redisClient instanceof UpstashRedis) return !!this.redisClient;
    return this.redisClient.status === 'ready';
  }

  async quit(this: T extends IoRedis ? RedisService<T> : never): Promise<void> {
    if (!(this.redisClient instanceof IoRedis)) return;
    try {
      await this.redisClient.quit();
      logger.info('[Redis] Connection closed gracefully');
    } catch (err) {
      logger.error({ err }, '[Redis] Error during quit');
      throw err;
    }
  }

  disconnect(this: T extends IoRedis ? RedisService<T> : never): void {
    this.redisClient.disconnect();
  }

  get client(): typeof this.redisClient {
    return this.redisClient;
  }
}
