/**
 * Shared constants
 */

export const GOVERNANCE_LAYERS = [
  'global',
  'tooling',
  'closure',
  'channel',
  'policy',
  'security',
  'evolution',
  'ui',
  'docs',
  'sensing',
  'identity',
] as const;

export const GOVERNANCE_STATES = [
  'idle',
  'monitoring',
  'analyzing',
  'evolving',
  'healing',
  'validating',
] as const;

export const API_VERSION = 'v2';
export const PLATFORM_NAME = 'AI Architect Platform';
