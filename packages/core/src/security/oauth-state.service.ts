import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { ApiError } from "@axiom/utils";
import { base64url } from "jose";

export interface OauthStatePayload {
  tid: string;
  nonce: string;
  rd?: string;
}

export class OauthStateService {
  constructor(readonly secret: string) {}

  private sign(payload: string): string {
    return createHmac("sha256", this.secret)
      .update(payload)
      .digest("base64url");
  }

  generateState(tenantId: string, redirectTo?: string): string {
    const payLoad: OauthStatePayload = {
      tid: tenantId,
      nonce: randomUUID(),
      rd: redirectTo,
    };
    const singed = this.sign(JSON.stringify(payLoad));
    return `${singed}.${this.secret}`;
  }
}
