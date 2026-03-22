import type { UserPayload } from '@axiom/core';
import type { JWK } from 'jose';
import { base64url } from 'jose';
import { LRUCache } from 'lru-cache';
import { V4 } from 'paseto';

export interface AxiomClientOptions {
  issuerUrl: string;
  tenantId: string;
}

export class AxiomClient {
  private readonly jwksCache: LRUCache<string, JWK>;
  issuer = 'axiom-auth';
  audience = 'axiom-apps';

  constructor(private readonly options: AxiomClientOptions) {
    this.jwksCache = new LRUCache({
      max: 10,
      ttl: 1000 * 60 * 60,
    });

    this.options.issuerUrl = options.issuerUrl.replace(/\/$/, '');
  }

  private async fetchJwks(): Promise<void> {
    const url = `${this.options.issuerUrl}/.well-known/jwks.json`;

    try {
      const response = await fetch(url, {
        headers: {
          'X-Tenant-Id': this.options.tenantId,
          'User-Agent': 'axiom-node-sdk/0.0.1',
        },
      });

      if (!response.ok) {
        throw new Error(`Axiom SDK: Failed to fetch JWKS (${response.status})`);
      }

      const body = (await response.json()) as {
        data: { keys: JWK[] };
      };

      if (!body.data?.keys) {
        throw new Error('Axiom SDK: Invalid JWKS response format');
      }

      for (const key of body.data.keys) {
        if (key.kid) {
          this.jwksCache.set(key.kid, key);
        }
      }
    } catch (error) {
      throw new Error(
        `Axiom SDK: Identity verification unavailable. Could not reach ${url}. ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  protected async getPublicKey(kid: string): Promise<JWK> {
    const cachedKey = this.jwksCache.get(kid);

    if (cachedKey) {
      return cachedKey;
    }

    await this.fetchJwks();

    const freshKey = this.jwksCache.get(kid);
    if (!freshKey) {
      throw new Error(
        `Axiom SDK: Unknown Key ID (kid: ${kid}). The token may be forged or extremely old.`,
      );
    }

    return freshKey;
  }

  async verifyAccessToken(token: string) {
    const parts = token.split('.');

    if (parts.length !== 4) {
      throw new Error('Invalid Token');
    }

    const footer = parts[3];

    let kid: string;
    try {
      const decoded = new TextDecoder().decode(base64url.decode(footer));
      const parsed = JSON.parse(decoded);
      kid = parsed.kid;

      if (!kid) {
        throw new Error('Invalid Token');
      }
    } catch {
      throw new Error('Invalid Token');
    }

    let key = this.jwksCache.get(kid);

    if (!key) {
      await this.fetchJwks();
      key = this.jwksCache.get(kid);
    }

    if (!key) {
      throw new Error('Public key for the provided token was not found.');
    }

    const payload = (await V4.verify(token, key as never, {
      issuer: this.issuer,
      audience: this.audience,
      clockTolerance: '1m',
    })) as UserPayload;

    return payload;
  }
}
