/**
 * Type definitions for Auto-Remediation Engine
 */

export interface RemediationConfig {
  githubToken: string;
  owner: string;
  repo: string;
  confidenceThreshold: number;
  autoMergeEnabled: boolean;
  automationLevel: 'A' | 'B' | 'C';
  dryRun: boolean;
  port?: number;
}

export interface DetectedIssue {
  type: 'security' | 'lint' | 'test' | 'build' | 'dependency';
  severity: 'critical' | 'high' | 'medium' | 'low';
  file?: string;
  message: string;
  confidence: number;
}

export interface FixAction {
  type: string;
  description: string;
  commands: string[];
  confidence: number;
  requiresReview: boolean;
}

export interface PRResult {
  success: boolean;
  prNumber?: number;
  prUrl?: string;
  merged?: boolean;
  error?: string;
}

export interface RemediationStats {
  totalRemediations: number;
  successfulRemediations: number;
  failedRemediations: number;
  successRate: number;
  avgConfidence: number;
  costSavings: string;
  recentPRs: Array<{
    number: number;
    url: string;
    status: string;
    created: string;
  }>;
}
