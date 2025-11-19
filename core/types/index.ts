/**
 * Unified Type Exports
 * Prevents circular dependencies and export conflicts
 */

// Re-export all types from modules
export type * from '../modules/types';
export type * from '../governance/types';
export type * from '../intelligence/types';

// Add any global type augmentations here
declare global {
  namespace GovernanceAuditSystem {
    type AuditSeverity = 'low' | 'medium' | 'high' | 'critical';
  }
}

export {};
