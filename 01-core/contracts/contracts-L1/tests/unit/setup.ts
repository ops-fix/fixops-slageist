/**
 * Test setup and utilities
 *
 * Common setup and helper functions for unit tests.
 */

import { Contract } from '../../src/index';
import { randomUUID } from 'crypto';

/**
 * Create a mock contract for testing
 */
export function createMockContract(overrides?: Partial<Contract>): Contract {
  const now = new Date();

  return {
    id: randomUUID(),
    name: 'test-contract',
    version: '1.0.0',
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        age: { type: 'number' },
      },
      required: ['name'],
    },
    metadata: {
      author: 'test-user',
      description: 'Test contract',
    },
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

/**
 * Create multiple mock contracts
 */
export function createMockContracts(count: number): Contract[] {
  return Array.from({ length: count }, (_, i) =>
    createMockContract({
      name: `test-contract-${i}`,
      version: `1.0.${i}`,
    })
  );
}

/**
 * Wait for a condition to be true
 */
export async function waitFor(
  condition: () => boolean | Promise<boolean>,
  timeout: number = 5000,
  interval: number = 100
): Promise<void> {
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    if (await condition()) {
      return;
    }
    await sleep(interval);
  }

  throw new Error(`Timeout waiting for condition after ${timeout}ms`);
}

/**
 * Sleep for specified milliseconds
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Capture console output during a function call
 */
export async function captureConsole<T>(
  fn: () => T | Promise<T>
): Promise<{ result: T; logs: string[] }> {
  const originalLog = console.log;
  const logs: string[] = [];

  console.log = (...args: any[]) => {
    logs.push(args.join(' '));
  };

  try {
    const result = await fn();
    return { result, logs };
  } finally {
    console.log = originalLog;
  }
}

/**
 * Create a valid JSON Schema for testing
 */
export function createValidSchema(): any {
  return {
    $schema: 'http://json-schema.org/draft-07/schema#',
    type: 'object',
    properties: {
      id: { type: 'string' },
      name: { type: 'string', minLength: 1 },
      email: { type: 'string', format: 'email' },
      age: { type: 'number', minimum: 0 },
      active: { type: 'boolean' },
    },
    required: ['id', 'name', 'email'],
    additionalProperties: false,
  };
}

/**
 * Create an invalid JSON Schema for testing
 */
export function createInvalidSchema(): any {
  return {
    type: 'invalid-type', // Invalid schema type
    properties: 'not-an-object', // Properties should be object
  };
}
