/**
 * SchemaRegistry Tests
 */

import { SchemaRegistry } from '../../src/schema-registry';
import { createMockContract, createMockContracts } from './setup';

describe('SchemaRegistry', () => {
  let registry: SchemaRegistry;

  beforeEach(async () => {
    registry = new SchemaRegistry(100); // Small size for testing
    await registry.initialize();
  });

  afterEach(async () => {
    await registry.clear();
  });

  describe('Initialization', () => {
    it('should initialize successfully', async () => {
      const newRegistry = new SchemaRegistry();
      await expect(newRegistry.initialize()).resolves.not.toThrow();
    });

    it('should start with empty registry', async () => {
      const contracts = await registry.getAll();
      expect(contracts).toHaveLength(0);
    });
  });

  describe('Contract Registration', () => {
    it('should register a contract', async () => {
      const contract = createMockContract();
      const id = await registry.register(contract);

      expect(id).toBeDefined();
      expect(typeof id).toBe('string');
    });

    it('should use provided ID if given', async () => {
      const contract = createMockContract({ id: 'custom-id' });
      const id = await registry.register(contract);

      expect(id).toBe('custom-id');
    });

    it('should generate ID if not provided', async () => {
      const contract = createMockContract();
      delete (contract as any).id;

      const id = await registry.register(contract);
      expect(id).toBeDefined();
      expect(id.length).toBeGreaterThan(0);
    });

    it('should set timestamps if not provided', async () => {
      const contract = createMockContract();
      delete (contract as any).createdAt;
      delete (contract as any).updatedAt;

      const id = await registry.register(contract);
      const stored = await registry.get(id);

      expect(stored!.createdAt).toBeInstanceOf(Date);
      expect(stored!.updatedAt).toBeInstanceOf(Date);
    });

    it('should preserve existing timestamps', async () => {
      const specificDate = new Date('2024-01-01');
      const contract = createMockContract({
        createdAt: specificDate,
        updatedAt: specificDate,
      });

      const id = await registry.register(contract);
      const stored = await registry.get(id);

      expect(stored!.createdAt).toEqual(specificDate);
      expect(stored!.updatedAt).toEqual(specificDate);
    });
  });

  describe('Contract Retrieval', () => {
    it('should retrieve registered contract', async () => {
      const contract = createMockContract({ name: 'test-contract' });
      const id = await registry.register(contract);

      const retrieved = await registry.get(id);
      expect(retrieved).not.toBeNull();
      expect(retrieved!.name).toBe('test-contract');
    });

    it('should return null for non-existent contract', async () => {
      const retrieved = await registry.get('non-existent');
      expect(retrieved).toBeNull();
    });

    it('should return a copy of the contract', async () => {
      const contract = createMockContract();
      const id = await registry.register(contract);

      const retrieved1 = await registry.get(id);
      const retrieved2 = await registry.get(id);

      // Should be equal but not the same reference
      expect(retrieved1).toEqual(retrieved2);
      expect(retrieved1).not.toBe(retrieved2);
    });

    it('should retrieve all contracts', async () => {
      const contracts = createMockContracts(5);

      for (const contract of contracts) {
        await registry.register(contract);
      }

      const all = await registry.getAll();
      expect(all.length).toBe(5);
    });
  });

  describe('Contract Update', () => {
    it('should update existing contract', async () => {
      const contract = createMockContract({ name: 'original' });
      const id = await registry.register(contract);

      await registry.update(id, { name: 'updated' });

      const updated = await registry.get(id);
      expect(updated!.name).toBe('updated');
    });

    it('should update updatedAt timestamp', async () => {
      const contract = createMockContract();
      const id = await registry.register(contract);

      const original = await registry.get(id);
      const originalTimestamp = original!.updatedAt.getTime();

      // Wait a bit to ensure timestamp difference
      await new Promise(resolve => setTimeout(resolve, 10));

      await registry.update(id, { name: 'updated' });

      const updated = await registry.get(id);
      expect(updated!.updatedAt.getTime()).toBeGreaterThan(originalTimestamp);
    });

    it('should not allow ID changes', async () => {
      const contract = createMockContract();
      const id = await registry.register(contract);

      await registry.update(id, { id: 'new-id' } as any);

      const updated = await registry.get(id);
      expect(updated!.id).toBe(id); // ID should not change
    });

    it('should throw error for non-existent contract', async () => {
      await expect(registry.update('non-existent', { name: 'updated' })).rejects.toThrow(
        'not found'
      );
    });

    it('should preserve non-updated fields', async () => {
      const contract = createMockContract({ name: 'original', version: '1.0.0' });
      const id = await registry.register(contract);

      await registry.update(id, { name: 'updated' });

      const updated = await registry.get(id);
      expect(updated!.name).toBe('updated');
      expect(updated!.version).toBe('1.0.0'); // Preserved
    });
  });

  describe('Contract Deletion', () => {
    it('should delete existing contract', async () => {
      const contract = createMockContract();
      const id = await registry.register(contract);

      await registry.delete(id);

      const retrieved = await registry.get(id);
      expect(retrieved).toBeNull();
    });

    it('should throw error for non-existent contract', async () => {
      await expect(registry.delete('non-existent')).rejects.toThrow('not found');
    });

    it('should reduce contract count after deletion', async () => {
      const contract1 = createMockContract();
      const contract2 = createMockContract();

      await registry.register(contract1);
      const id2 = await registry.register(contract2);

      let all = await registry.getAll();
      expect(all.length).toBe(2);

      await registry.delete(id2);

      all = await registry.getAll();
      expect(all.length).toBe(1);
    });
  });

  describe('Search Functionality', () => {
    beforeEach(async () => {
      await registry.register(createMockContract({ name: 'user-service', version: '1.0.0' }));
      await registry.register(createMockContract({ name: 'user-api', version: '1.0.0' }));
      await registry.register(createMockContract({ name: 'payment-service', version: '2.0.0' }));
    });

    it('should search by exact name', async () => {
      const results = await registry.searchByName('user-service');
      expect(results.length).toBe(1);
      expect(results[0].name).toBe('user-service');
    });

    it('should search by partial name', async () => {
      const results = await registry.searchByName('user');
      expect(results.length).toBe(2);

      const names = results.map(r => r.name);
      expect(names).toContain('user-service');
      expect(names).toContain('user-api');
    });

    it('should be case-insensitive', async () => {
      const results = await registry.searchByName('USER');
      expect(results.length).toBe(2);
    });

    it('should search by version', async () => {
      const results = await registry.searchByVersion('1.0.0');
      expect(results.length).toBe(2);
    });

    it('should return empty array when no matches', async () => {
      const results = await registry.searchByName('non-existent');
      expect(results).toHaveLength(0);
    });
  });

  describe('Metadata Filtering', () => {
    it('should filter by metadata', async () => {
      await registry.register(
        createMockContract({
          metadata: { env: 'production', team: 'platform' },
        })
      );
      await registry.register(
        createMockContract({
          metadata: { env: 'development', team: 'platform' },
        })
      );
      await registry.register(
        createMockContract({
          metadata: { env: 'production', team: 'api' },
        })
      );

      const prodContracts = await registry.getByMetadata('env', 'production');
      expect(prodContracts.length).toBe(2);

      const platformContracts = await registry.getByMetadata('team', 'platform');
      expect(platformContracts.length).toBe(2);
    });
  });

  describe('Registry Statistics', () => {
    it('should return correct stats', async () => {
      const contracts = createMockContracts(10);
      for (const contract of contracts) {
        await registry.register(contract);
      }

      const stats = await registry.getStats();
      expect(stats.totalContracts).toBe(10);
      expect(stats.maxCapacity).toBe(100);
      expect(stats.utilizationPercent).toBe(10);
    });
  });

  describe('LRU Eviction', () => {
    it('should evict LRU contract when capacity exceeded', async () => {
      const smallRegistry = new SchemaRegistry(3); // Very small capacity
      await smallRegistry.initialize();

      const id1 = await smallRegistry.register(createMockContract({ name: 'first' }));
      const id2 = await smallRegistry.register(createMockContract({ name: 'second' }));
      const id3 = await smallRegistry.register(createMockContract({ name: 'third' }));

      // Access id2 and id3 to make id1 LRU
      await smallRegistry.get(id2);
      await smallRegistry.get(id3);

      // Register fourth contract - should evict id1
      await smallRegistry.register(createMockContract({ name: 'fourth' }));

      const evicted = await smallRegistry.get(id1);
      expect(evicted).toBeNull();

      const kept2 = await smallRegistry.get(id2);
      const kept3 = await smallRegistry.get(id3);
      expect(kept2).not.toBeNull();
      expect(kept3).not.toBeNull();
    });
  });

  describe('Existence Check', () => {
    it('should check if contract exists', async () => {
      const contract = createMockContract();
      const id = await registry.register(contract);

      expect(await registry.exists(id)).toBe(true);
      expect(await registry.exists('non-existent')).toBe(false);
    });
  });

  describe('Clear Registry', () => {
    it('should clear all contracts', async () => {
      const contracts = createMockContracts(5);
      for (const contract of contracts) {
        await registry.register(contract);
      }

      await registry.clear();

      const all = await registry.getAll();
      expect(all).toHaveLength(0);

      const stats = await registry.getStats();
      expect(stats.totalContracts).toBe(0);
    });
  });
});
