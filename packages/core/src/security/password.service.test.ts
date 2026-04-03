import { describe, expect, it } from 'vitest';
import { PasswordService } from './password.service';

describe('PasswordService Performance & Integrity', () => {
  const service = new PasswordService('test-pepper-secret');

  it('should use minimal parameters in test mode for speed', async () => {
    const start = Date.now();
    const hash = await service.hash('password123');
    const duration = Date.now() - start;

    expect(hash).toContain('m=512');
    expect(duration).toBeLessThan(50);
  });

  it('should support forcing production parameters for security audits', async () => {
    const hash = await service.hash('password123', true);

    expect(hash).toContain('m=65536');
    expect(hash).toContain('t=3');
  });

  it('should verify correctly regardless of the parameters used', async () => {
    const testHash = await service.hash('password123');
    const prodHash = await service.hash('password123', true);

    expect(await service.verify(testHash, 'password123')).toBe(true);
    expect(await service.verify(prodHash, 'password123')).toBe(true);
  });
});
