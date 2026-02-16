import crypto from 'node:crypto';
import { MFA_CONFIG } from '@axiom/config';
import type { BackupCodeRepository, MfaRepository } from '@axiom/database';
import { ApiError } from '@axiom/utils';
import { Secret, TOTP } from 'otpauth';
import QrCode from 'qrcode';
import type { PasswordService } from './password.service';

export class MfaService {
  private readonly issuer = MFA_CONFIG.ISSUER;
  constructor(
    private readonly mfaRepository: MfaRepository,
    readonly backupCodeRepository: BackupCodeRepository,
    private readonly passwordService: PasswordService,
  ) {}

  async generateSecret(
    userEmail: string,
    userId: string,
  ): Promise<{ secret: string; uri: string; qrCode: string }> {
    const isAlreadyExist = await this.mfaRepository.findPendingByUserId(userId);

    if (isAlreadyExist) throw new ApiError('MFA.ALREADY_ENABLED');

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
      userId: userId,
      secret,
      status: 'pending',
    });

    return { secret, uri, qrCode };
  }

  verifyCode(code: string, secret: string): boolean {
    const totp = new TOTP({
      issuer: this.issuer,
      secret: Secret.fromBase32(secret),
    });

    const delta = totp.validate({ token: code, window: 1 });
    return delta !== null;
  }

  async activate(token: string, userId: string): Promise<string[]> {
    const records = await this.mfaRepository.findPendingByUserId(userId);
    if (!records) throw new ApiError('MFA.NO_PENDING_FACTOR');

    const isValid = this.verifyCode(token, records.secret);
    if (!isValid) throw new ApiError('MFA.VERIFICATION_FAILED');

    await this.mfaRepository.activate(records.id);

    const codes = this.generateBackupCodes();
    await Promise.all(
      codes.map(async (code) => {
        const hash = await this.passwordService.hash(code);
        await this.backupCodeRepository.create(hash, userId);
      }),
    );
    return codes;
  }

  generateBackupCodes(count: number = 10): string[] {
    const arr: string[] = [];
    for (let i = 0; i < count; i++) {
      arr.push(crypto.randomBytes(4).toString('hex'));
    }
    return arr;
  }
}
