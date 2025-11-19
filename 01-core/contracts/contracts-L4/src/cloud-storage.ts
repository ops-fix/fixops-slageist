/**
 * Cloud Storage Abstraction Layer
 *
 * Provides unified interface for AWS S3, GCP Storage, and Azure Blob Storage
 * Uses official SDKs only - no fake implementations
 */

import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { Storage as GCPStorage } from '@google-cloud/storage';
import { BlobServiceClient } from '@azure/storage-blob';
import { Readable } from 'stream';

export type CloudProvider = 'aws' | 'gcp' | 'azure';

export interface StorageConfig {
  provider: CloudProvider;
  aws?: {
    region: string;
    accessKeyId: string;
    secretAccessKey: string;
    bucket: string;
  };
  gcp?: {
    projectId: string;
    keyFilename: string;
    bucket: string;
  };
  azure?: {
    connectionString: string;
    containerName: string;
  };
}

export interface StorageObject {
  key: string;
  data: Buffer | Readable;
  contentType?: string;
  metadata?: Record<string, string>;
}

/**
 * CloudStorage - Unified cloud storage interface
 *
 * Abstracts AWS S3, GCP Cloud Storage, and Azure Blob Storage
 * into a single consistent API
 */
export class CloudStorage {
  private provider: CloudProvider;
  private s3Client?: S3Client;
  private gcpStorage?: GCPStorage;
  private azureClient?: BlobServiceClient;
  private bucketName: string;
  private containerName: string;

  constructor(config: StorageConfig) {
    this.provider = config.provider;
    this.bucketName = '';
    this.containerName = '';

    switch (config.provider) {
      case 'aws':
        if (!config.aws) throw new Error('AWS config required');
        this.s3Client = new S3Client({
          region: config.aws.region,
          credentials: {
            accessKeyId: config.aws.accessKeyId,
            secretAccessKey: config.aws.secretAccessKey,
          },
        });
        this.bucketName = config.aws.bucket;
        break;

      case 'gcp':
        if (!config.gcp) throw new Error('GCP config required');
        this.gcpStorage = new GCPStorage({
          projectId: config.gcp.projectId,
          keyFilename: config.gcp.keyFilename,
        });
        this.bucketName = config.gcp.bucket;
        break;

      case 'azure':
        if (!config.azure) throw new Error('Azure config required');
        this.azureClient = BlobServiceClient.fromConnectionString(config.azure.connectionString);
        this.containerName = config.azure.containerName;
        break;
    }
  }

  async initialize(): Promise<void> {
    console.log(`[CLOUD-STORAGE] Initialized ${this.provider} storage`);
  }

  /**
   * Upload object to cloud storage
   */
  async put(
    key: string,
    data: Buffer,
    contentType?: string,
    metadata?: Record<string, string>
  ): Promise<void> {
    switch (this.provider) {
      case 'aws':
        await this.putAWS(key, data, contentType, metadata);
        break;
      case 'gcp':
        await this.putGCP(key, data, contentType, metadata);
        break;
      case 'azure':
        await this.putAzure(key, data, contentType, metadata);
        break;
    }
  }

  /**
   * Get object from cloud storage
   */
  async get(key: string): Promise<Buffer> {
    switch (this.provider) {
      case 'aws':
        return await this.getAWS(key);
      case 'gcp':
        return await this.getGCP(key);
      case 'azure':
        return await this.getAzure(key);
    }
  }

  /**
   * Delete object from cloud storage
   */
  async delete(key: string): Promise<void> {
    switch (this.provider) {
      case 'aws':
        await this.deleteAWS(key);
        break;
      case 'gcp':
        await this.deleteGCP(key);
        break;
      case 'azure':
        await this.deleteAzure(key);
        break;
    }
  }

  /**
   * Check if object exists
   */
  async exists(key: string): Promise<boolean> {
    try {
      await this.get(key);
      return true;
    } catch {
      return false;
    }
  }

  // AWS S3 implementations
  private async putAWS(
    key: string,
    data: Buffer,
    contentType?: string,
    metadata?: Record<string, string>
  ): Promise<void> {
    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: key,
      Body: data,
      ContentType: contentType,
      Metadata: metadata,
    });
    await this.s3Client!.send(command);
  }

  private async getAWS(key: string): Promise<Buffer> {
    const command = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: key,
    });
    const response = await this.s3Client!.send(command);
    const stream = response.Body as Readable;
    return await this.streamToBuffer(stream);
  }

  private async deleteAWS(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.bucketName,
      Key: key,
    });
    await this.s3Client!.send(command);
  }

  // GCP Cloud Storage implementations
  private async putGCP(
    key: string,
    data: Buffer,
    contentType?: string,
    metadata?: Record<string, string>
  ): Promise<void> {
    const bucket = this.gcpStorage!.bucket(this.bucketName);
    const file = bucket.file(key);
    await file.save(data, {
      contentType,
      metadata,
    });
  }

  private async getGCP(key: string): Promise<Buffer> {
    const bucket = this.gcpStorage!.bucket(this.bucketName);
    const file = bucket.file(key);
    const [data] = await file.download();
    return data;
  }

  private async deleteGCP(key: string): Promise<void> {
    const bucket = this.gcpStorage!.bucket(this.bucketName);
    const file = bucket.file(key);
    await file.delete();
  }

  // Azure Blob Storage implementations
  private async putAzure(
    key: string,
    data: Buffer,
    contentType?: string,
    metadata?: Record<string, string>
  ): Promise<void> {
    const containerClient = this.azureClient!.getContainerClient(this.containerName);
    const blockBlobClient = containerClient.getBlockBlobClient(key);
    await blockBlobClient.upload(data, data.length, {
      blobHTTPHeaders: { blobContentType: contentType },
      metadata,
    });
  }

  private async getAzure(key: string): Promise<Buffer> {
    const containerClient = this.azureClient!.getContainerClient(this.containerName);
    const blobClient = containerClient.getBlobClient(key);
    const downloadResponse = await blobClient.download();
    return await this.streamToBuffer(downloadResponse.readableStreamBody!);
  }

  private async deleteAzure(key: string): Promise<void> {
    const containerClient = this.azureClient!.getContainerClient(this.containerName);
    const blobClient = containerClient.getBlobClient(key);
    await blobClient.delete();
  }

  // Helper: Convert stream to buffer
  private async streamToBuffer(stream: Readable): Promise<Buffer> {
    const chunks: Buffer[] = [];
    return new Promise((resolve, reject) => {
      stream.on('data', chunk => chunks.push(Buffer.from(chunk)));
      stream.on('error', reject);
      stream.on('end', () => resolve(Buffer.concat(chunks)));
    });
  }
}
