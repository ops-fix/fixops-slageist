/**
 * ISO 27001:2022 Compliance Rules
 * Based on ISO/IEC 27001:2022 Information Security Management
 */

import { ComplianceViolation, ComplianceRule, RuleContext } from '../types'; // TODO: Check if this import is used
import { logger } from '../utils/logger';  // TODO: Check if this import is used
// TODO: Check if this import is used
export class ISO27001Rules {
  private rules: ComplianceRule[] = [
    {
      id: 'iso27001-security-policy',
      framework: 'iso27001',
      title: 'Information Security Policy',
      description: 'Verifies security policy documentation exists',
      severity: 'high',
      requirement: 'A.5.1 - Policies for Information Security',
      check: this.checkSecurityPolicy.bind(this),
    },
    {
      id: 'iso27001-asset-management',
      framework: 'iso27001',
      title: 'Asset Management',
      description: 'Checks for asset inventory documentation',
      severity: 'medium',
      requirement: 'A.5.9 - Inventory of Information and Assets',
      check: this.checkAssetManagement.bind(this),
    },
    {
      id: 'iso27001-access-control',
      framework: 'iso27001',
      title: 'Access Control Policy',
      description: 'Verifies access control policies and implementation',
      severity: 'high',
      requirement: 'A.5.15 - Access Control',
      check: this.checkAccessControl.bind(this),
    },
    {
      id: 'iso27001-cryptographic-controls',
      framework: 'iso27001',
      title: 'Cryptographic Controls',
      description: 'Ensures encryption is properly implemented',
      severity: 'critical',
      requirement: 'A.8.24 - Use of Cryptography',
      check: this.checkCryptography.bind(this),
    },
    {
      id: 'iso27001-secure-development',
      framework: 'iso27001',
      title: 'Secure Development Lifecycle',
      description: 'Checks for secure SDLC documentation',
      severity: 'high',
      requirement: 'A.8.25 - Secure Development Lifecycle',
      check: this.checkSecureDevelopment.bind(this),
    },
    {
      id: 'iso27001-change-management',
      framework: 'iso27001',
      title: 'Change Management',
      description: 'Verifies change management processes',
      severity: 'medium',
      requirement: 'A.8.32 - Change Management',
      check: this.checkChangeManagement.bind(this),
    },
    {
      id: 'iso27001-vulnerability-management',
      framework: 'iso27001',
      title: 'Vulnerability Management',
      description: 'Checks for vulnerability scanning and patching',
      severity: 'high',
      requirement: 'A.8.8 - Management of Technical Vulnerabilities',
      check: this.checkVulnerabilityManagement.bind(this),
    },
    {
      id: 'iso27001-backup-management',
      framework: 'iso27001',
      title: 'Backup Management',
      description: 'Verifies backup procedures are documented',
      severity: 'medium',
      requirement: 'A.8.13 - Information Backup',
      check: this.checkBackupManagement.bind(this),
    },
  ];

  async scan(
    octokit: any,
    owner: string,
    repo: string,
    repository: any,
    contents: any
  ): Promise<ComplianceViolation[]> {
    logger.info(`Scanning repository ${owner}/${repo} for ISO 27001 compliance`);
    const violations: ComplianceViolation[] = [];

    for (const rule of this.rules) {
      try {
        const context: RuleContext = {
          octokit,
          owner,
          repo,
          repository,
          contents,
        };
        const violation = await rule.check(context);
        if (violation) {
          violations.push(violation);
        }
      } catch (error) {
        logger.error(`Error checking ISO 27001 rule ${rule.id}:`, error);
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

    // Skip binary files and large files
    if (file.size > 1000000) return violations;

    try {
      const { data } = await octokit.rest.repos.getContent({
        owner,
        repo,
        path: file.path,
      });

      if ('content' in data) {
        const content = Buffer.from(data.content, 'base64').toString('utf-8');

        // Check for hardcoded secrets
        const secretViolation = await this.checkHardcodedSecrets(file.path, content);
        if (secretViolation) violations.push(secretViolation);

        // Check for insecure cryptography
        const cryptoViolation = await this.checkInsecureCrypto(file.path, content);
        if (cryptoViolation) violations.push(cryptoViolation);
      }
    } catch (error) {
      logger.debug(`Could not scan file ${file.path}:`, error);
    }

    return violations;
  }

  getTotalRules(): number {
    return this.rules.length;
  }

  // Rule implementations

  private async checkSecurityPolicy(context: RuleContext): Promise<ComplianceViolation | null> {
    const { contents } = context;

    const policyDocs = [
      'docs/security-policy.md',
      'docs/information-security-policy.md',
      'SECURITY_POLICY.md',
      'docs/policies/security.md',
      'docs/isms/security-policy.md',
    ];

    const hasSecurityPolicy = contents.some(
      file =>
        policyDocs.some(doc => file.path.toLowerCase().includes(doc.toLowerCase())) ||
        (file.name.toLowerCase().includes('security') && file.name.toLowerCase().includes('policy'))
    );

    if (!hasSecurityPolicy) {
      return {
        rule: 'iso27001-security-policy',
        severity: 'high',
        message: 'Information security policy documentation not found',
        file: 'docs/',
        line: 0,
        recommendation:
          'Create information security policy per A.5.1. Must define management direction and support for information security in accordance with business requirements and laws/regulations.',
        autoFixable: false,
      };
    }

    return null;
  }

  private async checkAssetManagement(context: RuleContext): Promise<ComplianceViolation | null> {
    const { contents } = context;

    const assetDocs = [
      'docs/asset-inventory.md',
      'docs/asset-management.md',
      'ASSET_INVENTORY.md',
      'docs/isms/assets.md',
    ];

    const hasAssetInventory = contents.some(
      file =>
        assetDocs.some(doc => file.path.toLowerCase().includes(doc.toLowerCase())) ||
        file.name.toLowerCase().includes('asset')
    );

    if (!hasAssetInventory) {
      return {
        rule: 'iso27001-asset-management',
        severity: 'medium',
        message: 'Asset inventory documentation not found',
        file: 'docs/',
        line: 0,
        recommendation:
          'Maintain asset inventory per A.5.9. Identify and document all information and information processing facilities associated with each asset.',
        autoFixable: false,
      };
    }

    return null;
  }

  private async checkAccessControl(context: RuleContext): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo, repository } = context;

    // Check branch protection rules
    let hasBranchProtection = false;
    try {
      const { data: branches } = await octokit.rest.repos.listBranches({
        owner,
        repo,
        protected: true,
      });

      if (branches && branches.length > 0) {
        hasBranchProtection = true;
      }
    } catch (error) {
      // Continue checking
    }

    if (!hasBranchProtection) {
      return {
        rule: 'iso27001-access-control',
        severity: 'high',
        message: 'No branch protection rules configured',
        file: 'repository settings',
        line: 0,
        recommendation:
          'Configure branch protection per A.5.15. Implement access control rules based on business and security requirements. Require code reviews and status checks before merging.',
        autoFixable: false,
      };
    }

    return null;
  }

  private async checkCryptography(context: RuleContext): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo, contents } = context;

    let hasCryptographicControls = false;
    const cryptoKeywords = ['encryption', 'aes', 'rsa', 'tls', 'ssl', 'crypto', 'cipher'];

    for (const file of contents) {
      if (
        file.type === 'file' &&
        (file.name.includes('config') ||
          file.name.includes('security') ||
          file.name.includes('crypto'))
      ) {
        try {
          const { data } = await octokit.rest.repos.getContent({
            owner,
            repo,
            path: file.path,
          });

          if ('content' in data) {
            const content = Buffer.from(data.content, 'base64').toString('utf-8').toLowerCase();

            if (cryptoKeywords.some(keyword => content.includes(keyword))) {
              hasCryptographicControls = true;
              break;
            }
          }
        } catch (error) {
          // Continue checking
        }
      }
    }

    if (!hasCryptographicControls) {
      return {
        rule: 'iso27001-cryptographic-controls',
        severity: 'critical',
        message: 'No cryptographic controls implemented',
        file: 'config/',
        line: 0,
        recommendation:
          'Implement cryptographic controls per A.8.24. Use appropriate encryption for sensitive data at rest and in transit. Use strong algorithms (AES-256, RSA-2048+, TLS 1.2+).',
        autoFixable: false,
      };
    }

    return null;
  }

  private async checkSecureDevelopment(context: RuleContext): Promise<ComplianceViolation | null> {
    const { contents } = context;

    const sdlcDocs = [
      'docs/sdlc.md',
      'docs/secure-development.md',
      'docs/development-lifecycle.md',
      'DEVELOPMENT.md',
      'docs/isms/sdlc.md',
    ];

    const hasSDLCDocs = contents.some(
      file =>
        sdlcDocs.some(doc => file.path.toLowerCase().includes(doc.toLowerCase())) ||
        file.name.toLowerCase().includes('sdlc') ||
        file.name.toLowerCase().includes('development')
    );

    if (!hasSDLCDocs) {
      return {
        rule: 'iso27001-secure-development',
        severity: 'high',
        message: 'Secure development lifecycle documentation not found',
        file: 'docs/',
        line: 0,
        recommendation:
          'Document secure SDLC per A.8.25. Include security requirements, secure coding standards, security testing in development, code review procedures, and deployment security.',
        autoFixable: false,
      };
    }

    return null;
  }

  private async checkChangeManagement(context: RuleContext): Promise<ComplianceViolation | null> {
    const { contents } = context;

    // Check for CONTRIBUTING.md or change management docs
    const changeManagementDocs = [
      'CONTRIBUTING.md',
      'docs/change-management.md',
      'docs/change-control.md',
      '.github/PULL_REQUEST_TEMPLATE.md',
    ];

    const hasChangeManagement = contents.some(file =>
      changeManagementDocs.some(doc => file.path.toLowerCase().includes(doc.toLowerCase()))
    );

    if (!hasChangeManagement) {
      return {
        rule: 'iso27001-change-management',
        severity: 'medium',
        message: 'Change management documentation not found',
        file: 'docs/',
        line: 0,
        recommendation:
          'Document change management per A.8.32. Define procedures for changes to systems, applications, and infrastructure. Include approval, testing, and rollback procedures.',
        autoFixable: false,
      };
    }

    return null;
  }

  private async checkVulnerabilityManagement(
    context: RuleContext
  ): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo, contents } = context;

    // Check for security scanning configuration
    const securityScanFiles = [
      '.github/workflows/security.yml',
      '.github/workflows/codeql.yml',
      '.snyk',
      'sonar-project.properties',
      'dependabot.yml',
      '.github/dependabot.yml',
    ];

    let hasVulnerabilityScanning = false;

    for (const file of contents) {
      if (securityScanFiles.some(scanFile => file.path.includes(scanFile))) {
        hasVulnerabilityScanning = true;
        break;
      }
    }

    // Check if Dependabot is enabled
    try {
      const { data: securityAnalysis } = await octokit.rest.repos.get({
        owner,
        repo,
      });

      if (
        securityAnalysis.security_and_analysis?.dependabot_security_updates?.status === 'enabled'
      ) {
        hasVulnerabilityScanning = true;
      }
    } catch (error) {
      // Continue checking
    }

    if (!hasVulnerabilityScanning) {
      return {
        rule: 'iso27001-vulnerability-management',
        severity: 'high',
        message: 'No vulnerability scanning configured',
        file: '.github/workflows/',
        line: 0,
        recommendation:
          'Implement vulnerability management per A.8.8. Configure automated security scanning (Dependabot, CodeQL, Snyk). Establish process for timely patching of vulnerabilities.',
        autoFixable: false,
      };
    }

    return null;
  }

  private async checkBackupManagement(context: RuleContext): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo, contents } = context;

    const backupDocs = [
      'docs/backup.md',
      'docs/backup-procedures.md',
      'docs/disaster-recovery.md',
      'docs/isms/backup.md',
    ];

    let hasBackupDocs = false;

    for (const file of contents) {
      if (
        backupDocs.some(doc => file.path.toLowerCase().includes(doc.toLowerCase())) ||
        file.name.toLowerCase().includes('backup')
      ) {
        hasBackupDocs = true;
        break;
      }

      // Check for backup configuration in config files
      if (file.name.includes('config') || file.name.includes('backup')) {
        try {
          const { data } = await octokit.rest.repos.getContent({
            owner,
            repo,
            path: file.path,
          });

          if ('content' in data) {
            const content = Buffer.from(data.content, 'base64').toString('utf-8').toLowerCase();

            if (content.includes('backup') || content.includes('snapshot')) {
              hasBackupDocs = true;
              break;
            }
          }
        } catch (error) {
          // Continue checking
        }
      }
    }

    if (!hasBackupDocs) {
      return {
        rule: 'iso27001-backup-management',
        severity: 'medium',
        message: 'Backup procedures not documented',
        file: 'docs/',
        line: 0,
        recommendation:
          'Document backup procedures per A.8.13. Define backup policy, backup schedule, retention period, testing procedures, and restoration procedures.',
        autoFixable: false,
      };
    }

    return null;
  }

  // Helper methods for file scanning

  private async checkHardcodedSecrets(
    filePath: string,
    content: string
  ): Promise<ComplianceViolation | null> {
    if (!this.isCodeFile(filePath)) return null;

    const secretPatterns = [
      /(?:api[_-]?key|apikey)\s*[:=]\s*['"][a-zA-Z0-9]{20,}['"]/gi,
      /(?:password|passwd|pwd)\s*[:=]\s*['"][^'"]{8,}['"]/gi,
      /(?:secret|token)\s*[:=]\s*['"][a-zA-Z0-9]{16,}['"]/gi,
      /AKIA[0-9A-Z]{16}/g, // AWS Access Key
      /ghp_[a-zA-Z0-9]{36}/g, // GitHub PAT
      /sk_live_[a-zA-Z0-9]{24,}/g, // Stripe key
    ];

    for (const pattern of secretPatterns) {
      if (pattern.test(content)) {
        return {
          rule: 'iso27001-cryptographic-controls',
          severity: 'critical',
          message: 'Hardcoded secrets detected in source code',
          file: filePath,
          line: 0,
          recommendation:
            'Remove hardcoded secrets per A.8.24. Use environment variables, secret management systems (HashiCorp Vault, AWS Secrets Manager), or secure key stores.',
          autoFixable: true,
        };
      }
    }

    return null;
  }

  private async checkInsecureCrypto(
    filePath: string,
    content: string
  ): Promise<ComplianceViolation | null> {
    if (!this.isCodeFile(filePath)) return null;

    // Check for weak/insecure cryptographic algorithms
    const weakCryptoPatterns = [
      /\bmd5\b/gi,
      /\bsha1\b/gi,
      /\bdes\b/gi,
      /\brc4\b/gi,
      /\bssl[_-]?v?[23]\b/gi,
      /\btls[_-]?v?1\.0\b/gi,
      /\btls[_-]?v?1\.1\b/gi,
    ];

    for (const pattern of weakCryptoPatterns) {
      if (pattern.test(content)) {
        return {
          rule: 'iso27001-cryptographic-controls',
          severity: 'high',
          message: 'Weak or deprecated cryptographic algorithm detected',
          file: filePath,
          line: 0,
          recommendation:
            'Use strong cryptography per A.8.24. Replace MD5/SHA1 with SHA-256+, DES/RC4 with AES-256, SSL with TLS 1.2+. Avoid deprecated algorithms.',
          autoFixable: false,
        };
      }
    }

    return null;
  }

  private isCodeFile(filename: string): boolean {
    const codeExtensions = [
      '.js',
      '.ts',
      '.py',
      '.java',
      '.go',
      '.rb',
      '.php',
      '.cs',
      '.cpp',
      '.c',
      '.yml',
      '.yaml',
      '.json',
      '.sh',
    ];
    return codeExtensions.some(ext => filename.endsWith(ext));
  }
}
