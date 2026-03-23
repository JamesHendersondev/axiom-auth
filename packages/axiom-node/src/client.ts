import type { UserPayload } from '@axiom/core';
import { base64url, type JWK } from 'jose';
import { LRUCache } from 'lru-cache';
import { V4 } from 'paseto';

export interface AxiomClientOptions {
  issuerUrl: string;
  tenantId: string;
  apiKey: string;
}

export class AxiomClient {
  private readonly jwksCache: LRUCache<string, JWK>;
  private readonly issuer = 'axiom-auth';
  private readonly audience = 'axiom-apps';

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
        throw new Error(`Axiom SDK: Failed to fetch JWKS (HTTP ${response.status})`);
      }

      const body = (await response.json()) as {
        data: { keys: JWK[] };
      };

      if (!body.data?.keys || !Array.isArray(body.data.keys)) {
        throw new Error('Axiom SDK: Invalid JWKS response format from Edge service.');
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
        `Axiom SDK: Unknown Key ID (kid: ${kid}). The token may be forged, expired, or issued by a different tenant.`,
      );
    }

    return freshKey;
  }

  async verifyAccessToken(token: string): Promise<UserPayload> {
    const parts = token.split('.');

    if (parts.length !== 4) {
      throw new Error('Axiom SDK: Invalid token structure. Expected PASETO v4 Public token.');
    }

    const [version, purpose, , footerEncoded] = parts;

    if (version !== 'v4' || purpose !== 'public') {
      throw new Error(
        'Axiom SDK: Unsupported token version or purpose. Only v4.public is supported.',
      );
    }

    let kid: string;
    try {
      const decodedFooter = new TextDecoder().decode(base64url.decode(footerEncoded));
      const footer = JSON.parse(decodedFooter);
      kid = footer.kid;

      if (!kid) {
        throw new Error('Axiom SDK: Token footer is missing the required Key ID (kid).');
      }
    } catch (_error) {
      throw new Error('Axiom SDK: Failed to parse token metadata (footer).');
    }

    const publicKey = await this.getPublicKey(kid);

    try {
      const payload = (await V4.verify(token, publicKey as never, {
        issuer: this.issuer,
        audience: this.audience,
        clockTolerance: '1m',
      })) as UserPayload;

      return payload;
    } catch (err) {
      throw new Error(
        `Axiom SDK: Token verification failed. ${err instanceof Error ? err.message : 'Invalid signature.'}`,
      );
    }
  }
}
