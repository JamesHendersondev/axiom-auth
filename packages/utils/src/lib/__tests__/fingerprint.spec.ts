import { getFakeIp, getFakeUserAgent } from '@axiom/database';
import { describe, expect, it } from 'vitest';
import { generateFingerprint } from '../fingerprint';

describe('Fingerprint Unit Testing', () => {
  const data = {
    ip: getFakeIp(),
    userAgent: getFakeUserAgent(),
  };

  it('It should return the same hash for the same IP/UA.', async () => {
    const hash1 = generateFingerprint(data.ip, data.userAgent);
    const hash2 = generateFingerprint(data.ip, data.userAgent);

    expect(hash1).toBe(hash2);
  });

  it('It should return a different hash if the IP changes.', async () => {
    const hash1 = generateFingerprint(data.ip, data.userAgent);
    const hash2 = generateFingerprint(getFakeIp(), data.userAgent);

    expect(hash1).not.toEqual(hash2);
  });
});
