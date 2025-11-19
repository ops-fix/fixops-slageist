/**
 * contracts-L2: Kubernetes Native Contract Management Service
 *
 * L2 Implementation adds:
 * - PostgreSQL persistent storage with connection pooling
 * - Redis distributed caching
 * - Contract history tracking
 * - Horizontal scaling support
 * - Integration tests
 *
 * Builds on L1 with production-ready persistence and caching.
 */

import { EventEmitter } from 'events';
import { ContractValidator } from '../../contracts-L1/src/validator';
import { ContractVersion } from '../../contracts-L1/src/version';
import { Server } from '../../contracts-L1/src/server';
import { Database, DatabaseConfig } from './database';
import { Cache, CacheConfig } from './cache';

export interface Contract {
  id: string;
  name: string;
  version: string;
  schema: any;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface ValidationResult {
  valid: boolean;
  errors?: Array<{
    path: string;
    message: string;
    keyword: string;
  }>;
}

export interface ContractsL2Config {
  port?: number;
  logLevel?: 'debug' | 'info' | 'warn' | 'error';
  database: DatabaseConfig;
  cache: CacheConfig;
  cacheEnabled?: boolean;
}

/**
 * Main ContractsL2 service class
 *
 * Extends L1 with PostgreSQL persistence and Redis caching
 * for production-grade deployment.
 */
export class ContractsL2 extends EventEmitter {
  private validator: ContractValidator;
  private versionManager: ContractVersion;
  private database: Database;
  private cache: Cache;
  private server: Server;
  private config: ContractsL2Config;
  private initialized: boolean = false;
  private cacheEnabled: boolean;

  constructor(config: ContractsL2Config) {
    super();
    this.config = {
      port: config.port || 3000,
      logLevel: config.logLevel || 'info',
      cacheEnabled: config.cacheEnabled !== false, // Enabled by default
      ...config,
    };

    this.cacheEnabled = this.config.cacheEnabled!;
    this.validator = new ContractValidator();
    this.versionManager = new ContractVersion();
    this.database = new Database(config.database);
    this.cache = new Cache(config.cache);
    this.server = new Server(this, this.config.port);

    this.setupEventHandlers();
  }

  /**
   * Initialize the service
   */
  async initialize(): Promise<void> {
    if (this.initialized) {
      throw new Error('ContractsL2 already initialized');
    }

    this.log('info', 'Initializing ContractsL2 service...');

    // Initialize components
    await this.validator.initialize();
    await this.versionManager.initialize();
    await this.database.initialize();

    if (this.cacheEnabled) {
      await this.cache.initialize();
    }

    this.initialized = true;
    this.emit('initialized');
    this.log('info', 'ContractsL2 service initialized successfully');
  }

  /**
   * Start the HTTP server
   */
  async start(): Promise<void> {
    if (!this.initialized) {
      throw new Error('Service must be initialized before starting');
    }

    await this.server.start();
    this.emit('started');
    this.log('info', `ContractsL2 service started on port ${this.config.port}`);
  }

  /**
   * Stop the service gracefully
   */
  async shutdown(): Promise<void> {
    this.log('info', 'Shutting down ContractsL2 service...');

    await this.server.stop();

    if (this.cacheEnabled) {
      await this.cache.shutdown();
    }

    await this.database.shutdown();

    this.initialized = false;
    this.emit('shutdown');
    this.log('info', 'ContractsL2 service shutdown complete');
  }

  /**
   * Validate a contract
   */
  async validateContract(contract: Contract): Promise<ValidationResult> {
    this.ensureInitialized();

    const result = this.validator.validate(contract.schema, contract);

    this.emit('contract:validated', {
      contractId: contract.id,
      valid: result.valid,
      timestamp: new Date(),
    });

    return result;
  }

  /**
   * Register a new contract
   */
  async registerContract(contract: Contract): Promise<string> {
    this.ensureInitialized();

    // Validate contract
    const validationResult = await this.validateContract(contract);
    if (!validationResult.valid) {
      throw new Error(`Contract validation failed: ${JSON.stringify(validationResult.errors)}`);
    }

    // Check version
    const versionValid = await this.versionManager.validateVersion(contract.version);
    if (!versionValid) {
      throw new Error(`Invalid contract version: ${contract.version}`);
    }

    // Add timestamps
    const now = new Date();
    const newContract = {
      ...contract,
      createdAt: contract.createdAt || now,
      updatedAt: contract.updatedAt || now,
    };

    // Save to database
    const contractId = await this.database.saveContract(newContract);

    // Cache the contract
    if (this.cacheEnabled) {
      await this.cache.set(contractId, newContract);
    }

    this.emit('contract:registered', {
      contractId,
      name: newContract.name,
      version: newContract.version,
      timestamp: new Date(),
    });

    this.log('info', `Contract registered: ${contractId}`);
    return contractId;
  }

  /**
   * Get a contract by ID
   */
  async getContract(contractId: string): Promise<Contract | null> {
    this.ensureInitialized();

    // Try cache first
    if (this.cacheEnabled) {
      const cached = await this.cache.get(contractId);
      if (cached) {
        this.log('debug', `Contract cache hit: ${contractId}`);
        return cached;
      }
      this.log('debug', `Contract cache miss: ${contractId}`);
    }

    // Fetch from database
    const contract = await this.database.getContract(contractId);

    // Update cache
    if (contract && this.cacheEnabled) {
      await this.cache.set(contractId, contract);
    }

    return contract;
  }

  /**
   * Get all contracts
   */
  async getAllContracts(limit?: number, offset?: number): Promise<Contract[]> {
    this.ensureInitialized();
    return this.database.getAllContracts(limit, offset);
  }

  /**
   * Update an existing contract
   */
  async updateContract(contractId: string, updates: Partial<Contract>): Promise<void> {
    this.ensureInitialized();

    const existing = await this.getContract(contractId);
    if (!existing) {
      throw new Error(`Contract not found: ${contractId}`);
    }

    // Validate version if provided
    if (updates.version) {
      const versionValid = await this.versionManager.validateVersion(updates.version);
      if (!versionValid) {
        throw new Error(`Invalid contract version: ${updates.version}`);
      }
    }

    const updated = { ...existing, ...updates, updatedAt: new Date() };

    // Validate updated contract
    const validationResult = await this.validateContract(updated);
    if (!validationResult.valid) {
      throw new Error(
        `Updated contract validation failed: ${JSON.stringify(validationResult.errors)}`
      );
    }

    // Update in database
    await this.database.updateContract(contractId, updated);

    // Invalidate cache
    if (this.cacheEnabled) {
      await this.cache.invalidate(contractId);
    }

    this.emit('contract:updated', {
      contractId,
      timestamp: new Date(),
    });

    this.log('info', `Contract updated: ${contractId}`);
  }

  /**
   * Delete a contract
   */
  async deleteContract(contractId: string): Promise<void> {
    this.ensureInitialized();

    // Delete from database
    await this.database.deleteContract(contractId);

    // Remove from cache
    if (this.cacheEnabled) {
      await this.cache.delete(contractId);
    }

    this.emit('contract:deleted', {
      contractId,
      timestamp: new Date(),
    });

    this.log('info', `Contract deleted: ${contractId}`);
  }

  /**
   * Get contract history
   */
  async getContractHistory(contractId: string, limit?: number) {
    this.ensureInitialized();
    return this.database.getContractHistory(contractId, limit);
  }

  /**
   * Search contracts by name
   */
  async searchByName(name: string, limit?: number): Promise<Contract[]> {
    this.ensureInitialized();
    return this.database.searchByName(name, limit);
  }

  /**
   * Get service health status
   */
  async getHealth(): Promise<{
    status: 'healthy' | 'unhealthy';
    uptime: number;
    components: {
      database: boolean;
      cache: boolean;
    };
    stats: any;
  }> {
    const dbHealthy = await this.database.healthCheck();
    const cacheHealthy = this.cacheEnabled ? await this.cache.healthCheck() : true;

    const [dbStats, cacheStats] = await Promise.all([
      this.database.getStats(),
      this.cacheEnabled ? this.cache.getStats() : Promise.resolve(null),
    ]);

    return {
      status: this.initialized && dbHealthy && cacheHealthy ? 'healthy' : 'unhealthy',
      uptime: process.uptime(),
      components: {
        database: dbHealthy,
        cache: cacheHealthy,
      },
      stats: {
        database: dbStats,
        cache: cacheStats,
        memoryUsage: process.memoryUsage(),
      },
    };
  }

  private setupEventHandlers(): void {
    this.on('error', error => {
      this.log('error', `Service error: ${error.message}`);
    });
  }

  private ensureInitialized(): void {
    if (!this.initialized) {
      throw new Error('Service not initialized. Call initialize() first.');
    }
  }

  private log(level: string, message: string): void {
    const levels = { debug: 0, info: 1, warn: 2, error: 3 };
    const configLevel = levels[this.config.logLevel || 'info'];
    const messageLevel = levels[level] || 0;

    if (messageLevel >= configLevel) {
      console.log(`[${new Date().toISOString()}] [${level.toUpperCase()}] ${message}`);
    }
  }
}

export { Database, DatabaseConfig } from './database';
export { Cache, CacheConfig } from './cache';
