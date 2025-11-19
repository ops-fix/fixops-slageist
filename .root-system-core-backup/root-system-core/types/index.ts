/**
 * Unified Type Exports
 * Prevents circular dependencies and export conflicts
 */

// Re-export all types from modules
export type * from '../modules/types';
export type * from '../governance/core/types';

// Add any global type augmentations here
declare global {
  namespace GovernanceAuditSystem {
    type AuditSeverity = 'low' | 'medium' | 'high' | 'critical';
    enum AuditEventType {
      COMPLIANCE_CHECK = 'compliance_check',
      POLICY_VALIDATION = 'policy_validation',
      SECURITY_SCAN = 'security_scan',
      CONFIGURATION_CHANGE = 'configuration_change',
      ARTIFACT_VERIFICATION = 'artifact_verification',
      VERSION_DIFF = 'version_diff',
    }
  }
}

export {};
