/**
 * HTTP Server
 *
 * RESTful API server for contract management.
 * Provides endpoints for CRUD operations.
 */

import express, { Express, Request, Response, NextFunction } from 'express';
import { Server as HttpServer } from 'http';
import { ContractsL1, Contract } from './index';

/**
 * Server class
 *
 * Express-based HTTP server providing REST API
 * for contract management operations.
 */
export class Server {
  private app: Express;
  private server: HttpServer | null = null;
  private service: ContractsL1;
  private port: number;

  constructor(service: ContractsL1, port: number = 3000) {
    this.service = service;
    this.port = port;
    this.app = express();
    this.setupMiddleware();
    this.setupRoutes();
    this.setupErrorHandlers();
  }

  /**
   * Start the HTTP server
   */
  async start(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.server = this.app.listen(this.port, () => {
          console.log(`[SERVER] Listening on port ${this.port}`);
          resolve();
        });

        this.server.on('error', (error) => {
          console.error('[SERVER] Server error:', error);
          reject(error);
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Stop the HTTP server
   */
  async stop(): Promise<void> {
    if (this.server) {
      return new Promise((resolve, reject) => {
        this.server!.close((error) => {
          if (error) {
            reject(error);
          } else {
            console.log('[SERVER] Server stopped');
            this.server = null;
            resolve();
          }
        });
      });
    }
  }

  /**
   * Setup Express middleware
   */
  private setupMiddleware(): void {
    // Body parsing
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true }));

    // CORS
    this.app.use((req, res, next) => {
      res.header('Access-Control-Allow-Origin', '*');
      res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');

      if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
      }

      next();
    });

    // Request logging
    this.app.use((req, res, next) => {
      console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
      next();
    });
  }

  /**
   * Setup API routes
   */
  private setupRoutes(): void {
    const router = express.Router();

    // Health check
    router.get('/health', async (req, res) => {
      try {
        const health = await this.service.getHealth();
        res.json(health);
      } catch (error) {
        res.status(500).json({
          error: 'Health check failed',
          message: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    });

    // Get all contracts
    router.get('/contracts', async (req, res) => {
      try {
        const contracts = await this.service.getAllContracts();
        res.json({
          contracts,
          count: contracts.length,
        });
      } catch (error) {
        res.status(500).json({
          error: 'Failed to retrieve contracts',
          message: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    });

    // Get contract by ID
    router.get('/contracts/:id', async (req, res) => {
      try {
        const contract = await this.service.getContract(req.params.id);

        if (!contract) {
          return res.status(404).json({
            error: 'Contract not found',
            contractId: req.params.id,
          });
        }

        res.json(contract);
      } catch (error) {
        res.status(500).json({
          error: 'Failed to retrieve contract',
          message: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    });

    // Create new contract
    router.post('/contracts', async (req, res) => {
      try {
        const contract: Contract = req.body;

        // Validate required fields
        if (!contract.name || !contract.version || !contract.schema) {
          return res.status(400).json({
            error: 'Missing required fields',
            required: ['name', 'version', 'schema'],
          });
        }

        const contractId = await this.service.registerContract(contract);
        const created = await this.service.getContract(contractId);

        res.status(201).json({
          message: 'Contract created successfully',
          contractId,
          contract: created,
        });
      } catch (error) {
        res.status(400).json({
          error: 'Failed to create contract',
          message: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    });

    // Update contract
    router.put('/contracts/:id', async (req, res) => {
      try {
        const contractId = req.params.id;
        const updates: Partial<Contract> = req.body;

        await this.service.updateContract(contractId, updates);
        const updated = await this.service.getContract(contractId);

        res.json({
          message: 'Contract updated successfully',
          contract: updated,
        });
      } catch (error) {
        const status = error instanceof Error && error.message.includes('not found') ? 404 : 400;
        res.status(status).json({
          error: 'Failed to update contract',
          message: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    });

    // Delete contract
    router.delete('/contracts/:id', async (req, res) => {
      try {
        await this.service.deleteContract(req.params.id);

        res.json({
          message: 'Contract deleted successfully',
          contractId: req.params.id,
        });
      } catch (error) {
        const status = error instanceof Error && error.message.includes('not found') ? 404 : 500;
        res.status(status).json({
          error: 'Failed to delete contract',
          message: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    });

    // Validate contract
    router.post('/contracts/validate', async (req, res) => {
      try {
        const contract: Contract = req.body;
        const result = await this.service.validateContract(contract);

        if (result.valid) {
          res.json({
            valid: true,
            message: 'Contract is valid',
          });
        } else {
          res.status(400).json({
            valid: false,
            errors: result.errors,
          });
        }
      } catch (error) {
        res.status(500).json({
          error: 'Validation failed',
          message: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    });

    // Mount router with /api prefix
    this.app.use('/api', router);

    // Root endpoint
    this.app.get('/', (req, res) => {
      res.json({
        service: 'contracts-L1',
        version: '1.0.0',
        status: 'running',
        endpoints: {
          health: 'GET /api/health',
          contracts: {
            list: 'GET /api/contracts',
            get: 'GET /api/contracts/:id',
            create: 'POST /api/contracts',
            update: 'PUT /api/contracts/:id',
            delete: 'DELETE /api/contracts/:id',
            validate: 'POST /api/contracts/validate',
          },
        },
      });
    });
  }

  /**
   * Setup error handlers
   */
  private setupErrorHandlers(): void {
    // 404 handler
    this.app.use((req, res) => {
      res.status(404).json({
        error: 'Not found',
        path: req.path,
      });
    });

    // Global error handler
    this.app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
      console.error('[SERVER] Error:', error);

      res.status(500).json({
        error: 'Internal server error',
        message: error.message,
      });
    });
  }

  /**
   * Get the Express app instance
   */
  getApp(): Express {
    return this.app;
  }
}
