import { BaseError } from '@axiom/utils';
import { base64url } from 'jose';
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

  async verifyToken(token: string): Promise<Record<string, unknown>> {
    const footer = token.split('.').at(-1);

    if (!footer || (footer && footer.length <= 3)) {
      throw new BaseError('Invalid Token');
    }

    const kid = JSON.parse(new TextDecoder().decode(base64url.decode(footer))).kid;

    const publicKey = await this.keyService.getPublicKey(kid);

    const isValid = await V4.verify(token, String(publicKey), {
      issuer: this.issuer,
      audience: this.audience,
      clockTolerance: '1m',
    });

    return isValid;
  }
}
