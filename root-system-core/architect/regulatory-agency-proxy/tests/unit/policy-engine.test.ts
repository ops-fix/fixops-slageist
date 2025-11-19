/**
 * Policy Engine Unit Tests
 */

import { describe, it, expect, beforeEach } from 'vitest'; // TODO: Check if this import is used
import { PolicyEngine, createPolicyEngine, Policy } from '../../control-plane/policy-engine/engine';  // TODO: Check if this import is used
// TODO: Check if this import is used
describe('PolicyEngine', () => {
  let policyEngine: PolicyEngine;

  beforeEach(() => {
    policyEngine = createPolicyEngine({
      enforcementMode: 'strict',
      auditEnabled: true,
    });
  });

  describe('Policy Management', () => {
    it('should register a policy', () => {
      const policy: Policy = {
        id: 'test-001',
        name: 'Test Policy',
        version: '1.0.0',
        framework: 'SOC2',
        enabled: true,
        priority: 'high',
        agency: 'test',
        rules: [
          {
            condition: 'data.type == "test"',
            actions: ['validate'],
            validations: ['schema_validation'],
          },
        ],
        metadata: {
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          owner: 'test',
          tags: ['test'],
        },
      };

      policyEngine.registerPolicy(policy);
      const retrievedPolicy = policyEngine.getPolicy('test-001');

      expect(retrievedPolicy).toBeDefined();
      expect(retrievedPolicy?.id).toBe('test-001');
      expect(retrievedPolicy?.name).toBe('Test Policy');
    });

    it('should unregister a policy', () => {
      const policy: Policy = {
        id: 'test-002',
        name: 'Test Policy 2',
        version: '1.0.0',
        framework: 'SOC2',
        enabled: true,
        priority: 'low',
        agency: 'test',
        rules: [],
        metadata: {
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          owner: 'test',
          tags: [],
        },
      };

      policyEngine.registerPolicy(policy);
      expect(policyEngine.getPolicy('test-002')).toBeDefined();

      policyEngine.unregisterPolicy('test-002');
      expect(policyEngine.getPolicy('test-002')).toBeUndefined();
    });
  });
});
