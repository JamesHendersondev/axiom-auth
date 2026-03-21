import { logger } from '@axiom/utils';
import type { IEmailProvider, SendEmailOptions } from '../email-provider.interface';

export class ConsoleEmailProvider implements IEmailProvider {
  async send(options: SendEmailOptions): Promise<void> {
    logger.info(
      {
        to: options.to,
        subject: options.subject,
        from: options.from,
        htmlPreview: `${options.html.substring(0, 100)}...`,
      },
      `[DEBUG: EMAIL SENT TO ${options.to} About ${options.subject}]`,
    );
  }
}
