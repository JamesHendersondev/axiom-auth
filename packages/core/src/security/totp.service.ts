import QrCode from 'QRCode';
import crypto from 'node:crypto';
import { TOTP_Config } from '@axiom/config';
import { Secret, TOTP } from 'otpauth';

export class TotpService {
  private readonly issuer = TOTP_Config.ISSUER;

  async generateSecret(
    userEmail: string,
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
