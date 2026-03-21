import { logger } from '@axiom/utils';
import type { IEmailProvider, SendEmailOptions } from '../email-provider.interface';

export class ConsoleEmailProvider implements IEmailProvider {
  async send(options: SendEmailOptions): Promise<void> {
    logger.info(`[DEBUG: EMAIL SENT TO ${options.to} About ${options.subject}]`);
  }
}
