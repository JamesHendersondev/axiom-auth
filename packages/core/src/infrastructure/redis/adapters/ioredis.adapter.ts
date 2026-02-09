/** biome-ignore-all lint/suspicious/noExplicitAny: It's ok to use in here Any Keyword */
import type Redis from 'ioredis';
import type { AxiomRedisAdapter } from '../services/redis.service';

export class IoRedisAdapter implements AxiomRedisAdapter {
  constructor(private readonly client: Redis) {}

  async get(key: string) {
    return this.client.get(key);
  }

  async set(key: string, value: string, ttl?: number) {
    if (ttl) await this.client.set(key, value, 'EX', ttl);
    else await this.client.set(key, value);
  }

  async del(key: string) {
    return this.client.del(key);
  }

  async eval(script: string, keys: string[], args: (string | number)[]) {
    return this.client.eval(script, keys.length, ...keys, ...args);
  }

  async setnx(key: string, value: string, ttl: number): Promise<boolean> {
    const result = await this.client.set(key, value, 'EX', ttl, 'NX');
    return result === 'OK';
  }

  async xadd(key: string, id: string, fields: Record<string, string>) {
    const args = Object.entries(fields).flat();
    return this.client.xadd(key, id, ...args) as Promise<string>;
  }

  async xreadgroup(group: string, consumer: string, key: string, id: string) {
    return this.client.xreadgroup(
      'GROUP',
      group,
      consumer,
      'COUNT',
      1,
      'BLOCK',
      2000,
      'STREAMS',
      key,
      id,
    ) as any;
  }

  async xack(key: string, group: string, id: string) {
    await this.client.xack(key, group, id);
  }

  async xgroupCreate(key: string, group: string) {
    try {
      await this.client.xgroup('CREATE', key, group, '0', 'MKSTREAM');
    } catch (e: any) {
      if (!e.message.includes('BUSYGROUP')) throw e;
    }
  }

  async xlen(key: string) {
    return this.client.xlen(key);
  }

  async quit() {
    await this.client.quit();
  }
}
