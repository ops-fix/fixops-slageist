/**
 * Schema Registry
 *
 * In-memory storage for contract schemas.
 * Provides CRUD operations for contract management.
 */

import { Contract } from './index';
import { randomUUID } from 'crypto';

/**
 * SchemaRegistry class
 *
 * Manages contracts in memory with LRU eviction policy
 * when capacity is exceeded.
 */
export class SchemaRegistry {
  private contracts: Map<string, Contract>;
  private maxSize: number;
  private accessOrder: string[]; // For LRU tracking

  constructor(maxSize: number = 1000) {
    this.contracts = new Map();
    this.maxSize = maxSize;
    this.accessOrder = [];
  }

  /**
   * Initialize the registry
   */
  async initialize(): Promise<void> {
    // Nothing to initialize for in-memory storage
    // This method exists for interface compatibility with L2/L3
  }

  /**
   * Register a new contract
   *
   * @param contract - Contract to register
   * @returns Generated contract ID
   */
  async register(contract: Contract): Promise<string> {
    const id = contract.id || this.generateId();
    const now = new Date();

    const newContract: Contract = {
      ...contract,
      id,
      createdAt: contract.createdAt || now,
      updatedAt: contract.updatedAt || now,
    };

    // Check capacity and evict LRU if needed
    if (this.contracts.size >= this.maxSize && !this.contracts.has(id)) {
      this.evictLRU();
    }

    this.contracts.set(id, newContract);
    this.updateAccessOrder(id);

    return id;
  }

  /**
   * Get a contract by ID
   *
   * @param id - Contract ID
   * @returns Contract or null if not found
   */
  async get(id: string): Promise<Contract | null> {
    const contract = this.contracts.get(id);

    if (contract) {
      this.updateAccessOrder(id);
      return { ...contract }; // Return a copy
    }

    return null;
  }

  /**
   * Get all contracts
   *
   * @returns Array of all contracts
   */
  async getAll(): Promise<Contract[]> {
    return Array.from(this.contracts.values()).map(c => ({ ...c }));
  }

  /**
   * Update an existing contract
   *
   * @param id - Contract ID
   * @param updates - Partial contract updates
   */
  async update(id: string, updates: Partial<Contract>): Promise<void> {
    const existing = this.contracts.get(id);

    if (!existing) {
      throw new Error(`Contract not found: ${id}`);
    }

    const updated: Contract = {
      ...existing,
      ...updates,
      id, // Prevent ID changes
      updatedAt: new Date(),
    };

    this.contracts.set(id, updated);
    this.updateAccessOrder(id);
  }

  /**
   * Delete a contract
   *
   * @param id - Contract ID
   */
  async delete(id: string): Promise<void> {
    const deleted = this.contracts.delete(id);

    if (!deleted) {
      throw new Error(`Contract not found: ${id}`);
    }

    // Remove from access order
    this.accessOrder = this.accessOrder.filter(item => item !== id);
  }

  /**
   * Search contracts by name
   *
   * @param name - Contract name (supports partial matching)
   * @returns Array of matching contracts
   */
  async searchByName(name: string): Promise<Contract[]> {
    const searchTerm = name.toLowerCase();
    const results: Contract[] = [];

    for (const contract of this.contracts.values()) {
      if (contract.name.toLowerCase().includes(searchTerm)) {
        results.push({ ...contract });
      }
    }

    return results;
  }

  /**
   * Search contracts by version
   *
   * @param version - Contract version
   * @returns Array of matching contracts
   */
  async searchByVersion(version: string): Promise<Contract[]> {
    const results: Contract[] = [];

    for (const contract of this.contracts.values()) {
      if (contract.version === version) {
        results.push({ ...contract });
      }
    }

    return results;
  }

  /**
   * Get registry statistics
   */
  async getStats(): Promise<{
    totalContracts: number;
    maxCapacity: number;
    utilizationPercent: number;
  }> {
    const totalContracts = this.contracts.size;

    return {
      totalContracts,
      maxCapacity: this.maxSize,
      utilizationPercent: (totalContracts / this.maxSize) * 100,
    };
  }

  /**
   * Clear all contracts
   */
  async clear(): Promise<void> {
    this.contracts.clear();
    this.accessOrder = [];
  }

  /**
   * Generate a unique contract ID
   */
  private generateId(): string {
    return randomUUID();
  }

  /**
   * Update access order for LRU tracking
   */
  private updateAccessOrder(id: string): void {
    // Remove existing entry
    this.accessOrder = this.accessOrder.filter(item => item !== id);
    // Add to end (most recently used)
    this.accessOrder.push(id);
  }

  /**
   * Evict least recently used contract
   */
  private evictLRU(): void {
    if (this.accessOrder.length > 0) {
      const lruId = this.accessOrder[0];
      this.contracts.delete(lruId);
      this.accessOrder.shift();
    }
  }

  /**
   * Check if a contract exists
   */
  async exists(id: string): Promise<boolean> {
    return this.contracts.has(id);
  }

  /**
   * Get contracts by metadata filter
   */
  async getByMetadata(key: string, value: any): Promise<Contract[]> {
    const results: Contract[] = [];

    for (const contract of this.contracts.values()) {
      if (contract.metadata && contract.metadata[key] === value) {
        results.push({ ...contract });
      }
    }

    return results;
  }
}
