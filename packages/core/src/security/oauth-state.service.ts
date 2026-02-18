import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { ApiError } from "@axiom/utils";
import { base64url } from "jose";

export interface OauthStatePayload {
  tid: string;
  nonce: string;
  rd?: string;
}

export class OauthStateService {
  constructor(private readonly secret: string) {
    if (!secret) {
      throw new Error("OauthStateService: Secret is required for signing.");
    }
  }

  private sign(payload: string): string {
    return createHmac("sha256", this.secret)
      .update(payload)
      .digest("base64url");
  }

  public generateState(tenantId: string, redirectTo?: string): string {
    const payload: OauthStatePayload = {
      tid: tenantId,
      nonce: randomUUID(),
      rd: redirectTo,
    };

    const encodedPayload = base64url.encode(JSON.stringify(payload));

    const signature = this.sign(encodedPayload);

    return `${encodedPayload}.${signature}`;
  }

  public validateState(
    receivedState: string,
    cookieState: string,
  ): OauthStatePayload {
    if (!receivedState || !cookieState || receivedState !== cookieState) {
      throw new ApiError(
        "SYSTEM.INVALID_REQUEST_BODY",
        "CSRF detected: State mismatch.",
      );
    }

    const parts = receivedState.split(".");
    if (parts.length !== 2) {
      throw new ApiError("AUTH.INVALID_SESSION", "Malformed OAuth state.");
    }

    const [encodedPayload, signature] = parts;

    const expectedSignature = this.sign(encodedPayload);

    const isValid = timingSafeEqual(
      Buffer.from(signature, "utf8"),
      Buffer.from(expectedSignature, "utf8"),
    );

    if (!isValid) {
      throw new ApiError(
        "AUTH.INVALID_SESSION",
        "OAuth state signature verification failed.",
      );
    }

    try {
      const decoded = new TextDecoder().decode(
        base64url.decode(encodedPayload),
      );
      return JSON.parse(decoded) as OauthStatePayload;
    } catch (error) {
      throw new ApiError(
        "AUTH.INVALID_SESSION",
        "Failed to parse OAuth state payload.",
      );
    }
  }
}
