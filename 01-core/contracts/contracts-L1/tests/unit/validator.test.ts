/**
 * ContractValidator Tests
 */

import { ContractValidator } from '../../src/validator';
import { createValidSchema, createInvalidSchema } from './setup';

describe('ContractValidator', () => {
  let validator: ContractValidator;

  beforeEach(async () => {
    validator = new ContractValidator();
    await validator.initialize();
  });

  describe('Schema Validation', () => {
    it('should validate correct data against schema', () => {
      const schema = createValidSchema();
      const data = {
        id: '123',
        name: 'John Doe',
        email: 'john@example.com',
        age: 30,
        active: true,
      };

      const result = validator.validate(schema, data);
      expect(result.valid).toBe(true);
      expect(result.errors).toBeUndefined();
    });

    it('should reject invalid data', () => {
      const schema = createValidSchema();
      const data = {
        id: '123',
        name: '', // Invalid: minLength is 1
        email: 'invalid-email', // Invalid: not a valid email
      };

      const result = validator.validate(schema, data);
      expect(result.valid).toBe(false);
      expect(result.errors).toBeDefined();
      expect(result.errors!.length).toBeGreaterThan(0);
    });

    it('should detect missing required fields', () => {
      const schema = createValidSchema();
      const data = {
        id: '123',
        // name is missing (required)
      };

      const result = validator.validate(schema, data);
      expect(result.valid).toBe(false);
      expect(result.errors).toBeDefined();

      const hasRequiredError = result.errors!.some(err => err.keyword === 'required');
      expect(hasRequiredError).toBe(true);
    });

    it('should detect additional properties when not allowed', () => {
      const schema = createValidSchema();
      const data = {
        id: '123',
        name: 'John',
        email: 'john@example.com',
        extraField: 'not allowed', // Additional property
      };

      const result = validator.validate(schema, data);
      expect(result.valid).toBe(false);
    });

    it('should validate format constraints', () => {
      const schema = {
        type: 'object',
        properties: {
          email: { type: 'string', format: 'email' },
          url: { type: 'string', format: 'uri' },
          date: { type: 'string', format: 'date-time' },
        },
      };

      const validData = {
        email: 'test@example.com',
        url: 'https://example.com',
        date: '2024-01-01T00:00:00Z',
      };

      const result = validator.validate(schema, validData);
      expect(result.valid).toBe(true);

      const invalidData = {
        email: 'not-an-email',
        url: 'not-a-url',
        date: 'not-a-date',
      };

      const invalidResult = validator.validate(schema, invalidData);
      expect(invalidResult.valid).toBe(false);
    });

    it('should validate number constraints', () => {
      const schema = {
        type: 'object',
        properties: {
          age: {
            type: 'number',
            minimum: 0,
            maximum: 120,
          },
          score: {
            type: 'number',
            multipleOf: 5,
          },
        },
      };

      const validData = { age: 25, score: 85 };
      expect(validator.validate(schema, validData).valid).toBe(true);

      const invalidAge = { age: -5, score: 85 };
      expect(validator.validate(schema, invalidAge).valid).toBe(false);

      const invalidScore = { age: 25, score: 83 }; // Not multiple of 5
      expect(validator.validate(schema, invalidScore).valid).toBe(false);
    });

    it('should validate string constraints', () => {
      const schema = {
        type: 'object',
        properties: {
          username: {
            type: 'string',
            minLength: 3,
            maxLength: 20,
            pattern: '^[a-zA-Z0-9_]+$',
          },
        },
      };

      expect(validator.validate(schema, { username: 'john_doe' }).valid).toBe(true);
      expect(validator.validate(schema, { username: 'ab' }).valid).toBe(false); // Too short
      expect(validator.validate(schema, { username: 'a'.repeat(25) }).valid).toBe(false); // Too long
      expect(validator.validate(schema, { username: 'john doe' }).valid).toBe(false); // Invalid pattern
    });

    it('should validate array constraints', () => {
      const schema = {
        type: 'object',
        properties: {
          tags: {
            type: 'array',
            items: { type: 'string' },
            minItems: 1,
            maxItems: 5,
            uniqueItems: true,
          },
        },
      };

      expect(validator.validate(schema, { tags: ['tag1', 'tag2'] }).valid).toBe(true);
      expect(validator.validate(schema, { tags: [] }).valid).toBe(false); // Too few items
      expect(validator.validate(schema, { tags: ['1', '2', '3', '4', '5', '6'] }).valid).toBe(
        false
      ); // Too many
      expect(validator.validate(schema, { tags: ['tag1', 'tag1'] }).valid).toBe(false); // Not unique
    });
  });

  describe('Custom Schemas', () => {
    it('should add custom schema', () => {
      const customSchema = {
        $id: 'https://example.com/custom-schema',
        type: 'object',
        properties: {
          customField: { type: 'string' },
        },
      };

      expect(() => validator.addSchema('custom', customSchema)).not.toThrow();
    });

    it('should remove custom schema', () => {
      const customSchema = {
        $id: 'https://example.com/removable',
        type: 'object',
        properties: {
          field: { type: 'string' },
        },
      };

      validator.addSchema('removable', customSchema);
      expect(() => validator.removeSchema('removable')).not.toThrow();
    });

    it('should throw error when adding invalid schema', () => {
      const invalidSchema = createInvalidSchema();
      expect(() => validator.addSchema('invalid', invalidSchema)).toThrow();
    });
  });

  describe('Error Formatting', () => {
    it('should format errors with path and message', () => {
      const schema = {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string' },
        },
      };

      const result = validator.validate(schema, {});
      expect(result.valid).toBe(false);
      expect(result.errors).toBeDefined();
      expect(result.errors![0]).toHaveProperty('path');
      expect(result.errors![0]).toHaveProperty('message');
      expect(result.errors![0]).toHaveProperty('keyword');
    });

    it('should include error keyword', () => {
      const schema = {
        type: 'object',
        required: ['field'],
      };

      const result = validator.validate(schema, {});
      expect(result.errors![0].keyword).toBe('required');
    });
  });

  describe('Built-in Schemas', () => {
    it('should have base contract schema loaded', () => {
      const contractData = {
        id: 'test-123',
        name: 'Test Contract',
        version: '1.0.0',
        schema: {},
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // The base schema should be available through the validator
      expect(() =>
        validator.validate(
          {
            $ref: 'https://ops-core-root-system.io/schemas/contract/base',
          },
          contractData
        )
      ).not.toThrow();
    });
  });

  describe('Cache Management', () => {
    it('should cache compiled validators', () => {
      const schema = createValidSchema();
      const data = { id: '1', name: 'Test', email: 'test@example.com' };

      // First validation compiles the schema
      const result1 = validator.validate(schema, data);
      // Second validation should use cached validator
      const result2 = validator.validate(schema, data);

      expect(result1.valid).toBe(result2.valid);
    });

    it('should clear validator cache', () => {
      const schema = createValidSchema();
      validator.validate(schema, {});

      expect(() => validator.clearCache()).not.toThrow();
    });
  });

  describe('Edge Cases', () => {
    it('should handle null data', () => {
      const schema = { type: 'null' };
      const result = validator.validate(schema, null);
      expect(result.valid).toBe(true);
    });

    it('should handle undefined data', () => {
      const schema = { type: 'object' };
      const result = validator.validate(schema, undefined);
      expect(result.valid).toBe(false);
    });

    it('should handle empty schema', () => {
      const schema = {}; // Empty schema accepts anything
      const result = validator.validate(schema, { anything: 'goes' });
      expect(result.valid).toBe(true);
    });

    it('should handle very deeply nested objects', () => {
      const schema = {
        type: 'object',
        properties: {
          level1: {
            type: 'object',
            properties: {
              level2: {
                type: 'object',
                properties: {
                  level3: { type: 'string' },
                },
              },
            },
          },
        },
      };

      const data = {
        level1: {
          level2: {
            level3: 'deep value',
          },
        },
      };

      const result = validator.validate(schema, data);
      expect(result.valid).toBe(true);
    });
  });
});
