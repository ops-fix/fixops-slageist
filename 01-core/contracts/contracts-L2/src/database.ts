/**
 * Database Layer - PostgreSQL Integration
 *
 * Provides persistent storage for contracts with connection pooling,
 * transaction support, and contract history tracking.
 */

import { Pool, PoolClient, QueryResult } from 'pg';
import { Contract } from './index';

export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  maxConnections?: number;
  idleTimeoutMs?: number;
  connectionTimeoutMs?: number;
}

export interface ContractHistory {
  id: string;
  contractId: string;
  version: string;
  changes: any;
  changedBy?: string;
  changedAt: Date;
}

/**
 * Database class
 *
 * Manages PostgreSQL connection pool and provides CRUD operations
 * with contract history tracking.
 */
export class Database {
  private pool: Pool;
  private connected: boolean = false;

  constructor(private config: DatabaseConfig) {
    this.pool = new Pool({
      host: config.host,
      port: config.port,
      database: config.database,
      user: config.user,
      password: config.password,
      max: config.maxConnections || 20,
      idleTimeoutMillis: config.idleTimeoutMs || 30000,
      connectionTimeoutMillis: config.connectionTimeoutMs || 2000,
    });

    this.setupEventHandlers();
  }

  /**
   * Initialize database connection and create tables
   */
  async initialize(): Promise<void> {
    try {
      // Test connection
      const client = await this.pool.connect();
      await client.query('SELECT NOW()');
      client.release();

      // Create tables if not exist
      await this.createTables();

      this.connected = true;
      console.log('[DATABASE] Connected successfully');
    } catch (error) {
      console.error('[DATABASE] Initialization failed:', error);
      throw error;
    }
  }

  /**
   * Shutdown database connections
   */
  async shutdown(): Promise<void> {
    await this.pool.end();
    this.connected = false;
    console.log('[DATABASE] Connection pool closed');
  }

  /**
   * Save a contract to database
   */
  async saveContract(contract: Contract): Promise<string> {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      const query = `
        INSERT INTO contracts (id, name, version, schema, metadata, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          version = EXCLUDED.version,
          schema = EXCLUDED.schema,
          metadata = EXCLUDED.metadata,
          updated_at = EXCLUDED.updated_at
        RETURNING id
      `;

      const values = [
        contract.id,
        contract.name,
        contract.version,
        JSON.stringify(contract.schema),
        JSON.stringify(contract.metadata || {}),
        contract.createdAt,
        contract.updatedAt,
      ];

      const result = await client.query(query, values);

      // Record history
      await this.recordHistory(client, contract.id, contract, 'save');

      await client.query('COMMIT');

      return result.rows[0].id;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get a contract by ID
   */
  async getContract(id: string): Promise<Contract | null> {
    const query = 'SELECT * FROM contracts WHERE id = $1';
    const result = await this.pool.query(query, [id]);

    if (result.rows.length === 0) {
      return null;
    }

    return this.rowToContract(result.rows[0]);
  }

  /**
   * Get all contracts
   */
  async getAllContracts(limit: number = 100, offset: number = 0): Promise<Contract[]> {
    const query = 'SELECT * FROM contracts ORDER BY created_at DESC LIMIT $1 OFFSET $2';
    const result = await this.pool.query(query, [limit, offset]);

    return result.rows.map(row => this.rowToContract(row));
  }

  /**
   * Update a contract
   */
  async updateContract(id: string, updates: Partial<Contract>): Promise<void> {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      const fields: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (updates.name !== undefined) {
        fields.push(`name = $${paramIndex++}`);
        values.push(updates.name);
      }
      if (updates.version !== undefined) {
        fields.push(`version = $${paramIndex++}`);
        values.push(updates.version);
      }
      if (updates.schema !== undefined) {
        fields.push(`schema = $${paramIndex++}`);
        values.push(JSON.stringify(updates.schema));
      }
      if (updates.metadata !== undefined) {
        fields.push(`metadata = $${paramIndex++}`);
        values.push(JSON.stringify(updates.metadata));
      }

      fields.push(`updated_at = $${paramIndex++}`);
      values.push(new Date());

      values.push(id);

      const query = `UPDATE contracts SET ${fields.join(', ')} WHERE id = $${paramIndex}`;
      await client.query(query, values);

      // Record history
      await this.recordHistory(client, id, updates, 'update');

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Delete a contract
   */
  async deleteContract(id: string): Promise<void> {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      // Record history before deletion
      const contract = await this.getContract(id);
      if (contract) {
        await this.recordHistory(client, id, contract, 'delete');
      }

      const query = 'DELETE FROM contracts WHERE id = $1';
      const result = await client.query(query, [id]);

      if (result.rowCount === 0) {
        throw new Error(`Contract not found: ${id}`);
      }

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get contract history
   */
  async getContractHistory(contractId: string, limit: number = 50): Promise<ContractHistory[]> {
    const query = `
      SELECT * FROM contract_history
      WHERE contract_id = $1
      ORDER BY changed_at DESC
      LIMIT $2
    `;
    const result = await this.pool.query(query, [contractId, limit]);

    return result.rows.map(row => ({
      id: row.id,
      contractId: row.contract_id,
      version: row.version,
      changes: JSON.parse(row.changes),
      changedBy: row.changed_by,
      changedAt: row.changed_at,
    }));
  }

  /**
   * Search contracts by name
   */
  async searchByName(name: string, limit: number = 50): Promise<Contract[]> {
    const query = 'SELECT * FROM contracts WHERE name ILIKE $1 LIMIT $2';
    const result = await this.pool.query(query, [`%${name}%`, limit]);

    return result.rows.map(row => this.rowToContract(row));
  }

  /**
   * Get database statistics
   */
  async getStats(): Promise<{
    totalContracts: number;
    totalHistory: number;
    databaseSize: string;
  }> {
    const contractsResult = await this.pool.query('SELECT COUNT(*) FROM contracts');
    const historyResult = await this.pool.query('SELECT COUNT(*) FROM contract_history');
    const sizeResult = await this.pool.query(`
      SELECT pg_size_pretty(pg_database_size(current_database())) as size
    `);

    return {
      totalContracts: parseInt(contractsResult.rows[0].count, 10),
      totalHistory: parseInt(historyResult.rows[0].count, 10),
      databaseSize: sizeResult.rows[0].size,
    };
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<boolean> {
    try {
      await this.pool.query('SELECT 1');
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Create database tables
   */
  private async createTables(): Promise<void> {
    const createContractsTable = `
      CREATE TABLE IF NOT EXISTS contracts (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(500) NOT NULL,
        version VARCHAR(50) NOT NULL,
        schema JSONB NOT NULL,
        metadata JSONB DEFAULT '{}',
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_contracts_name ON contracts(name);
      CREATE INDEX IF NOT EXISTS idx_contracts_version ON contracts(version);
      CREATE INDEX IF NOT EXISTS idx_contracts_created_at ON contracts(created_at);
    `;

    const createHistoryTable = `
      CREATE TABLE IF NOT EXISTS contract_history (
        id SERIAL PRIMARY KEY,
        contract_id VARCHAR(255) NOT NULL,
        version VARCHAR(50) NOT NULL,
        action VARCHAR(50) NOT NULL,
        changes JSONB NOT NULL,
        changed_by VARCHAR(255),
        changed_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_history_contract_id ON contract_history(contract_id);
      CREATE INDEX IF NOT EXISTS idx_history_changed_at ON contract_history(changed_at);
    `;

    await this.pool.query(createContractsTable);
    await this.pool.query(createHistoryTable);
  }

  /**
   * Record contract history
   */
  private async recordHistory(
    client: PoolClient,
    contractId: string,
    changes: any,
    action: string
  ): Promise<void> {
    const query = `
      INSERT INTO contract_history (contract_id, version, action, changes, changed_at)
      VALUES ($1, $2, $3, $4, NOW())
    `;

    const version = changes.version || '0.0.0';

    await client.query(query, [
      contractId,
      version,
      action,
      JSON.stringify(changes),
    ]);
  }

  /**
   * Convert database row to Contract object
   */
  private rowToContract(row: any): Contract {
    return {
      id: row.id,
      name: row.name,
      version: row.version,
      schema: typeof row.schema === 'string' ? JSON.parse(row.schema) : row.schema,
      metadata: typeof row.metadata === 'string' ? JSON.parse(row.metadata) : row.metadata,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  /**
   * Setup event handlers
   */
  private setupEventHandlers(): void {
    this.pool.on('error', (err) => {
      console.error('[DATABASE] Pool error:', err);
    });

    this.pool.on('connect', () => {
      console.log('[DATABASE] Client connected');
    });

    this.pool.on('remove', () => {
      console.log('[DATABASE] Client removed');
    });
  }
}
