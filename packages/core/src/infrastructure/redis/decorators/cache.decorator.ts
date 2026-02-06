import type { RedisService } from '@/infrastructure/redis/services/redis.service';

export const Cacheable = (ttlSeconds: number, keyPrefix?: string) => {
  const pendingRequests = new Map<string, Promise<unknown>>();

  return (
    // biome-ignore lint/suspicious/noExplicitAny: Decorator target is the class prototype
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ) => {
    const originalMethod = descriptor.value;

    descriptor.value = async function (this: { redis: RedisService }, ...args: unknown[]) {
      const className = target.constructor.name;
      const argsHash = JSON.stringify(args);
      const prefix = keyPrefix || 'cache';
      const key = `${prefix}:${className}:${propertyKey}:${argsHash}`;

      if (!this.redis) {
        return originalMethod.apply(this, args);
      }

      try {
        const cached = await this.redis.get(key);
        if (cached !== null) {
          return JSON.parse(cached);
        }
      } catch {
        // If Redis is unavailable, we silently fail and proceed to the original method execution.
      }

      const inFlight = pendingRequests.get(key);
      if (inFlight) {
        return inFlight;
      }

      const executionPromise = (async () => {
        try {
          const result = await originalMethod.apply(this, args);

          if (result !== undefined) {
            await this.redis.set(key, JSON.stringify(result), ttlSeconds);
          }

          return result;
        } finally {
          pendingRequests.delete(key);
        }
      })();

      pendingRequests.set(key, executionPromise);

      return executionPromise;
    };

    return descriptor;
  };
};
