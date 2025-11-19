/**
 * Cache Layer - Redis Integration
 *
 * Provides distributed caching for contracts with TTL support,
 * cache invalidation, and performance optimization.
 */

import { createClient, RedisClientType } from 'redis';
import { Contract } from './index';

export interface CacheConfig {
  host: string;
  port: number;
  password?: string;
  db?: number;
  ttl?: number; // Default TTL in seconds
  keyPrefix?: string;
}

/**
 * Cache class
 *
 * Manages Redis connection and provides caching operations
 * for contracts with automatic expiration.
 */
export class Cache {
  private client: RedisClientType;
  private connected: boolean = false;
  private defaultTTL: number;
  private keyPrefix: string;

  constructor(private config: CacheConfig) {
    this.defaultTTL = config.ttl || 3600; // Default 1 hour
    this.keyPrefix = config.keyPrefix || 'contract:';

    this.client = createClient({
      socket: {
        host: config.host,
        port: config.port,
      },
      password: config.password,
      database: config.db || 0,
    });

    this.setupEventHandlers();
  }

  /**
   * Initialize cache connection
   */
  async initialize(): Promise<void> {
    try {
      await this.client.connect();
      this.connected = true;
      console.log('[CACHE] Connected to Redis');
    } catch (error) {
      console.error('[CACHE] Connection failed:', error);
      throw error;
    }
  }

  /**
   * Shutdown cache connection
   */
  async shutdown(): Promise<void> {
    if (this.connected) {
      await this.client.quit();
      this.connected = false;
      console.log('[CACHE] Disconnected from Redis');
    }
  }

  /**
   * Set a contract in cache
   */
  async set(contractId: string, contract: Contract, ttl?: number): Promise<void> {
    const key = this.getKey(contractId);
    const value = JSON.stringify(contract);
    const expiration = ttl || this.defaultTTL;

    await this.client.setEx(key, expiration, value);
  }

  /**
   * Get a contract from cache
   */
  async get(contractId: string): Promise<Contract | null> {
    const key = this.getKey(contractId);
    const value = await this.client.get(key);

    if (!value) {
      return null;
    }

    return JSON.parse(value);
  }

  /**
   * Delete a contract from cache
   */
  async delete(contractId: string): Promise<void> {
    const key = this.getKey(contractId);
    await this.client.del(key);
  }

  /**
   * Check if contract exists in cache
   */
  async exists(contractId: string): Promise<boolean> {
    const key = this.getKey(contractId);
    const result = await this.client.exists(key);
    return result === 1;
  }

  /**
   * Set multiple contracts in cache
   */
  async setMultiple(contracts: Contract[], ttl?: number): Promise<void> {
    const pipeline = this.client.multi();
    const expiration = ttl || this.defaultTTL;

    for (const contract of contracts) {
      const key = this.getKey(contract.id);
      const value = JSON.stringify(contract);
      pipeline.setEx(key, expiration, value);
    }

    await pipeline.exec();
  }

  /**
   * Get multiple contracts from cache
   */
  async getMultiple(contractIds: string[]): Promise<Map<string, Contract>> {
    const keys = contractIds.map(id => this.getKey(id));
    const values = await this.client.mGet(keys);

    const result = new Map<string, Contract>();

    values.forEach((value, index) => {
      if (value) {
        const contract = JSON.parse(value);
        result.set(contractIds[index], contract);
      }
    });

    return result;
  }

  /**
   * Clear all contracts from cache
   */
  async clear(): Promise<void> {
    const pattern = `${this.keyPrefix}*`;
    const keys = await this.client.keys(pattern);

    if (keys.length > 0) {
      await this.client.del(keys);
    }
  }

  /**
   * Get cache statistics
   */
  async getStats(): Promise<{
    totalKeys: number;
    memoryUsage: string;
    hitRate: number;
  }> {
    const info = await this.client.info('stats');
    const memory = await this.client.info('memory');

    // Parse hit rate from stats
    const hitsMatch = info.match(/keyspace_hits:(\d+)/);
    const missesMatch = info.match(/keyspace_misses:(\d+)/);
    const hits = hitsMatch ? parseInt(hitsMatch[1], 10) : 0;
    const misses = missesMatch ? parseInt(missesMatch[1], 10) : 0;
    const hitRate = hits + misses > 0 ? hits / (hits + misses) : 0;

    // Parse memory usage
    const memoryMatch = memory.match(/used_memory_human:(.+)/);
    const memoryUsage = memoryMatch ? memoryMatch[1].trim() : 'unknown';

    // Count keys with our prefix
    const keys = await this.client.keys(`${this.keyPrefix}*`);

    return {
      totalKeys: keys.length,
      memoryUsage,
      hitRate: Math.round(hitRate * 100) / 100,
    };
  }

  /**
   * Refresh TTL for a contract
   */
  async refreshTTL(contractId: string, ttl?: number): Promise<boolean> {
    const key = this.getKey(contractId);
    const expiration = ttl || this.defaultTTL;

    return await this.client.expire(key, expiration);
  }

  /**
   * Get remaining TTL for a contract
   */
  async getTTL(contractId: string): Promise<number> {
    const key = this.getKey(contractId);
    return await this.client.ttl(key);
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<boolean> {
    try {
      await this.client.ping();
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Cache-aside pattern: get or fetch
   */
  async getOrFetch(
    contractId: string,
    fetcher: () => Promise<Contract | null>,
    ttl?: number
  ): Promise<Contract | null> {
    // Try cache first
    const cached = await this.get(contractId);
    if (cached) {
      return cached;
    }

    // Fetch from source
    const contract = await fetcher();
    if (contract) {
      await this.set(contractId, contract, ttl);
    }

    return contract;
  }

  /**
   * Invalidate cache for a contract
   */
  async invalidate(contractId: string): Promise<void> {
    await this.delete(contractId);
  }

  /**
   * Invalidate multiple contracts
   */
  async invalidateMultiple(contractIds: string[]): Promise<void> {
    const keys = contractIds.map(id => this.getKey(id));
    if (keys.length > 0) {
      await this.client.del(keys);
    }
  }

  /**
   * Invalidate all cache
   */
  async invalidateAll(): Promise<void> {
    await this.clear();
  }

  /**
   * Get cache key for a contract
   */
  private getKey(contractId: string): string {
    return `${this.keyPrefix}${contractId}`;
  }

  /**
   * Setup event handlers
   */
  private setupEventHandlers(): void {
    this.client.on('error', (err) => {
      console.error('[CACHE] Error:', err);
    });

    this.client.on('connect', () => {
      console.log('[CACHE] Connecting...');
    });

    this.client.on('ready', () => {
      console.log('[CACHE] Ready');
    });

    this.client.on('reconnecting', () => {
      console.log('[CACHE] Reconnecting...');
    });

    this.client.on('end', () => {
      console.log('[CACHE] Connection ended');
    });
  }
}
