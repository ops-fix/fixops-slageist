/**
 * ContractsL1 Service Tests
 */

import { ContractsL1 } from '../../src/index';
import { createMockContract, waitFor, sleep } from './setup';

describe('ContractsL1 Service', () => {
  let service: ContractsL1;

  beforeEach(async () => {
    service = new ContractsL1({ logLevel: 'error' });
    await service.initialize();
  });

  afterEach(async () => {
    if (service) {
      await service.shutdown();
    }
  });

  describe('Initialization', () => {
    it('should initialize successfully', async () => {
      const newService = new ContractsL1();
      await expect(newService.initialize()).resolves.not.toThrow();
      await newService.shutdown();
    });

    it('should throw error if initialized twice', async () => {
      await expect(service.initialize()).rejects.toThrow('already initialized');
    });

    it('should emit initialized event', async () => {
      const newService = new ContractsL1();
      const eventPromise = new Promise(resolve => newService.once('initialized', resolve));

      await newService.initialize();
      await expect(eventPromise).resolves.toBeDefined();
      await newService.shutdown();
    });
  });

  describe('Contract Registration', () => {
    it('should register a valid contract', async () => {
      const contract = createMockContract();
      const contractId = await service.registerContract(contract);

      expect(contractId).toBeDefined();
      expect(typeof contractId).toBe('string');
    });

    it('should emit contract:registered event', async () => {
      const contract = createMockContract();
      const eventPromise = new Promise(resolve =>
        service.once('contract:registered', resolve)
      );

      await service.registerContract(contract);

      const event: any = await eventPromise;
      expect(event).toHaveProperty('contractId');
      expect(event).toHaveProperty('name', contract.name);
      expect(event).toHaveProperty('version', contract.version);
    });

    it('should reject invalid contract version', async () => {
      const contract = createMockContract({ version: 'invalid' });
      await expect(service.registerContract(contract)).rejects.toThrow('Invalid contract version');
    });

    it('should set createdAt and updatedAt timestamps', async () => {
      const contract = createMockContract();
      const contractId = await service.registerContract(contract);

      const stored = await service.getContract(contractId);
      expect(stored).toHaveProperty('createdAt');
      expect(stored).toHaveProperty('updatedAt');
      expect(stored!.createdAt).toBeInstanceOf(Date);
      expect(stored!.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('Contract Retrieval', () => {
    it('should retrieve registered contract by ID', async () => {
      const contract = createMockContract();
      const contractId = await service.registerContract(contract);

      const retrieved = await service.getContract(contractId);
      expect(retrieved).not.toBeNull();
      expect(retrieved!.id).toBe(contractId);
      expect(retrieved!.name).toBe(contract.name);
    });

    it('should return null for non-existent contract', async () => {
      const retrieved = await service.getContract('non-existent-id');
      expect(retrieved).toBeNull();
    });

    it('should retrieve all contracts', async () => {
      const contract1 = createMockContract({ name: 'contract-1' });
      const contract2 = createMockContract({ name: 'contract-2' });

      await service.registerContract(contract1);
      await service.registerContract(contract2);

      const allContracts = await service.getAllContracts();
      expect(allContracts.length).toBeGreaterThanOrEqual(2);

      const names = allContracts.map(c => c.name);
      expect(names).toContain('contract-1');
      expect(names).toContain('contract-2');
    });
  });

  describe('Contract Update', () => {
    it('should update existing contract', async () => {
      const contract = createMockContract({ name: 'original-name' });
      const contractId = await service.registerContract(contract);

      await service.updateContract(contractId, { name: 'updated-name' });

      const updated = await service.getContract(contractId);
      expect(updated!.name).toBe('updated-name');
    });

    it('should update updatedAt timestamp', async () => {
      const contract = createMockContract();
      const contractId = await service.registerContract(contract);

      const original = await service.getContract(contractId);
      const originalTimestamp = original!.updatedAt;

      await sleep(10); // Ensure time difference

      await service.updateContract(contractId, { name: 'new-name' });

      const updated = await service.getContract(contractId);
      expect(updated!.updatedAt.getTime()).toBeGreaterThan(originalTimestamp.getTime());
    });

    it('should emit contract:updated event', async () => {
      const contract = createMockContract();
      const contractId = await service.registerContract(contract);

      const eventPromise = new Promise(resolve =>
        service.once('contract:updated', resolve)
      );

      await service.updateContract(contractId, { name: 'new-name' });

      const event: any = await eventPromise;
      expect(event).toHaveProperty('contractId', contractId);
    });

    it('should throw error for non-existent contract', async () => {
      await expect(
        service.updateContract('non-existent', { name: 'new-name' })
      ).rejects.toThrow('not found');
    });

    it('should validate updated contract', async () => {
      const contract = createMockContract();
      const contractId = await service.registerContract(contract);

      // Try to update with invalid version
      await expect(
        service.updateContract(contractId, { version: 'invalid-version' })
      ).rejects.toThrow();
    });
  });

  describe('Contract Deletion', () => {
    it('should delete existing contract', async () => {
      const contract = createMockContract();
      const contractId = await service.registerContract(contract);

      await service.deleteContract(contractId);

      const retrieved = await service.getContract(contractId);
      expect(retrieved).toBeNull();
    });

    it('should emit contract:deleted event', async () => {
      const contract = createMockContract();
      const contractId = await service.registerContract(contract);

      const eventPromise = new Promise(resolve =>
        service.once('contract:deleted', resolve)
      );

      await service.deleteContract(contractId);

      const event: any = await eventPromise;
      expect(event).toHaveProperty('contractId', contractId);
    });

    it('should throw error for non-existent contract', async () => {
      await expect(service.deleteContract('non-existent')).rejects.toThrow('not found');
    });
  });

  describe('Contract Validation', () => {
    it('should validate contract with valid schema', async () => {
      const contract = createMockContract();
      const result = await service.validateContract(contract);

      expect(result.valid).toBe(true);
      expect(result.errors).toBeUndefined();
    });

    it('should emit contract:validated event', async () => {
      const contract = createMockContract();

      const eventPromise = new Promise(resolve =>
        service.once('contract:validated', resolve)
      );

      await service.validateContract(contract);

      const event: any = await eventPromise;
      expect(event).toHaveProperty('contractId', contract.id);
      expect(event).toHaveProperty('valid');
    });
  });

  describe('Health Check', () => {
    it('should return healthy status when initialized', async () => {
      const health = await service.getHealth();

      expect(health.status).toBe('healthy');
      expect(health.uptime).toBeGreaterThan(0);
      expect(health.contractCount).toBeGreaterThanOrEqual(0);
      expect(health.memoryUsage).toBeDefined();
    });

    it('should include contract count in health check', async () => {
      const contract1 = createMockContract();
      const contract2 = createMockContract();

      await service.registerContract(contract1);
      await service.registerContract(contract2);

      const health = await service.getHealth();
      expect(health.contractCount).toBeGreaterThanOrEqual(2);
    });
  });

  describe('Service Lifecycle', () => {
    it('should start and stop server', async () => {
      const newService = new ContractsL1({ port: 3001 });
      await newService.initialize();

      await expect(newService.start()).resolves.not.toThrow();
      await expect(newService.shutdown()).resolves.not.toThrow();
    });

    it('should emit started event', async () => {
      const newService = new ContractsL1({ port: 3002 });
      await newService.initialize();

      const eventPromise = new Promise(resolve =>
        newService.once('started', resolve)
      );

      await newService.start();
      await expect(eventPromise).resolves.toBeDefined();
      await newService.shutdown();
    });

    it('should emit shutdown event', async () => {
      const newService = new ContractsL1({ port: 3003 });
      await newService.initialize();

      const eventPromise = new Promise(resolve =>
        newService.once('shutdown', resolve)
      );

      await newService.shutdown();
      await expect(eventPromise).resolves.toBeDefined();
    });

    it('should throw error if started before initialization', async () => {
      const newService = new ContractsL1();
      await expect(newService.start()).rejects.toThrow('must be initialized');
    });
  });

  describe('Error Handling', () => {
    it('should throw error for operations before initialization', async () => {
      const newService = new ContractsL1();
      const contract = createMockContract();

      await expect(newService.registerContract(contract)).rejects.toThrow('not initialized');
    });
  });
});
