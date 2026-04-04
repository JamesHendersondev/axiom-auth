/** biome-ignore-all lint/style/useNamingConvention: AWS SDK requires PascalCase for commands */

import { PassThrough, type Writable } from 'node:stream';
import { GetObjectCommand, PutObjectCommand, type S3Client } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

export class S3StorageService {
  constructor(
    private readonly client: S3Client,
    private readonly bucketName: string,
  ) {}

  async getPresignedUploadUrl(
    key: string,
    contentType: string,
    expiresInSeconds = 300,
  ): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: key,
      ContentType: contentType,
    });

    return await getSignedUrl(this.client, command, {
      expiresIn: expiresInSeconds,
    });
  }

  createUploadStream(key: string): Writable {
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
    const command = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: key,
    });
    return await getSignedUrl(this.client, command, {
      expiresIn: expiresInSeconds,
    });
  }
}
