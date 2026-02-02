import { V4 } from 'paseto';
import type { KeyService } from '@/crypto/key.service';

export class TokenService {
  issuer = 'axiom-auth';
  audience = 'axiom-apps';

  constructor(private readonly keyService: KeyService) {}

  async signAccessToken(payload: Record<string, unknown>): Promise<string> {
    const { key, kid } = await this.keyService.getPrivateKey();

    const footer = Buffer.from(JSON.stringify({ kid }), 'utf-8');

    const token = await V4.sign(payload, String(key), {
      expiresIn: '15m',
      issuer: this.issuer,
      audience: this.audience,
      footer,
    });

    return token;
  }
}
