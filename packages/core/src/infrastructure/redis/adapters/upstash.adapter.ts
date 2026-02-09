/** biome-ignore-all lint/suspicious/noExplicitAny: Required for generic Redis adapter */
import type { Redis } from '@upstash/redis';
import type { AxiomRedisAdapter } from '../services/redis.service';

export class UpstashAdapter implements AxiomRedisAdapter {
  constructor(private readonly client: Redis) {}

  async get(key: string) {
    const res = await this.client.get(key);
    return typeof res === 'object' && res !== null ? JSON.stringify(res) : (res as string | null);
  }

  async set(key: string, value: string, ttl?: number) {
    if (ttl) {
      await this.client.set(key, value, { ex: ttl });
    } else {
      await this.client.set(key, value);
    }
  }

  async del(key: string) {
    return this.client.del(key);
  }

  async eval(script: string, keys: string[], args: (string | number)[]) {
    return this.client.eval(script, keys, args);
  }

  async setnx(key: string, value: string, ttl: number): Promise<boolean> {
    const result = await this.client.set(key, value, {
      ex: ttl,
      nx: true,
    });
    return result === 'OK';
  }

  async xadd(key: string, id: string, fields: Record<string, unknown>) {
    return this.client.xadd(key, id, fields);
  }

  async xreadgroup(group: string, consumer: string, key: string, id: string) {
    return this.client.xreadgroup(group, consumer, key, id, {
      count: 1,
    }) as Promise<unknown[]>;
  }

  async xack(key: string, group: string, id: string) {
    await this.client.xack(key, group, id);
  }

  async xgroupCreate(key: string, group: string) {
    try {
      await this.client.xgroup(key, {
        type: 'CREATE',
        group: group,
        id: '0',
        // biome-ignore lint/style/useNamingConvention: default given
        options: { MKSTREAM: true },
      });
    } catch (e: any) {
      if (e?.message?.includes('BUSYGROUP')) return;
      throw e;
    }
  }

  async xlen(key: string) {
    return this.client.xlen(key);
  }

  async quit() {
    /* Upstash is stateless (HTTP) */
  }
}
