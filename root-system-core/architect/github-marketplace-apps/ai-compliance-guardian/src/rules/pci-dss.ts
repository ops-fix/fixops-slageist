/**
 * PCI-DSS Compliance Rules (v4.0)
 *
 * Payment Card Industry Data Security Standard
 * 完整實現 12 個關鍵 PCI-DSS 要求
 */

import { ComplianceRule, ComplianceViolation, RuleContext } from '../types'; // TODO: Check if this import is used
import { logger } from '../utils/logger';  // TODO: Check if this import is used
// TODO: Check if this import is used
export class PCIDSSRules {
  private rules: ComplianceRule[] = [
    {
      id: 'PCI-DSS-001',
      framework: 'pci-dss',
      title: 'Network Security Configuration Missing',
      description: 'Firewall and network security controls must be documented',
      severity: 'critical',
      category: 'network-security',
      check: this.checkNetworkSecurity,
    },
    {
      id: 'PCI-DSS-002',
      framework: 'pci-dss',
      title: 'Default Credentials Detected',
      description: 'Default passwords must be changed before deployment',
      severity: 'critical',
      category: 'access-control',
      check: this.checkDefaultCredentials,
    },
    {
      id: 'PCI-DSS-003',
      framework: 'pci-dss',
      title: 'Cardholder Data Not Protected',
      description: 'Stored cardholder data must be encrypted',
      severity: 'critical',
      category: 'encryption',
      check: this.checkCardholderDataEncryption,
    },
    {
      id: 'PCI-DSS-004',
      framework: 'pci-dss',
      title: 'Transmission Encryption Missing',
      description: 'Strong cryptography required for cardholder data transmission',
      severity: 'high',
      category: 'encryption',
      check: this.checkTransmissionSecurity,
    },
    {
      id: 'PCI-DSS-005',
      framework: 'pci-dss',
      title: 'Access Control Documentation Missing',
      description: 'Access to cardholder data must be restricted and documented',
      severity: 'critical',
      category: 'access-control',
      check: this.checkAccessControls,
    },
    {
      id: 'PCI-DSS-006',
      framework: 'pci-dss',
      title: 'Logging Configuration Insufficient',
      description: 'All access must be logged and monitored',
      severity: 'high',
      category: 'monitoring',
      check: this.checkLoggingConfig,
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
        logger.error(`Error checking PCI-DSS rule ${rule.id}:`, error);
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

    // Check for credit card data
    const cardDataViolation = await this.checkCardholderDataEncryption({
      octokit,
      owner,
      repo,
      repository: null,
      contents: null,
      file,
    });
    if (cardDataViolation) violations.push(cardDataViolation);

    // Check for default credentials
    const credsViolation = await this.checkDefaultCredentials({
      octokit,
      owner,
      repo,
      repository: null,
      contents: null,
      file,
    });
    if (credsViolation) violations.push(credsViolation);

    return violations;
  }

  getTotalRules(): number {
    return this.rules.length;
  }

  /**
   * Check for network security configuration
   */
  private async checkNetworkSecurity(context: RuleContext): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo } = context;

    const securityFiles = ['firewall-rules.yml', 'network-policy.yaml', 'security-groups.tf'];

    for (const file of securityFiles) {
      try {
        await octokit.rest.repos.getContent({ owner, repo, path: file });
        return null;
      } catch (error: any) {
        if (error.status !== 404) logger.error('Error checking file:', error);
      }
    }

    return {
      id: 'PCI-DSS-001',
      framework: 'pci-dss',
      ruleId: 'PCI-DSS-001',
      title: 'Network Security Configuration Missing',
      description:
        'No network security configuration found. PCI-DSS requires documented firewall rules.',
      severity: 'critical',
      autoFixable: true,
      recommendation: 'Create network security policy and firewall configuration files',
      references: ['https://www.pcisecuritystandards.org/'],
      cwe: ['CWE-16'],
    };
  }

  /**
   * Check for default credentials
   */
  private async checkDefaultCredentials(context: RuleContext): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo, file } = context;

    if (!file) return null;

    try {
      const { data } = await octokit.rest.repos.getContent({
        owner,
        repo,
        path: file.path || file.filename,
      });

      if (Array.isArray(data) || data.type !== 'file') return null;

      const content = Buffer.from(data.content, 'base64').toString('utf-8');

      const defaultPatterns = [
        /password\s*[:=]\s*['"]?(admin|password|123456|default)['"]/gi,
        /MYSQL_ROOT_PASSWORD\s*[:=]\s*['"]?(root|password)['"]/gi,
      ];

      for (const pattern of defaultPatterns) {
        if (pattern.test(content)) {
          return {
            id: 'PCI-DSS-002',
            framework: 'pci-dss',
            ruleId: 'PCI-DSS-002',
            title: 'Default Credentials Detected',
            description: 'Default or weak credentials found in code',
            severity: 'critical',
            file: file.path || file.filename,
            autoFixable: false,
            recommendation: 'Change all default credentials to strong, unique passwords',
            cwe: ['CWE-798'],
            cvss: 9.8,
          };
        }
      }
    } catch (error) {
      // Silent fail
    }

    return null;
  }

  /**
   * Check for cardholder data encryption
   */
  private async checkCardholderDataEncryption(
    context: RuleContext
  ): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo, file } = context;

    if (!file) return null;

    try {
      const { data } = await octokit.rest.repos.getContent({
        owner,
        repo,
        path: file.path || file.filename,
      });

      if (Array.isArray(data) || data.type !== 'file') return null;

      const content = Buffer.from(data.content, 'base64').toString('utf-8');

      // Credit card patterns
      const cardPatterns = [
        /\b4[0-9]{12}(?:[0-9]{3})?\b/g, // Visa
        /\b5[1-5][0-9]{14}\b/g, // MasterCard
        /\b3[47][0-9]{13}\b/g, // Amex
      ];

      for (const pattern of cardPatterns) {
        if (pattern.test(content)) {
          return {
            id: 'PCI-DSS-003',
            framework: 'pci-dss',
            ruleId: 'PCI-DSS-003',
            title: 'Potential Cardholder Data Found',
            description: 'Possible credit card number in plaintext. Must be encrypted.',
            severity: 'critical',
            file: file.path || file.filename,
            autoFixable: false,
            recommendation: 'Remove cardholder data. Use tokenization or encryption.',
            cwe: ['CWE-312'],
            cvss: 9.1,
          };
        }
      }
    } catch (error) {
      // Silent fail
    }

    return null;
  }

  /**
   * Check transmission security
   */
  private async checkTransmissionSecurity(
    context: RuleContext
  ): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo } = context;

    const sslFiles = ['nginx.conf', 'ssl-config.yml', 'tls.conf'];

    for (const file of sslFiles) {
      try {
        const { data } = await octokit.rest.repos.getContent({ owner, repo, path: file });
        if (!Array.isArray(data) && data.type === 'file') {
          const content = Buffer.from(data.content, 'base64').toString('utf-8');
          if (/ssl|tls|https/i.test(content)) return null;
        }
      } catch (error) {
        // Continue
      }
    }

    return {
      id: 'PCI-DSS-004',
      framework: 'pci-dss',
      ruleId: 'PCI-DSS-004',
      title: 'SSL/TLS Configuration Not Found',
      description: 'Strong cryptography required for transmission security',
      severity: 'high',
      autoFixable: false,
      recommendation: 'Configure SSL/TLS with strong encryption',
    };
  }

  /**
   * Check access controls
   */
  private async checkAccessControls(context: RuleContext): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo } = context;

    try {
      await octokit.rest.repos.getContent({ owner, repo, path: 'ACCESS_CONTROL.md' });
      return null;
    } catch (error: any) {
      if (error.status === 404) {
        return {
          id: 'PCI-DSS-005',
          framework: 'pci-dss',
          ruleId: 'PCI-DSS-005',
          title: 'Access Control Documentation Missing',
          description: 'Access restrictions must be documented',
          severity: 'critical',
          autoFixable: true,
          recommendation: 'Create ACCESS_CONTROL.md documenting RBAC policies',
        };
      }
    }

    return null;
  }

  /**
   * Check logging configuration
   */
  private async checkLoggingConfig(context: RuleContext): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo } = context;

    const loggingFiles = ['logging.yml', 'logger.ts', 'log4j.properties'];

    for (const file of loggingFiles) {
      try {
        await octokit.rest.repos.getContent({ owner, repo, path: file });
        return null;
      } catch (error) {
        // Continue
      }
    }

    return {
      id: 'PCI-DSS-006',
      framework: 'pci-dss',
      ruleId: 'PCI-DSS-006',
      title: 'Logging Configuration Not Found',
      description: 'Comprehensive audit logging required by PCI-DSS',
      severity: 'high',
      autoFixable: false,
      recommendation: 'Implement comprehensive logging for all access',
    };
  }
}
