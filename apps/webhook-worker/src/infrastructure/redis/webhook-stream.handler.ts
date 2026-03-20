/** biome-ignore-all lint/security/noSecrets: Not Secret */

import type { StreamHandler } from '@axiom/core';
import { WebhookRepository } from '@axiom/database';
import { logger } from '@axiom/utils';
import { inject, singleton } from 'tsyringe';

@singleton()
export class WebhookStreamHandler implements StreamHandler {
  constructor(@inject(WebhookRepository) private readonly webhookRepository: WebhookRepository) {}

  async handle(
    eventName: string,
    payload: Record<string, unknown>,
    messageId: string,
  ): Promise<void> {
    const tenantId = payload.tenantId;

    if (!tenantId || typeof tenantId !== 'string') {
      logger.warn({ messageId, eventName }, '[WebhookHandler] Missing tenant context');
      return;
    }

    const targets = await this.webhookRepository.findAllByEvent(tenantId, eventName);

    if (targets.length === 0) return;

    for (const webhook of targets) {
      logger.info(
        {
          webhookId: webhook.id,
          url: webhook.url,
          eventName,
          tenantId,
        },
        '[WebhookHandler] Target identified for delivery',
      );
    }
  }
}
