import { logger } from '@axiom/utils';
import type { RedisService } from '../services/redis.service';

export interface StreamHandler {
  handle(eventName: string, payload: unknown, messageId: string): Promise<void>;
}

export class StreamConsumer {
  private readonly redis: RedisService;
  private readonly streamKey: string;
  private readonly groupName: string;
  private readonly consumerName: string;
  private readonly handler: StreamHandler;

  constructor(
    redis: RedisService,
    streamKey: string,
    groupName: string,
    consumerName: string,
    handler: StreamHandler,
  ) {
    this.redis = redis;
    this.streamKey = streamKey;
    this.groupName = groupName;
    this.consumerName = consumerName;
    this.handler = handler;
  }

  async init(): Promise<void> {
    try {
      await this.redis.client.xgroupCreate(this.streamKey, this.groupName);
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (!error.message.includes('BUSYGROUP')) throw error;
      }
    }
  }

  async process(): Promise<void> {
    const res = (await this.redis.client.xreadgroup(
      this.groupName,
      this.consumerName,
      this.streamKey,
      '>',
    )) as [string, [string, string[]][]][] | null;

    if (!res || res.length === 0) return;
    const streamMessages = res[0][1];

    for (const [messageId, rawFields] of streamMessages) {
      const messageData = this.parseMessage(rawFields);

      if (!messageData.data || !messageData.name) {
        logger.warn(`Malformed message in stream ${this.streamKey}: ${messageId}`);
        await this.ack(messageId);
        continue;
      }

      try {
        await this.handler.handle(messageData.name, JSON.parse(messageData.data), messageId);
        await this.ack(messageId);
      } catch (err) {
        logger.error({ err }, `Failed to process message ${messageId}`);
        await this.ack(messageId);
      }
    }
  }

  private async ack(messageId: string): Promise<void> {
    await this.redis.client.xack(this.streamKey, this.groupName, messageId);
  }

  private parseMessage(data: string[]): { [key: string]: string } {
    const obj: { [key: string]: string } = {};

    for (let i = 0; i <= data.length; i += 2) {
      const key = data[i];
      const value = data[i + 1];

      if (key !== undefined && value !== undefined) {
        obj[key] = value;
      }
    }
    return obj;
  }
}
