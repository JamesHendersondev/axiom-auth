/** biome-ignore-all lint/style/useNamingConvention: Lib Req */
import { PassThrough } from 'node:stream';
import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

export class S3StorageService {
  constructor(
    private readonly client: S3Client = new S3Client({}),
    private readonly bucketName: string,
  ) {}

  createUploadStream(key: string) {
    const passThrough = new PassThrough();
    new Upload({
      client: this.client,
      params: {
        Bucket: this.bucketName,
        Key: key,
        Body: passThrough,
      },
    }).done();
    return passThrough;
  }

  async getPresignedDownloadUrl(key: string, expiresInSeconds: number): Promise<string> {
    const command = new GetObjectCommand({ Bucket: this.bucketName, Key: key });
    return getSignedUrl(this.client, command, { expiresIn: expiresInSeconds });
  }
}
