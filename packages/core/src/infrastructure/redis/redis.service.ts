/** biome-ignore-all lint/suspicious/noConsole: Using console for temp */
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
        console.log(`Redis retry attempt ${times}, waiting ${delay}ms`);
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
      console.log('[Redis] Connected successfully');
    });

    this.redisClient.on('ready', () => {
      console.log('[Redis] Client is ready to accept commands');
    });

    this.redisClient.on('error', (err: Error) => {
      console.error('[Redis] Connection error:', err.message);
    });

    this.redisClient.on('reconnecting', (timeToReconnect: number) => {
      console.log(`[Redis] Reconnecting in ${timeToReconnect}ms`);
    });

    this.redisClient.on('close', () => {
      console.log('[Redis] Connection closed');
    });

    this.redisClient.on('end', () => {
      console.log('[Redis] Connection ended');
    });
  }

  private async connect(): Promise<void> {
    try {
      await this.redisClient.connect();
    } catch (err) {
      console.error('[Redis] Failed to connect on initialization:', err);
    }
  }

  async get(key: string): Promise<string | null> {
    try {
      return await this.redisClient.get(key);
    } catch (err) {
      console.error(`[Redis] Error getting key "${key}":`, err);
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
      console.error(`[Redis] Error setting key "${key}":`, err);
      throw err;
    }
  }

  async del(key: string): Promise<number> {
    try {
      return await this.redisClient.del(key);
    } catch (err) {
      console.error(`[Redis] Error deleting key "${key}":`, err);
      throw err;
    }
  }

  isReady(): boolean {
    return this.redisClient.status === 'ready';
  }

  async quit(): Promise<void> {
    try {
      await this.redisClient.quit();
      console.log('[Redis] Connection closed gracefully');
    } catch (err) {
      console.error('[Redis] Error during quit:', err);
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
