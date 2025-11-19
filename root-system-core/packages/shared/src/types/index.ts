/**
 * Shared TypeScript types
 */

export interface GovernanceEvent {
  id: string;
  type: string;
  timestamp: Date;
  source: string;
  data: Record<string, unknown>;
}

export interface ModuleMetadata {
  name: string;
  version: string;
  description?: string;
  dependencies?: string[];
}

export type GovernanceLayer =
  | 'global'
  | 'tooling'
  | 'closure'
  | 'channel'
  | 'policy'
  | 'security'
  | 'evolution'
  | 'ui'
  | 'docs'
  | 'sensing'
  | 'identity';

export interface GovernanceState {
  status: 'idle' | 'monitoring' | 'analyzing' | 'evolving' | 'healing' | 'validating';
  lastTransition: Date;
  metadata?: Record<string, unknown>;
}
