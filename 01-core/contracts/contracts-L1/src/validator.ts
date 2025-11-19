/**
 * Contract Validator
 *
 * Provides JSON Schema validation using Ajv library.
 * Validates contract data against defined schemas.
 */

import Ajv, { ErrorObject, ValidateFunction } from 'ajv';
import addFormats from 'ajv-formats';

export interface ValidationResult {
  valid: boolean;
  errors?: Array<{
    path: string;
    message: string;
    keyword: string;
  }>;
}

/**
 * ContractValidator class
 *
 * Handles validation of contracts using JSON Schema.
 * Uses Ajv library with format extensions.
 */
export class ContractValidator {
  private ajv: Ajv;
  private validators: Map<string, ValidateFunction>;

  constructor() {
    // Initialize Ajv with strict mode and all errors
    this.ajv = new Ajv({
      allErrors: true,
      verbose: true,
      strict: true,
      strictSchema: true,
      strictNumbers: true,
      strictTypes: true,
      strictTuples: true,
      strictRequired: true,
    });

    // Add format validators (email, uri, date-time, etc.)
    addFormats(this.ajv);

    this.validators = new Map();
  }

  /**
   * Initialize the validator
   */
  async initialize(): Promise<void> {
    // Load built-in schemas
    this.loadBuiltInSchemas();
  }

  /**
   * Validate data against a schema
   *
   * @param schema - JSON Schema object
   * @param data - Data to validate
   * @returns ValidationResult with valid flag and errors if any
   */
  validate(schema: any, data: unknown): ValidationResult {
    try {
      // Get or compile validator
      const schemaKey = JSON.stringify(schema);
      let validator = this.validators.get(schemaKey);

      if (!validator) {
        validator = this.ajv.compile(schema);
        this.validators.set(schemaKey, validator);
      }

      const valid = validator(data);

      if (valid) {
        return { valid: true };
      }

      // Format errors
      const errors = this.formatErrors(validator.errors || []);
      return { valid: false, errors };
    } catch (error) {
      return {
        valid: false,
        errors: [
          {
            path: '',
            message: error instanceof Error ? error.message : 'Unknown validation error',
            keyword: 'internal',
          },
        ],
      };
    }
  }

  /**
   * Add a custom schema to the validator
   *
   * @param schemaId - Unique schema identifier
   * @param schema - JSON Schema object
   */
  addSchema(schemaId: string, schema: any): void {
    try {
      this.ajv.addSchema(schema, schemaId);
    } catch (error) {
      throw new Error(
        `Failed to add schema ${schemaId}: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Remove a schema from the validator
   *
   * @param schemaId - Schema identifier to remove
   */
  removeSchema(schemaId: string): void {
    this.ajv.removeSchema(schemaId);
    // Also clear from validators cache
    for (const [key, _] of this.validators.entries()) {
      if (key.includes(schemaId)) {
        this.validators.delete(key);
      }
    }
  }

  /**
   * Get the last validation errors
   * Only for backward compatibility, prefer using validate() return value
   */
  getLastErrors(): ErrorObject[] | null | undefined {
    return this.ajv.errors;
  }

  /**
   * Clear all cached validators
   */
  clearCache(): void {
    this.validators.clear();
  }

  /**
   * Format Ajv errors into a more user-friendly format
   */
  private formatErrors(errors: ErrorObject[]): Array<{
    path: string;
    message: string;
    keyword: string;
  }> {
    return errors.map(error => ({
      path: error.instancePath || error.schemaPath,
      message: error.message || 'Validation failed',
      keyword: error.keyword,
    }));
  }

  /**
   * Load built-in schemas for common contract types
   */
  private loadBuiltInSchemas(): void {
    // Base contract schema
    const baseContractSchema = {
      $id: 'https://ops-core-root-system.io/schemas/contract/base',
      type: 'object',
      required: ['id', 'name', 'version', 'schema'],
      properties: {
        id: {
          type: 'string',
          pattern: '^[a-zA-Z0-9-_]+$',
          minLength: 1,
          maxLength: 100,
        },
        name: {
          type: 'string',
          minLength: 1,
          maxLength: 200,
        },
        version: {
          type: 'string',
          pattern: '^\\d+\\.\\d+\\.\\d+$',
        },
        schema: {
          type: 'object',
        },
        metadata: {
          type: 'object',
          additionalProperties: true,
        },
        createdAt: {
          type: 'string',
          format: 'date-time',
        },
        updatedAt: {
          type: 'string',
          format: 'date-time',
        },
      },
      additionalProperties: false,
    };

    this.addSchema('contract-base', baseContractSchema);

    // API contract schema
    const apiContractSchema = {
      $id: 'https://ops-core-root-system.io/schemas/contract/api',
      type: 'object',
      required: ['id', 'name', 'version', 'schema', 'endpoints'],
      allOf: [{ $ref: 'https://ops-core-root-system.io/schemas/contract/base' }],
      properties: {
        endpoints: {
          type: 'array',
          items: {
            type: 'object',
            required: ['path', 'method', 'request', 'response'],
            properties: {
              path: { type: 'string' },
              method: {
                type: 'string',
                enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'],
              },
              request: { type: 'object' },
              response: { type: 'object' },
            },
          },
        },
      },
    };

    this.addSchema('contract-api', apiContractSchema);
  }
}
