/**
 * HIPAA Compliance Rules
 * Based on HIPAA Security Rule 45 CFR Part 164
 */

import { ComplianceViolation, ComplianceRule, RuleContext } from '../types'; // TODO: Check if this import is used
import { logger } from '../utils/logger';  // TODO: Check if this import is used
// TODO: Check if this import is used
export class HIPAARules {
  private rules: ComplianceRule[] = [
    {
      id: 'hipaa-phi-detection',
      framework: 'hipaa',
      title: 'Protected Health Information Detection',
      description: 'Detects potential PHI (SSN, MRN, DOB) in code',
      severity: 'critical',
      requirement: '§164.312(a)(1) - Access Control',
      check: this.checkPHIInCode.bind(this),
    },
    {
      id: 'hipaa-encryption-required',
      framework: 'hipaa',
      title: 'Encryption Requirements',
      description: 'Ensures encryption is used for PHI at rest and in transit',
      severity: 'high',
      requirement: '§164.312(a)(2)(iv) - Encryption and Decryption',
      check: this.checkEncryptionConfiguration.bind(this),
    },
    {
      id: 'hipaa-access-controls',
      framework: 'hipaa',
      title: 'Technical Access Controls',
      description: 'Verifies access control mechanisms are documented',
      severity: 'high',
      requirement: '§164.312(a)(1) - Access Control',
      check: this.checkAccessControls.bind(this),
    },
    {
      id: 'hipaa-audit-controls',
      framework: 'hipaa',
      title: 'Audit Controls and Logging',
      description: 'Ensures audit logging is configured for PHI access',
      severity: 'high',
      requirement: '§164.312(b) - Audit Controls',
      check: this.checkAuditLogging.bind(this),
    },
    {
      id: 'hipaa-authentication',
      framework: 'hipaa',
      title: 'Person or Entity Authentication',
      description: 'Verifies strong authentication mechanisms',
      severity: 'high',
      requirement: '§164.312(d) - Person or Entity Authentication',
      check: this.checkAuthentication.bind(this),
    },
    {
      id: 'hipaa-transmission-security',
      framework: 'hipaa',
      title: 'Transmission Security',
      description: 'Ensures PHI transmission is encrypted (TLS/SSL)',
      severity: 'critical',
      requirement: '§164.312(e)(1) - Transmission Security',
      check: this.checkTransmissionSecurity.bind(this),
    },
    {
      id: 'hipaa-data-integrity',
      framework: 'hipaa',
      title: 'Integrity Controls',
      description: 'Verifies mechanisms to ensure data integrity',
      severity: 'medium',
      requirement: '§164.312(c)(1) - Integrity',
      check: this.checkDataIntegrity.bind(this),
    },
  ];

  async scan(
    octokit: any,
    owner: string,
    repo: string,
    repository: any,
    contents: any
  ): Promise<ComplianceViolation[]> {
    logger.info(`Scanning repository ${owner}/${repo} for HIPAA compliance`);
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
        logger.error(`Error checking HIPAA rule ${rule.id}:`, error);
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

        // Check for PHI in code
        const phiViolation = await this.checkPHIInFile(file.path, content);
        if (phiViolation) violations.push(phiViolation);

        // Check for unencrypted PHI transmission
        const transmissionViolation = await this.checkTransmissionInFile(file.path, content);
        if (transmissionViolation) violations.push(transmissionViolation);
      }
    } catch (error) {
      // File might be too large or binary
      logger.debug(`Could not scan file ${file.path}:`, error);
    }

    return violations;
  }

  getTotalRules(): number {
    return this.rules.length;
  }

  // Rule implementations

  private async checkPHIInCode(context: RuleContext): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo, contents } = context;

    // PHI patterns - Social Security Numbers, Medical Record Numbers, Dates of Birth
    const phiPatterns = [
      { pattern: /\b\d{3}-\d{2}-\d{4}\b/g, type: 'SSN' },
      { pattern: /\b\d{9}\b/g, type: 'SSN (no hyphens)' },
      { pattern: /\b(?:ssn|social[_-]?security)\s*[:=]\s*['"]?\d+['"]?/gi, type: 'SSN variable' },
      {
        pattern: /\b(?:mrn|medical[_-]?record|patient[_-]?id)\s*[:=]\s*['"]?[A-Z0-9]+['"]?/gi,
        type: 'Medical Record Number',
      },
      { pattern: /\b(?:dob|date[_-]?of[_-]?birth|birth[_-]?date)\s*[:=]/gi, type: 'Date of Birth' },
      {
        pattern: /\b(?:diagnosis|condition|medication|prescription)\s*[:=]/gi,
        type: 'Health Information',
      },
    ];

    for (const file of contents) {
      if (file.type === 'file' && this.isCodeFile(file.name)) {
        try {
          const { data } = await octokit.rest.repos.getContent({
            owner,
            repo,
            path: file.path,
          });

          if ('content' in data) {
            const content = Buffer.from(data.content, 'base64').toString('utf-8');

            for (const { pattern, type } of phiPatterns) {
              if (pattern.test(content)) {
                return {
                  rule: 'hipaa-phi-detection',
                  severity: 'critical',
                  message: `Potential PHI (${type}) detected in code`,
                  file: file.path,
                  line: 0,
                  recommendation:
                    'Remove all Protected Health Information from code. Use secure vaults or encrypted databases for PHI storage. Implement proper access controls per §164.312(a)(1).',
                  autoFixable: false,
                };
              }
            }
          }
        } catch (error) {
          // Continue checking other files
        }
      }
    }

    return null;
  }

  private async checkEncryptionConfiguration(
    context: RuleContext
  ): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo, contents } = context;

    const encryptionConfigFiles = [
      'config/encryption.yml',
      'config/encryption.json',
      '.env',
      'docker-compose.yml',
      'application.properties',
      'application.yml',
    ];

    let hasEncryptionConfig = false;
    let violationFile = '';

    for (const file of contents) {
      if (encryptionConfigFiles.includes(file.name) || file.name.includes('security')) {
        try {
          const { data } = await octokit.rest.repos.getContent({
            owner,
            repo,
            path: file.path,
          });

          if ('content' in data) {
            const content = Buffer.from(data.content, 'base64').toString('utf-8').toLowerCase();

            // Check for encryption configuration
            if (
              content.includes('encryption') ||
              content.includes('aes-256') ||
              content.includes('encrypt_at_rest') ||
              content.includes('tls') ||
              content.includes('ssl')
            ) {
              hasEncryptionConfig = true;
            } else {
              violationFile = file.path;
            }
          }
        } catch (error) {
          // Continue checking
        }
      }
    }

    if (!hasEncryptionConfig) {
      return {
        rule: 'hipaa-encryption-required',
        severity: 'high',
        message: 'No encryption configuration found for PHI protection',
        file: violationFile || 'config/',
        line: 0,
        recommendation:
          'Implement AES-256 encryption for PHI at rest and TLS 1.2+ for PHI in transit per §164.312(a)(2)(iv). Document encryption keys management.',
        autoFixable: false,
      };
    }

    return null;
  }

  private async checkAccessControls(context: RuleContext): Promise<ComplianceViolation | null> {
    const { contents } = context;

    const accessControlDocs = [
      'docs/access-control.md',
      'docs/security/access-control.md',
      'SECURITY.md',
      'docs/HIPAA_ACCESS_CONTROLS.md',
    ];

    const hasAccessControlDoc = contents.some(file =>
      accessControlDocs.some(doc => file.path.toLowerCase().includes(doc.toLowerCase()))
    );

    if (!hasAccessControlDoc) {
      return {
        rule: 'hipaa-access-controls',
        severity: 'high',
        message: 'Missing access control documentation',
        file: 'docs/',
        line: 0,
        recommendation:
          'Create comprehensive access control documentation per §164.312(a)(1). Include: unique user IDs, emergency access procedures, automatic logoff, encryption of PHI.',
        autoFixable: false,
      };
    }

    return null;
  }

  private async checkAuditLogging(context: RuleContext): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo, contents } = context;

    const loggingConfigPatterns = [/logging[._-]?config/i, /log4j/i, /winston/i, /audit[._-]?log/i];

    let hasAuditLogging = false;

    for (const file of contents) {
      if (
        loggingConfigPatterns.some(pattern => pattern.test(file.name)) ||
        file.name.includes('logging') ||
        file.path.includes('logging')
      ) {
        try {
          const { data } = await octokit.rest.repos.getContent({
            owner,
            repo,
            path: file.path,
          });

          if ('content' in data) {
            const content = Buffer.from(data.content, 'base64').toString('utf-8').toLowerCase();

            // Check for audit logging configuration
            if (
              content.includes('audit') ||
              (content.includes('log') && (content.includes('access') || content.includes('phi')))
            ) {
              hasAuditLogging = true;
              break;
            }
          }
        } catch (error) {
          // Continue checking
        }
      }
    }

    if (!hasAuditLogging) {
      return {
        rule: 'hipaa-audit-controls',
        severity: 'high',
        message: 'No audit logging configuration found for PHI access',
        file: 'config/',
        line: 0,
        recommendation:
          'Implement comprehensive audit logging per §164.312(b). Log all PHI access, modifications, and deletions with timestamps and user identification.',
        autoFixable: false,
      };
    }

    return null;
  }

  private async checkAuthentication(context: RuleContext): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo, contents } = context;

    const authFiles = contents.filter(
      file =>
        file.name.includes('auth') || file.name.includes('login') || file.name.includes('security')
    );

    if (authFiles.length === 0) {
      return {
        rule: 'hipaa-authentication',
        severity: 'high',
        message: 'No authentication configuration found',
        file: 'src/',
        line: 0,
        recommendation:
          'Implement strong authentication per §164.312(d). Use multi-factor authentication, password complexity requirements, and session management for PHI access.',
        autoFixable: false,
      };
    }

    // Check for weak authentication patterns
    for (const file of authFiles) {
      try {
        const { data } = await octokit.rest.repos.getContent({
          owner,
          repo,
          path: file.path,
        });

        if ('content' in data) {
          const content = Buffer.from(data.content, 'base64').toString('utf-8').toLowerCase();

          // Check for weak authentication
          const weakPatterns = [
            /password\s*===?\s*['"][^'"]+['"]/g,
            /auth\s*=\s*false/g,
            /bypass.*auth/g,
          ];

          for (const pattern of weakPatterns) {
            if (pattern.test(content)) {
              return {
                rule: 'hipaa-authentication',
                severity: 'critical',
                message: 'Weak or bypassed authentication detected',
                file: file.path,
                line: 0,
                recommendation:
                  'Remove authentication bypasses. Implement strong authentication mechanisms per §164.312(d) including MFA and secure session management.',
                autoFixable: false,
              };
            }
          }
        }
      } catch (error) {
        // Continue checking
      }
    }

    return null;
  }

  private async checkTransmissionSecurity(
    context: RuleContext
  ): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo, contents } = context;

    // Check for HTTP usage without HTTPS
    const configFiles = contents.filter(
      file =>
        file.name.includes('config') ||
        file.name.includes('.env') ||
        file.name === 'docker-compose.yml' ||
        file.name.includes('nginx') ||
        file.name.includes('server')
    );

    for (const file of configFiles) {
      try {
        const { data } = await octokit.rest.repos.getContent({
          owner,
          repo,
          path: file.path,
        });

        if ('content' in data) {
          const content = Buffer.from(data.content, 'base64').toString('utf-8');

          // Check for insecure HTTP endpoints
          const httpPattern = /(?:url|endpoint|api[_-]?url)\s*[:=]\s*['"]http:\/\/[^'"]+['"]/gi;
          const noTLSPattern = /tls[_-]?enabled\s*[:=]\s*(?:false|0)/gi;

          if (httpPattern.test(content) || noTLSPattern.test(content)) {
            return {
              rule: 'hipaa-transmission-security',
              severity: 'critical',
              message: 'Insecure HTTP transmission detected (TLS/SSL not enforced)',
              file: file.path,
              line: 0,
              recommendation:
                'Use HTTPS/TLS 1.2+ for all PHI transmission per §164.312(e)(1). Configure SSL certificates and disable insecure protocols.',
              autoFixable: false,
            };
          }
        }
      } catch (error) {
        // Continue checking
      }
    }

    return null;
  }

  private async checkDataIntegrity(context: RuleContext): Promise<ComplianceViolation | null> {
    const { contents } = context;

    const integrityDocs = [
      'docs/data-integrity.md',
      'docs/security/integrity.md',
      'docs/HIPAA_INTEGRITY.md',
    ];

    const hasIntegrityDoc = contents.some(
      file =>
        integrityDocs.some(doc => file.path.toLowerCase().includes(doc.toLowerCase())) ||
        file.name.toLowerCase().includes('integrity')
    );

    if (!hasIntegrityDoc) {
      return {
        rule: 'hipaa-data-integrity',
        severity: 'medium',
        message: 'Missing data integrity controls documentation',
        file: 'docs/',
        line: 0,
        recommendation:
          'Document data integrity mechanisms per §164.312(c)(1). Include checksums, digital signatures, and validation procedures for PHI.',
        autoFixable: false,
      };
    }

    return null;
  }

  // Helper methods

  private async checkPHIInFile(
    filePath: string,
    content: string
  ): Promise<ComplianceViolation | null> {
    if (!this.isCodeFile(filePath)) return null;

    const phiPatterns = [
      /\b\d{3}-\d{2}-\d{4}\b/g,
      /\b(?:ssn|social[_-]?security)\s*[:=]/gi,
      /\b(?:mrn|medical[_-]?record)\s*[:=]/gi,
    ];

    for (const pattern of phiPatterns) {
      if (pattern.test(content)) {
        return {
          rule: 'hipaa-phi-detection',
          severity: 'critical',
          message: 'Potential PHI detected in source code',
          file: filePath,
          line: 0,
          recommendation: 'Remove PHI from code. Use secure storage and access controls.',
          autoFixable: false,
        };
      }
    }

    return null;
  }

  private async checkTransmissionInFile(
    filePath: string,
    content: string
  ): Promise<ComplianceViolation | null> {
    if (!this.isCodeFile(filePath)) return null;

    const httpPattern = /http:\/\/[^\s'"]+/gi;
    if (httpPattern.test(content) && content.toLowerCase().includes('patient')) {
      return {
        rule: 'hipaa-transmission-security',
        severity: 'critical',
        message: 'Insecure HTTP transmission in patient/PHI-related code',
        file: filePath,
        line: 0,
        recommendation: 'Use HTTPS for all PHI transmission per §164.312(e)(1).',
        autoFixable: false,
      };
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
    ];
    return codeExtensions.some(ext => filename.endsWith(ext));
  }
}
