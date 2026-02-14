import QrCode from 'QRCode';
import crypto from 'node:crypto';
import { TOTP_Config } from '@axiom/config';
import type { MfaRepository } from '@axiom/database';
import { Secret, TOTP } from 'otpauth';

export class TotpService {
  private readonly issuer = TOTP_Config.ISSUER;
  constructor(private readonly mfaRepository: MfaRepository) {}

  async generateSecret(
    userEmail: string,
    userTd: string,
  ): Promise<{ secret: string; uri: string; qrCode: string }> {
    const totp = new TOTP({
      issuer: this.issuer,
      label: userEmail,
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
      secret: new Secret({ size: 20 }),
    });

    const secret = totp.secret.base32;
    const uri = totp.toString();
    const qrCode = await QrCode.toDataURL(uri);

    await this.mfaRepository.create({
      userId: userTd,
      secret,
    });

    return { secret, uri, qrCode };
  }

  verify(secret: string, token: string): boolean {
    const totp = new TOTP({
      issuer: this.issuer,
      secret: Secret.fromBase32(secret),
    });

    const isValid = totp.validate({ token, window: 1 });

    return !!isValid;
  }

  generateBackupCodes(count: number = 10): string[] {
    const arr: string[] = [];

    for (let i = 1; i <= count; i++) {
      arr.push(crypto.randomBytes(4).toString('hex'));
    }

    return arr;
  }
}
