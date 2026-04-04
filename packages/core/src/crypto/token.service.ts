import { type Permission, TokenScope, type UserRole } from '@axiom/config';
import { BaseError } from '@axiom/utils';
import { base64url } from 'jose';
import { V4 } from 'paseto';
import type { KeyService } from './key.service';

export type UserPayload = {
  sub: string;
  email?: string;
  role?: UserRole;
  tid: string;
  scope: TokenScope;
  ev: boolean;
  orgId?: string;
  orgRole?: string;
  orgPermissions?: Permission[];
  [key: string]: unknown;
  isAgent?: boolean;
  scopes?: string[];
};

export class TokenService {
  issuer = 'axiom-auth';
  audience = 'axiom-apps';

  constructor(private readonly keyService: KeyService) {}

  async signAccessToken(
    payload: Omit<UserPayload, 'scope'>,
    options?: { expiresIn?: string },
    _kid?: string,
  ): Promise<string> {
    const { key, kid } = await this.keyService.getPrivateKey(_kid);

    const token = await V4.sign(
      {
        ...payload,
        scope: TokenScope.ACCESS,
      },
      key as never,
      {
        expiresIn: options?.expiresIn ?? '15m',
        issuer: this.issuer,
        audience: this.audience,
        footer: { kid },
      },
    );

    return token;
  }

  async verifyToken(token: string): Promise<UserPayload> {
    const parts = token.split('.');

    if (parts.length !== 4) {
      throw new BaseError('Invalid Token');
    }

    const footer = parts[3];

    let kid: string;
    try {
      const decoded = new TextDecoder().decode(base64url.decode(footer));
      const parsed = JSON.parse(decoded);
      kid = parsed.kid;

      if (!kid) {
        throw new BaseError('Invalid Token');
      }
    } catch {
      throw new BaseError('Invalid Token');
    }

    const publicKey = await this.keyService.getPublicKey(kid);

    const payload = (await V4.verify(token, publicKey as never, {
      issuer: this.issuer,
      audience: this.audience,
      clockTolerance: '1m',
    })) as UserPayload;

    return payload;
  }

  async signMfaPendingToken(userId: string, tenantId: string, ev: boolean): Promise<string> {
    const { key, kid } = await this.keyService.getPrivateKey();

    return await V4.sign(
      {
        sub: userId,
        tid: tenantId,
        scope: TokenScope.MFA_PENDING,
        ev,
      },
      key as never,
      {
        expiresIn: '5m',
        issuer: this.issuer,
        audience: this.audience,
        footer: { kid },
      },
    );
  }

  async signAgentToken(agentId: string, tenantId: string, scopes: string[]) {
    const { key, kid } = await this.keyService.getPrivateKey();

    const payload: UserPayload = {
      sub: agentId,
      tid: tenantId,
      isAgent: true,
      scopes,
      scope: TokenScope.ACCESS,
      ev: true,
    };

    return await V4.sign(payload, key as never, {
      expiresIn: '1h',
      issuer: this.issuer,
      audience: this.audience,
      footer: { kid },
    });
  }
}
