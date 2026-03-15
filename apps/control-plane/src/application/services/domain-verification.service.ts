import { promises as dns } from 'node:dns';
import { logger } from '@axiom/utils';
import { singleton } from 'tsyringe';

@singleton()
export class DomainVerificationService {
  private static readonly VERIFICATION_PREFIX = 'axiom-verification=';

  public async verify(domain: string, expectedToken: string): Promise<boolean> {
    try {
      const records = await dns.resolveTxt(domain);

      const found = records.some((record) =>
        record.some(
          (str) => str === `${DomainVerificationService.VERIFICATION_PREFIX}${expectedToken}`,
        ),
      );

      if (!found) {
        logger.warn(`Domain ${domain} has TXT records, but none matched the expected token.`);
      }

      return found;
    } catch (err: unknown) {
      if (
        typeof err === 'object' &&
        err !== null &&
        'code' in err &&
        typeof (err as { code: string }).code === 'string'
      ) {
        const code = (err as { code: string }).code;
        if (code === 'ENOTFOUND') {
          logger.warn(`Domain ${domain} not found (ENOTFOUND).`);
        } else if (code === 'ENODATA') {
          logger.warn(`Domain ${domain} has no TXT records (ENODATA).`);
        } else {
          logger.error(`Error verifying domain ${domain}: ${String(err)}`);
        }
      } else {
        logger.error(`Unexpected error verifying domain ${domain}: ${String(err)}`);
      }

      return false;
    }
  }
}
