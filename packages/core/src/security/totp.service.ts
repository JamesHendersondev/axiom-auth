import QrCode from 'QRCode';
import crypto from 'node:crypto';
import { TOTP_Config } from '@axiom/config';
import type { MfaRepository } from '@axiom/database';
import { ApiError } from '@axiom/utils';
import { Secret, TOTP } from 'otpauth';
import type { PasswordService } from './password.service';

export class TotpService {
  private readonly issuer = TOTP_Config.ISSUER;
  constructor(
    private readonly mfaRepository: MfaRepository,
    private readonly passwordService: PasswordService,
  ) {}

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

  async verify(token: string, userId: string): Promise<string[]> {
    const records = await this.mfaRepository.findPendingByUserId(userId);
    if (!records) throw new ApiError('MFA.NO_PENDING_FACTOR');

    const totp = new TOTP({
      issuer: this.issuer,
      secret: Secret.fromBase32(records.secret),
    });

    const isValid = totp.validate({ token, window: 1 });

    if (!isValid) throw new ApiError('MFA.VERIFICATION_FAILED');

    await this.mfaRepository.activate(records.id);

    const codes = this.generateBackupCodes();
    await Promise.all(
      codes.map(async (code) => {
        const hash = await this.passwordService.hash(code);
        await this.mfaRepository.createBackupCodes(hash, userId);
      }),
    );
    return codes;
  }

  generateBackupCodes(count: number = 10): string[] {
    const arr: string[] = [];

    for (let i = 1; i <= count; i++) {
      arr.push(crypto.randomBytes(4).toString('hex'));
    }

    return arr;
  }
}
