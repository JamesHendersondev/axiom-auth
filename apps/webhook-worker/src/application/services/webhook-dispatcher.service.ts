import { WEBHOOK_CONFIG } from '@axiom/config';
import { logger } from '@axiom/utils';
import { inject, singleton } from 'tsyringe';
import { WebhookSignerService } from './webhook-signer.service';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

@singleton()
export class WebhookDispatcher {
  constructor(
    @inject(WebhookSignerService) private readonly webhookSignerService: WebhookSignerService,
  ) {}

  async dispatch(url: string, payload: object, secret: string): Promise<void> {
    const { signature, timestamp } = await this.webhookSignerService.sign(payload, secret);
    const body = JSON.stringify(payload);

    for (let i = 0; i < WEBHOOK_CONFIG.MAX_ATTEMPTS; i++) {
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Axiom-Signature': `t=${timestamp},v1=${signature}`,
          },
          body,
        });

        if (response.ok) {
          logger.info({ url, attempt: i + 1 }, 'Webhook delivered successfully');
          return;
        }

        logger.warn(
          { url, status: response.status, attempt: i + 1 },
          'Webhook delivery failed with non-2xx status',
        );
      } catch (error) {
        logger.warn(
          {
            url,
            error: error instanceof Error ? error.message : String(error),
            attempt: i + 1,
          },
          'Webhook delivery failed due to network error',
        );
      }

      if (i < WEBHOOK_CONFIG.MAX_ATTEMPTS - 1) {
        const backoff = WEBHOOK_CONFIG.INITIAL_BACKOFF_MS * 2 ** i;
        await sleep(backoff);
      }
    }

    logger.error(
      { url, attempts: WEBHOOK_CONFIG.MAX_ATTEMPTS },
      'Webhook delivery failed after maximum retries',
    );
  }
}
