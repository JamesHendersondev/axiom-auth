/** biome-ignore-all lint/security/noSecrets: These are not Secrets */
import type { RedisService } from '@/infrastructure/redis/redis.service';

export class StreamProducer {
  constructor(private readonly redisService: RedisService) {}

  async publish<T extends object>(
    streamKey: string,
    eventName: string,
    payload: T,
  ): Promise<string> {
    if (!streamKey || streamKey.trim().length === 0) {
      throw new Error('StreamProducer.publish: streamKey cannot be empty');
    }

    if (!eventName || eventName.trim().length === 0) {
      throw new Error('StreamProducer.publish: eventName cannot be empty');
    }

    let serializedData: string;
    try {
      serializedData = JSON.stringify(payload);
    } catch (error) {
      throw new Error(
        `StreamProducer.publish: Failed to serialize payload: ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    try {
      const messageId = await this.redisService.client.xadd(
        streamKey,
        '*',
        'name',
        eventName,
        'data',
        serializedData,
      );

      if (!messageId) {
        throw new Error('Redis xadd returned null');
      }

      return messageId;
    } catch (error) {
      throw new Error(
        `StreamProducer.publish: Failed to publish to stream '${streamKey}': ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}
