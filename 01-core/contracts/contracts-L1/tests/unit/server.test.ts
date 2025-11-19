/**
 * Server Tests
 */

import request from 'supertest';
import { ContractsL1 } from '../../src/index';
import { Server } from '../../src/server';
import { createMockContract } from './setup';

describe('Server', () => {
  let service: ContractsL1;
  let server: Server;

  beforeEach(async () => {
    service = new ContractsL1({ port: 0, logLevel: 'error' }); // Port 0 for random port
    await service.initialize();
  });

  afterEach(async () => {
    if (service) {
      await service.shutdown();
    }
  });

  describe('Server Lifecycle', () => {
    it('should start server successfully', async () => {
      await expect(service.start()).resolves.not.toThrow();
    });

    it('should stop server successfully', async () => {
      await service.start();
      await expect(service.shutdown()).resolves.not.toThrow();
    });
  });

  describe('Health Endpoint', () => {
    it('should return health status', async () => {
      await service.start();
      const app = (service as any).server.getApp();

      const response = await request(app).get('/api/health');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('uptime');
      expect(response.body).toHaveProperty('contractCount');
    });
  });

  describe('Root Endpoint', () => {
    it('should return service information', async () => {
      await service.start();
      const app = (service as any).server.getApp();

      const response = await request(app).get('/');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('service', 'contracts-L1');
      expect(response.body).toHaveProperty('version');
      expect(response.body).toHaveProperty('endpoints');
    });
  });

  describe('Contract CRUD Operations', () => {
    beforeEach(async () => {
      await service.start();
    });

    it('should create a new contract', async () => {
      const app = (service as any).server.getApp();
      const contract = createMockContract();

      const response = await request(app)
        .post('/api/contracts')
        .send(contract);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('contractId');
      expect(response.body).toHaveProperty('message');
      expect(response.body.contract).toHaveProperty('id');
    });

    it('should reject contract with missing required fields', async () => {
      const app = (service as any).server.getApp();
      const invalidContract = { name: 'test' }; // Missing version and schema

      const response = await request(app)
        .post('/api/contracts')
        .send(invalidContract);

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    it('should get all contracts', async () => {
      const app = (service as any).server.getApp();

      const response = await request(app).get('/api/contracts');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('contracts');
      expect(response.body).toHaveProperty('count');
      expect(Array.isArray(response.body.contracts)).toBe(true);
    });

    it('should get contract by ID', async () => {
      const app = (service as any).server.getApp();
      const contract = createMockContract();
      const contractId = await service.registerContract(contract);

      const response = await request(app).get(`/api/contracts/${contractId}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id', contractId);
      expect(response.body).toHaveProperty('name', contract.name);
    });

    it('should return 404 for non-existent contract', async () => {
      const app = (service as any).server.getApp();

      const response = await request(app).get('/api/contracts/non-existent');

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });

    it('should update existing contract', async () => {
      const app = (service as any).server.getApp();
      const contract = createMockContract({ name: 'original' });
      const contractId = await service.registerContract(contract);

      const response = await request(app)
        .put(`/api/contracts/${contractId}`)
        .send({ name: 'updated' });

      expect(response.status).toBe(200);
      expect(response.body.contract).toHaveProperty('name', 'updated');
    });

    it('should return 404 when updating non-existent contract', async () => {
      const app = (service as any).server.getApp();

      const response = await request(app)
        .put('/api/contracts/non-existent')
        .send({ name: 'updated' });

      expect(response.status).toBe(404);
    });

    it('should delete existing contract', async () => {
      const app = (service as any).server.getApp();
      const contract = createMockContract();
      const contractId = await service.registerContract(contract);

      const response = await request(app).delete(`/api/contracts/${contractId}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('contractId', contractId);

      // Verify deletion
      const getResponse = await request(app).get(`/api/contracts/${contractId}`);
      expect(getResponse.status).toBe(404);
    });

    it('should return 404 when deleting non-existent contract', async () => {
      const app = (service as any).server.getApp();

      const response = await request(app).delete('/api/contracts/non-existent');

      expect(response.status).toBe(404);
    });
  });

  describe('Contract Validation Endpoint', () => {
    beforeEach(async () => {
      await service.start();
    });

    it('should validate valid contract', async () => {
      const app = (service as any).server.getApp();
      const contract = createMockContract();

      const response = await request(app)
        .post('/api/contracts/validate')
        .send(contract);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('valid', true);
    });

    it('should reject invalid contract', async () => {
      const app = (service as any).server.getApp();
      const invalidContract = createMockContract({ version: 'invalid' });

      const response = await request(app)
        .post('/api/contracts/validate')
        .send(invalidContract);

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('valid', false);
      expect(response.body).toHaveProperty('errors');
    });
  });

  describe('CORS', () => {
    it('should include CORS headers', async () => {
      await service.start();
      const app = (service as any).server.getApp();

      const response = await request(app).get('/api/health');

      expect(response.headers).toHaveProperty('access-control-allow-origin', '*');
    });

    it('should handle OPTIONS requests', async () => {
      await service.start();
      const app = (service as any).server.getApp();

      const response = await request(app).options('/api/contracts');

      expect(response.status).toBe(200);
    });
  });

  describe('Error Handling', () => {
    it('should return 404 for unknown routes', async () => {
      await service.start();
      const app = (service as any).server.getApp();

      const response = await request(app).get('/unknown-route');

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });

    it('should handle large payloads', async () => {
      await service.start();
      const app = (service as any).server.getApp();

      const largeContract = createMockContract({
        metadata: {
          largeData: 'x'.repeat(5 * 1024 * 1024), // 5MB
        },
      });

      const response = await request(app)
        .post('/api/contracts')
        .send(largeContract);

      expect(response.status).toBe(201);
    });
  });

  describe('Request Logging', () => {
    it('should log incoming requests', async () => {
      await service.start();
      const app = (service as any).server.getApp();

      // Just verify that requests don't throw errors
      // Actual logging is tested through console capture
      const response = await request(app).get('/api/health');
      expect(response.status).toBe(200);
    });
  });
});
