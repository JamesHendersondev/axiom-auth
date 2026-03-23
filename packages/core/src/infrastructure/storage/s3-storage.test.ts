/** biome-ignore-all lint/style/useNamingConvention: Lib req */
import { S3Client } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { S3StorageService } from './s3-storage.service';

vi.mock('@aws-sdk/client-s3');
vi.mock('@aws-sdk/lib-storage');
vi.mock('@aws-sdk/s3-request-presigner', () => ({
  getSignedUrl: vi.fn().mockResolvedValue('https://mock-url.com'),
}));

describe('S3StorageService', () => {
  const bucket = 'test-bucket';
  let service: S3StorageService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new S3StorageService(new S3Client({}), bucket);
  });

  it('should trigger an S3 upload with correct metadata', () => {
    service.createUploadStream('test-key');
    expect(Upload).toHaveBeenCalledWith(
      expect.objectContaining({
        params: expect.objectContaining({ Bucket: bucket, Key: 'test-key' }),
      }),
    );
  });
});
