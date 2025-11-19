/**
 * SOC 2 Compliance Rules
 *
 * Implements checks for SOC 2 compliance requirements
 */

import { ComplianceRule, ComplianceViolation, RuleContext } from '../types'; // TODO: Check if this import is used
import { logger } from '../utils/logger';  // TODO: Check if this import is used
// TODO: Check if this import is used
export class SOC2Rules {
  // Pre-compiled regex patterns for secret detection to avoid repeated compilation overhead
  private static readonly SECRET_PATTERNS: RegExp[] = [
    /(?:api[_-]?key|apikey)\s*[:=]\s*['"][a-zA-Z0-9]{20,}['"]/gi,
    /(?:password|passwd)\s*[:=]\s*['"][^'"]{8,}['"]/gi,
    /(?:token|access[_-]?token)\s*[:=]\s*['"][a-zA-Z0-9]{20,}['"]/gi,
    /AKIA[0-9A-Z]{16}/g, // AWS Access Key
    /ghp_[a-zA-Z0-9]{36}/g, // GitHub Personal Access Token
  ];

  private rules: ComplianceRule[] = [
    {
      id: 'SOC2-001',
      framework: 'soc2',
      title: 'Security Policy Missing',
      description: 'Repository must have a SECURITY.md file documenting security policies',
      severity: 'high',
      category: 'documentation',
      check: this.checkSecurityPolicy,
    },
    {
      id: 'SOC2-002',
      framework: 'soc2',
      title: 'Secrets in Code',
      description: 'No hardcoded secrets or API keys should be present in the codebase',
      severity: 'critical',
      category: 'security',
      check: this.checkHardcodedSecrets,
    },
    {
      id: 'SOC2-003',
      framework: 'soc2',
      title: 'Dependency Scanning Missing',
      description: 'Repository should have automated dependency scanning enabled',
      severity: 'medium',
      category: 'security',
      check: this.checkDependencyScanning,
    },
    {
      id: 'SOC2-004',
      framework: 'soc2',
      title: 'Branch Protection Not Enabled',
      description: 'Default branch must have branch protection rules enabled',
      severity: 'high',
      category: 'access-control',
      check: this.checkBranchProtection,
    },
    {
      id: 'SOC2-005',
      framework: 'soc2',
      title: 'No Code Review Required',
      description: 'Pull requests must require code review before merging',
      severity: 'high',
      category: 'change-management',
      check: this.checkCodeReview,
    },
    {
      id: 'SOC2-006',
      framework: 'soc2',
      title: 'Audit Logging Not Configured',
      description: 'Repository should have audit logging enabled for security events',
      severity: 'medium',
      category: 'monitoring',
      check: this.checkAuditLogging,
    },
    {
      id: 'SOC2-007',
      framework: 'soc2',
      title: 'Insecure Dependencies',
      description: 'Dependencies with known vulnerabilities detected',
      severity: 'high',
      category: 'security',
      check: this.checkVulnerableDependencies,
    },
    {
      id: 'SOC2-008',
      framework: 'soc2',
      title: 'No Access Control Documentation',
      description: 'Repository must document access control policies',
      severity: 'medium',
      category: 'access-control',
      check: this.checkAccessControlDocs,
    },
  ];

  async scan(
    octokit: any,
    owner: string,
    repo: string,
    repository: any,
    contents: any
  ): Promise<ComplianceViolation[]> {
    const violations: ComplianceViolation[] = [];

    for (const rule of this.rules) {
      try {
        const violation = await rule.check.call(this, {
          octokit,
          owner,
          repo,
          repository,
          contents,
        });
        if (violation) {
          violations.push(violation);
        }
      } catch (error) {
        logger.error(`Error checking rule ${rule.id}:`, error);
      }
    }

    return violations;
  }

  async scanFile(
    octokit: any,
    owner: string,
    repo: string,
    file: any
  ): Promise<ComplianceViolation[]> {
    const violations: ComplianceViolation[] = [];

    // Check for secrets in file
    const secretsViolation = await this.checkHardcodedSecrets({
      octokit,
      owner,
      repo,
      repository: null,
      contents: null,
      file,
    });
    if (secretsViolation) {
      violations.push(secretsViolation);
    }

    return violations;
  }

  getTotalRules(): number {
    return this.rules.length;
  }

  /**
   * Check for SECURITY.md file
   */
  private async checkSecurityPolicy(context: RuleContext): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo } = context;

    try {
      await octokit.rest.repos.getContent({
        owner,
        repo,
        path: 'SECURITY.md',
      });
      return null; // File exists, no violation
    } catch (error: any) {
      if (error.status === 404) {
        return {
          id: 'SOC2-001',
          framework: 'soc2',
          ruleId: 'SOC2-001',
          title: 'Security Policy Missing',
          description: 'Repository must have a SECURITY.md file documenting security policies',
          severity: 'high',
          autoFixable: true,
          recommendation: 'Create a SECURITY.md file following the standard template',
          references: [
            'https://docs.github.com/en/code-security/getting-started/adding-a-security-policy-to-your-repository',
          ],
        };
      }
      return null;
    }
  }

  /**
   * Check for hardcoded secrets
   */
  private async checkHardcodedSecrets(context: RuleContext): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo, file } = context;

    if (!file) return null;

    try {
      const { data } = await octokit.rest.repos.getContent({
        owner,
        repo,
        path: file.path || file.filename,
      });

      if (Array.isArray(data) || data.type !== 'file') {
        return null;
      }

      const content = Buffer.from(data.content, 'base64').toString('utf-8');

      for (const pattern of SOC2Rules.SECRET_PATTERNS) {
        if (pattern.test(content)) {
          return {
            id: 'SOC2-002',
            framework: 'soc2',
            ruleId: 'SOC2-002',
            title: 'Secrets in Code',
            description: 'Hardcoded secrets or API keys detected in source code',
            severity: 'critical',
            file: file.path || file.filename,
            autoFixable: false,
            recommendation:
              'Remove hardcoded secrets and use environment variables or secret management tools',
            references: ['https://docs.github.com/en/code-security/secret-scanning'],
            cwe: ['CWE-798'],
          };
        }
      }

      return null;
    } catch (error) {
      return null;
    }
  }

  /**
   * Check for dependency scanning
   */
  private async checkDependencyScanning(context: RuleContext): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo } = context;

    try {
      // Check if Dependabot is enabled
      await octokit.rest.repos.getContent({
        owner,
        repo,
        path: '.github/dependabot.yml',
      });
      return null; // Dependabot configured
    } catch (error: any) {
      if (error.status === 404) {
        return {
          id: 'SOC2-003',
          framework: 'soc2',
          ruleId: 'SOC2-003',
          title: 'Dependency Scanning Missing',
          description: 'Repository should have automated dependency scanning enabled',
          severity: 'medium',
          autoFixable: true,
          recommendation: 'Enable Dependabot or configure automated dependency scanning',
          references: ['https://docs.github.com/en/code-security/dependabot'],
        };
      }
      return null;
    }
  }

  /**
   * Check branch protection
   */
  private async checkBranchProtection(context: RuleContext): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo, repository } = context;

    try {
      const defaultBranch = repository.default_branch;

      await octokit.rest.repos.getBranchProtection({
        owner,
        repo,
        branch: defaultBranch,
      });

      return null; // Branch protection enabled
    } catch (error: any) {
      if (error.status === 404) {
        return {
          id: 'SOC2-004',
          framework: 'soc2',
          ruleId: 'SOC2-004',
          title: 'Branch Protection Not Enabled',
          description: 'Default branch must have branch protection rules enabled',
          severity: 'high',
          autoFixable: false,
          recommendation: 'Enable branch protection rules for the default branch',
          references: [
            'https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches',
          ],
        };
      }
      return null;
    }
  }

  /**
   * Check code review requirement
   */
  private async checkCodeReview(context: RuleContext): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo, repository } = context;

    try {
      const defaultBranch = repository.default_branch;

      const { data: protection } = await octokit.rest.repos.getBranchProtection({
        owner,
        repo,
        branch: defaultBranch,
      });

      if (!protection.required_pull_request_reviews) {
        return {
          id: 'SOC2-005',
          framework: 'soc2',
          ruleId: 'SOC2-005',
          title: 'No Code Review Required',
          description: 'Pull requests must require code review before merging',
          severity: 'high',
          autoFixable: false,
          recommendation: 'Enable required pull request reviews in branch protection',
        };
      }

      return null;
    } catch (error) {
      return null;
    }
  }

  /**
   * Check audit logging (placeholder)
   */
  private async checkAuditLogging(context: RuleContext): Promise<ComplianceViolation | null> {
    // This would check for audit log configuration
    // For now, return null (no violation)
    return null;
  }

  /**
   * Check vulnerable dependencies (placeholder)
   */
  private async checkVulnerableDependencies(
    context: RuleContext
  ): Promise<ComplianceViolation | null> {
    // This would integrate with GitHub's security alerts API
    // For now, return null (no violation)
    return null;
  }

  /**
   * Check access control documentation
   */
  private async checkAccessControlDocs(context: RuleContext): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo } = context;

    try {
      // Check for ACCESS_CONTROL.md or similar
      await octokit.rest.repos.getContent({
        owner,
        repo,
        path: 'ACCESS_CONTROL.md',
      });
      return null;
    } catch (error: any) {
      if (error.status === 404) {
        return {
          id: 'SOC2-008',
          framework: 'soc2',
          ruleId: 'SOC2-008',
          title: 'No Access Control Documentation',
          description: 'Repository must document access control policies',
          severity: 'medium',
          autoFixable: true,
          recommendation: 'Create documentation for access control policies',
        };
      }
      return null;
    }
  }
}
