/**
 * contracts-L1: Standalone Contract Management Service
 *
 * L1 Implementation - Minimal viable functionality with:
 * - JSON Schema validation using Ajv
 * - In-memory contract registry
 * - Version management
 * - RESTful API
 * - Event-driven architecture
 *
 * This is a standalone service that can run without external dependencies.
 * Suitable for development, testing, and low-traffic production scenarios.
 */

import { EventEmitter } from 'events';
import { ContractValidator } from './validator';
import { SchemaRegistry } from './schema-registry';
import { ContractVersion } from './version';
import { Server } from './server';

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

export interface ContractsL1Config {
  port?: number;
  logLevel?: 'debug' | 'info' | 'warn' | 'error';
  maxContractsInMemory?: number;
}

/**
 * Main ContractsL1 service class
 *
 * Provides contract validation, registration, and version management
 * using in-memory storage.
 */
export class ContractsL1 extends EventEmitter {
  private validator: ContractValidator;
  private registry: SchemaRegistry;
  private versionManager: ContractVersion;
  private server: Server;
  private config: ContractsL1Config;
  private initialized: boolean = false;

  constructor(config: ContractsL1Config = {}) {
    super();
    this.config = {
      port: config.port || 3000,
      logLevel: config.logLevel || 'info',
      maxContractsInMemory: config.maxContractsInMemory || 1000,
    };

    this.validator = new ContractValidator();
    this.registry = new SchemaRegistry(this.config.maxContractsInMemory);
    this.versionManager = new ContractVersion();
    this.server = new Server(this, this.config.port);

    this.setupEventHandlers();
  }

  /**
   * Initialize the service
   * Must be called before using the service
   */
  async initialize(): Promise<void> {
    if (this.initialized) {
      throw new Error('ContractsL1 already initialized');
    }

    this.log('info', 'Initializing ContractsL1 service...');

    // Initialize components
    await this.validator.initialize();
    await this.registry.initialize();
    await this.versionManager.initialize();

    this.initialized = true;
    this.emit('initialized');
    this.log('info', 'ContractsL1 service initialized successfully');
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
    this.log('info', `ContractsL1 service started on port ${this.config.port}`);
  }

  /**
   * Stop the service gracefully
   */
  async shutdown(): Promise<void> {
    this.log('info', 'Shutting down ContractsL1 service...');

    await this.server.stop();
    await this.registry.clear();

    this.initialized = false;
    this.emit('shutdown');
    this.log('info', 'ContractsL1 service shutdown complete');
  }

  /**
   * Validate a contract against its schema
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

    // Check version compatibility
    const versionValid = await this.versionManager.validateVersion(contract.version);
    if (!versionValid) {
      throw new Error(`Invalid contract version: ${contract.version}`);
    }

    // Register in schema registry
    const contractId = await this.registry.register(contract);

    this.emit('contract:registered', {
      contractId,
      name: contract.name,
      version: contract.version,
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
    return this.registry.get(contractId);
  }

  /**
   * Get all contracts
   */
  async getAllContracts(): Promise<Contract[]> {
    this.ensureInitialized();
    return this.registry.getAll();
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

    // If version is being updated, validate it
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

    await this.registry.update(contractId, updated);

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

    const existing = await this.getContract(contractId);
    if (!existing) {
      throw new Error(`Contract not found: ${contractId}`);
    }

    await this.registry.delete(contractId);

    this.emit('contract:deleted', {
      contractId,
      timestamp: new Date(),
    });

    this.log('info', `Contract deleted: ${contractId}`);
  }

  /**
   * Get service health status
   */
  async getHealth(): Promise<{
    status: 'healthy' | 'unhealthy';
    uptime: number;
    contractCount: number;
    memoryUsage: NodeJS.MemoryUsage;
  }> {
    const contracts = await this.getAllContracts();

    return {
      status: this.initialized ? 'healthy' : 'unhealthy',
      uptime: process.uptime(),
      contractCount: contracts.length,
      memoryUsage: process.memoryUsage(),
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

// Export all types and classes
export { ContractValidator } from './validator';
export { SchemaRegistry } from './schema-registry';
export { ContractVersion } from './version';
export { Server } from './server';
