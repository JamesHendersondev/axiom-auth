import type { RedisService } from './redis.service';

export class StreamProducer {
  constructor(private readonly redisService: RedisService) {}

  async publish<T extends object>(
    streamKey: string,
    eventName: string,
    payload: T,
  ): Promise<string> {
    let serializedData: string;
    try {
      serializedData = JSON.stringify(payload);
    } catch (error) {
      throw new Error(
        `StreamProducer.publish: Failed to serialize payload: ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    try {
      // cspell:disable-next-line
      const messageId = await this.redisService.client.xadd(
        streamKey,
        '*',
        'name',
        eventName,
        'data',
        serializedData,
      );

      if (!messageId) {
        // cspell:disable-next-line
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
