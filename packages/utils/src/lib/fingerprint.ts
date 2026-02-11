import crypto from 'node:crypto';

export const generateFingerprint = (ip: string, userAgent: string): string => {
  const data = `${ip}|${userAgent}`.toLowerCase().trim();
  const hashedFingerprint = crypto.createHash('sha256').update(data).digest('hex');
  return hashedFingerprint;
};
