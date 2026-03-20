# Guide: Webhook Integration

Axiom uses webhooks to notify your application when events happen in your project.

## 1. The Webhook Request

Axiom delivers webhooks as `POST` requests with a `application/json` body. Every request includes a security header: `X-Axiom-Signature`.

## 2. Verifying Signatures

To ensure that a webhook was actually sent by Axiom and not a malicious actor, you must verify the signature.

### The Signature Format

The `X-Axiom-Signature` header contains a timestamp and a signature:
`t=1710946800,v1=6a2f...`

- `t` is the Unix timestamp of the request.
- `v1` is the HMAC-SHA256 signature.

### Verification Steps

1. Extract the timestamp (`t`) and signature (`v1`) from the header.
2. Create a string by concatenating the timestamp, a period `.`, and the raw JSON request body.
   - Example: `1710946800.{"event":"USER.REGISTERED",...}`
3. Compute an HMAC with the SHA-256 hash function using your Webhook Secret as the key.
4. Compare your computed HMAC with the `v1` value using a **timing-safe comparison** function.

### Implementation Example (Node.js/Express)

```javascript
const crypto = require('crypto');

function verifyWebhook(rawBody, signatureHeader, secret) {
  const parts = Object.fromEntries(signatureHeader.split(',').map((p) => p.split('=')));

  const timestamp = parts.t;
  const receivedSig = parts.v1;

  const signingString = `${timestamp}.${rawBody}`;
  const expectedSig = crypto.createHmac('sha256', secret).update(signingString).digest('hex');

  return crypto.timingSafeEqual(Buffer.from(receivedSig), Buffer.from(expectedSig));
}
```

## 3. Best Practices

- **Respond Quickly**: Your endpoint should return a `2xx` status code immediately. Perform heavy processing in a background job on your own server.
- **Check Timestamps**: Reject requests with a timestamp older than 5 minutes to prevent replay attacks.
- **Idempotency**: Webhooks may be delivered more than once. Use the `id` field in the payload to ensure you don't process the same event twice.
