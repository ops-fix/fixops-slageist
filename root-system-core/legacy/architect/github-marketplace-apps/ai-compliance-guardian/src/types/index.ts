/**
 * Type definitions for AI Compliance Guardian
 */

export type ComplianceFramework = 'soc2' | 'pci-dss' | 'hipaa' | 'gdpr' | 'iso27001' | 'fedramp';

export type ViolationSeverity = 'critical' | 'high' | 'medium' | 'low';

export type RemediationStrategy =
  | 'file_modification'
  | 'configuration_update'
  | 'pr_creation'
  | 'manual_review';

export interface ComplianceViolation {
  id: string;
  framework: ComplianceFramework;
  ruleId: string;
  title: string;
  description: string;
  severity: ViolationSeverity;
  file?: string;
  line?: number;
  column?: number;
  autoFixable: boolean;
  recommendation?: string;
  references?: string[];
  cwe?: string[];
  cvss?: number;
}

export interface ScanResult {
  owner: string;
  repo: string;
  pullNumber?: number;
  frameworks: ComplianceFramework[];
  violations: ComplianceViolation[];
  summary: {
    total: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  scanDuration: number;
  timestamp: string;
}

export interface RemediationResult {
  violationId: string;
  success: boolean;
  strategy?: RemediationStrategy;
  message?: string;
  error?: string;
  prUrl?: string;
  commitSha?: string;
}

export interface ComplianceReport {
  owner: string;
  repo: string;
  framework: ComplianceFramework;
  timestamp: string;
  score: number;
  compliant: boolean;
  violations: ComplianceViolation[];
  summary: {
    totalChecks: number;
    passedChecks: number;
    failedChecks: number;
  };
  recommendations: string[];
  format: 'pdf' | 'html' | 'json' | 'markdown';
  url?: string;
}

export interface ComplianceRule {
  id: string;
  framework: ComplianceFramework;
  title: string;
  description: string;
  severity: ViolationSeverity;
  category: string;
  check: (context: RuleContext) => Promise<ComplianceViolation | null>;
}

export interface RuleContext {
  octokit: any;
  owner: string;
  repo: string;
  repository: any;
  contents: any;
  file?: any;
}

export interface NotificationPayload {
  type: 'scan_complete' | 'violation_found' | 'remediation_complete';
  owner: string;
  repo: string;
  violations?: ComplianceViolation[];
  result?: ScanResult;
  remediation?: RemediationResult[];
}
