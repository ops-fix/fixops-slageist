/**
 * GDPR Compliance Rules
 * Based on EU General Data Protection Regulation (GDPR) 2016/679
 */

import { ComplianceViolation, ComplianceRule, RuleContext } from '../types'; // TODO: Check if this import is used
import { logger } from '../utils/logger';  // TODO: Check if this import is used
// TODO: Check if this import is used
export class GDPRRules {
  private rules: ComplianceRule[] = [
    {
      id: 'gdpr-pii-detection',
      framework: 'gdpr',
      title: 'Personal Data Detection',
      description: 'Detects personal data (PII) in code',
      severity: 'critical',
      requirement: 'Article 4(1) - Personal Data Definition',
      check: this.checkPIIInCode.bind(this),
    },
    {
      id: 'gdpr-consent-mechanism',
      framework: 'gdpr',
      title: 'Consent Mechanism',
      description: 'Verifies consent collection mechanisms',
      severity: 'high',
      requirement: 'Article 7 - Conditions for Consent',
      check: this.checkConsentMechanism.bind(this),
    },
    {
      id: 'gdpr-data-subject-rights',
      framework: 'gdpr',
      title: 'Data Subject Rights Implementation',
      description: 'Checks for right to access, erasure, portability APIs',
      severity: 'high',
      requirement: 'Articles 15-22 - Data Subject Rights',
      check: this.checkDataSubjectRights.bind(this),
    },
    {
      id: 'gdpr-privacy-policy',
      framework: 'gdpr',
      title: 'Privacy Policy Documentation',
      description: 'Ensures privacy policy exists and is accessible',
      severity: 'high',
      requirement: 'Articles 12-14 - Transparency',
      check: this.checkPrivacyPolicy.bind(this),
    },
    {
      id: 'gdpr-data-retention',
      framework: 'gdpr',
      title: 'Data Retention Policy',
      description: 'Verifies data retention policies are defined',
      severity: 'medium',
      requirement: 'Article 5(1)(e) - Storage Limitation',
      check: this.checkDataRetention.bind(this),
    },
    {
      id: 'gdpr-security-measures',
      framework: 'gdpr',
      title: 'Security of Processing',
      description: 'Checks encryption and pseudonymization',
      severity: 'critical',
      requirement: 'Article 32 - Security of Processing',
      check: this.checkSecurityMeasures.bind(this),
    },
    {
      id: 'gdpr-processing-records',
      framework: 'gdpr',
      title: 'Records of Processing Activities',
      description: 'Verifies processing records documentation',
      severity: 'medium',
      requirement: 'Article 30 - Records of Processing',
      check: this.checkProcessingRecords.bind(this),
    },
    {
      id: 'gdpr-breach-procedures',
      framework: 'gdpr',
      title: 'Data Breach Procedures',
      description: 'Ensures breach notification procedures are documented',
      severity: 'high',
      requirement: 'Articles 33-34 - Breach Notification',
      check: this.checkBreachProcedures.bind(this),
    },
  ];

  async scan(
    octokit: any,
    owner: string,
    repo: string,
    repository: any,
    contents: any
  ): Promise<ComplianceViolation[]> {
    logger.info(`Scanning repository ${owner}/${repo} for GDPR compliance`);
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
        logger.error(`Error checking GDPR rule ${rule.id}:`, error);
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

        // Check for PII in code
        const piiViolation = await this.checkPIIInFile(file.path, content);
        if (piiViolation) violations.push(piiViolation);

        // Check for cookie usage without consent
        const cookieViolation = await this.checkCookieConsent(file.path, content);
        if (cookieViolation) violations.push(cookieViolation);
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

  private async checkPIIInCode(context: RuleContext): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo, contents } = context;

    // PII patterns - emails, phone numbers, IP addresses, names, etc.
    const piiPatterns = [
      { pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, type: 'Email Address' },
      { pattern: /\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g, type: 'Phone Number' },
      { pattern: /\b(?:\d{1,3}\.){3}\d{1,3}\b/g, type: 'IP Address' },
      {
        pattern: /\b(?:name|full[_-]?name|first[_-]?name|last[_-]?name)\s*[:=]\s*['"][^'"]+['"]/gi,
        type: 'Personal Name',
      },
      {
        pattern: /\b(?:address|street|city|postal[_-]?code|zip[_-]?code)\s*[:=]/gi,
        type: 'Physical Address',
      },
      { pattern: /\b(?:cookie|session[_-]?id|user[_-]?id)\s*[:=]/gi, type: 'Online Identifier' },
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

            for (const { pattern, type } of piiPatterns) {
              if (pattern.test(content)) {
                return {
                  rule: 'gdpr-pii-detection',
                  severity: 'critical',
                  message: `Personal data (${type}) detected in code`,
                  file: file.path,
                  line: 0,
                  recommendation:
                    'Remove all personal data from source code per Article 25 (data protection by design). Use secure databases with proper access controls and encryption.',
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

  private async checkConsentMechanism(context: RuleContext): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo, contents } = context;

    const consentKeywords = [
      'consent',
      'cookie-consent',
      'gdpr-consent',
      'privacy-consent',
      'user-consent',
    ];
    let hasConsentMechanism = false;

    for (const file of contents) {
      if (file.type === 'file') {
        // Check file names for consent-related files
        if (consentKeywords.some(keyword => file.name.toLowerCase().includes(keyword))) {
          hasConsentMechanism = true;
          break;
        }

        // Check code content for consent implementation
        if (this.isCodeFile(file.name)) {
          try {
            const { data } = await octokit.rest.repos.getContent({
              owner,
              repo,
              path: file.path,
            });

            if ('content' in data) {
              const content = Buffer.from(data.content, 'base64').toString('utf-8').toLowerCase();

              if (
                (content.includes('consent') && content.includes('cookie')) ||
                content.includes('acceptcookies') ||
                content.includes('gdpr')
              ) {
                hasConsentMechanism = true;
                break;
              }
            }
          } catch (error) {
            // Continue checking
          }
        }
      }
    }

    if (!hasConsentMechanism) {
      return {
        rule: 'gdpr-consent-mechanism',
        severity: 'high',
        message: 'No consent collection mechanism found',
        file: 'src/',
        line: 0,
        recommendation:
          'Implement cookie/data consent mechanism per Article 7. Consent must be freely given, specific, informed, and unambiguous. Provide clear opt-in checkboxes (not pre-ticked).',
        autoFixable: false,
      };
    }

    return null;
  }

  private async checkDataSubjectRights(context: RuleContext): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo, contents } = context;

    // Look for API endpoints or documentation for GDPR rights
    const rightsKeywords = [
      'data-export',
      'data-deletion',
      'data-access',
      'right-to-erasure',
      'data-portability',
      'gdpr-api',
    ];

    let hasRightsImplementation = false;

    for (const file of contents) {
      if (file.type === 'file' && (this.isCodeFile(file.name) || file.name.includes('api'))) {
        try {
          const { data } = await octokit.rest.repos.getContent({
            owner,
            repo,
            path: file.path,
          });

          if ('content' in data) {
            const content = Buffer.from(data.content, 'base64').toString('utf-8').toLowerCase();

            // Check for GDPR rights endpoints
            if (
              rightsKeywords.some(keyword => content.includes(keyword)) ||
              (content.includes('/api') &&
                ((content.includes('delete') && content.includes('user')) ||
                  (content.includes('export') && content.includes('data')) ||
                  content.includes('erasure')))
            ) {
              hasRightsImplementation = true;
              break;
            }
          }
        } catch (error) {
          // Continue checking
        }
      }
    }

    if (!hasRightsImplementation) {
      return {
        rule: 'gdpr-data-subject-rights',
        severity: 'high',
        message: 'Data subject rights APIs not found',
        file: 'src/api/',
        line: 0,
        recommendation:
          'Implement APIs for data subject rights per Articles 15-22: Right to access (export data), right to erasure (deletion), right to rectification, right to data portability.',
        autoFixable: false,
      };
    }

    return null;
  }

  private async checkPrivacyPolicy(context: RuleContext): Promise<ComplianceViolation | null> {
    const { contents } = context;

    const privacyDocs = [
      'PRIVACY.md',
      'PRIVACY_POLICY.md',
      'docs/privacy.md',
      'docs/privacy-policy.md',
      'privacy.html',
    ];

    const hasPrivacyPolicy = contents.some(
      file =>
        privacyDocs.some(doc => file.path.toLowerCase().includes(doc.toLowerCase())) ||
        file.name.toLowerCase().includes('privacy')
    );

    if (!hasPrivacyPolicy) {
      return {
        rule: 'gdpr-privacy-policy',
        severity: 'high',
        message: 'Privacy policy documentation not found',
        file: 'docs/',
        line: 0,
        recommendation:
          'Create comprehensive privacy policy per Articles 12-14. Must include: identity of controller, purposes of processing, legal basis, retention periods, data subject rights, right to lodge complaint.',
        autoFixable: false,
      };
    }

    return null;
  }

  private async checkDataRetention(context: RuleContext): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo, contents } = context;

    const retentionConfigFiles = ['retention-policy', 'data-retention', 'lifecycle'];

    let hasRetentionPolicy = false;

    for (const file of contents) {
      if (retentionConfigFiles.some(keyword => file.path.toLowerCase().includes(keyword))) {
        hasRetentionPolicy = true;
        break;
      }

      // Check config files for retention settings
      if (file.name.includes('config') || file.name.includes('.env')) {
        try {
          const { data } = await octokit.rest.repos.getContent({
            owner,
            repo,
            path: file.path,
          });

          if ('content' in data) {
            const content = Buffer.from(data.content, 'base64').toString('utf-8').toLowerCase();

            if (
              content.includes('retention') ||
              content.includes('ttl') ||
              content.includes('expiry')
            ) {
              hasRetentionPolicy = true;
              break;
            }
          }
        } catch (error) {
          // Continue checking
        }
      }
    }

    if (!hasRetentionPolicy) {
      return {
        rule: 'gdpr-data-retention',
        severity: 'medium',
        message: 'Data retention policy not defined',
        file: 'config/',
        line: 0,
        recommendation:
          'Define data retention policies per Article 5(1)(e). Personal data must be kept only as long as necessary. Implement automatic deletion after retention period expires.',
        autoFixable: false,
      };
    }

    return null;
  }

  private async checkSecurityMeasures(context: RuleContext): Promise<ComplianceViolation | null> {
    const { octokit, owner, repo, contents } = context;

    let hasEncryption = false;
    let hasPseudonymization = false;

    for (const file of contents) {
      if (
        file.type === 'file' &&
        (file.name.includes('config') || file.name.includes('security'))
      ) {
        try {
          const { data } = await octokit.rest.repos.getContent({
            owner,
            repo,
            path: file.path,
          });

          if ('content' in data) {
            const content = Buffer.from(data.content, 'base64').toString('utf-8').toLowerCase();

            if (
              content.includes('encryption') ||
              content.includes('aes') ||
              content.includes('encrypt')
            ) {
              hasEncryption = true;
            }

            if (
              content.includes('pseudonym') ||
              content.includes('anonymize') ||
              content.includes('hash')
            ) {
              hasPseudonymization = true;
            }

            if (hasEncryption && hasPseudonymization) break;
          }
        } catch (error) {
          // Continue checking
        }
      }
    }

    if (!hasEncryption || !hasPseudonymization) {
      return {
        rule: 'gdpr-security-measures',
        severity: 'critical',
        message:
          `Missing security measures: ${!hasEncryption ? 'encryption' : ''} ${!hasPseudonymization ? 'pseudonymization' : ''}`.trim(),
        file: 'config/',
        line: 0,
        recommendation:
          'Implement appropriate security measures per Article 32: encryption of personal data, pseudonymization, ability to ensure confidentiality/integrity/availability/resilience.',
        autoFixable: false,
      };
    }

    return null;
  }

  private async checkProcessingRecords(context: RuleContext): Promise<ComplianceViolation | null> {
    const { contents } = context;

    const processingDocs = [
      'docs/processing-activities.md',
      'docs/data-processing.md',
      'docs/ropa.md', // Record of Processing Activities
      'PROCESSING_RECORDS.md',
    ];

    const hasProcessingRecords = contents.some(
      file =>
        processingDocs.some(doc => file.path.toLowerCase().includes(doc.toLowerCase())) ||
        (file.name.toLowerCase().includes('processing') && file.name.includes('.md'))
    );

    if (!hasProcessingRecords) {
      return {
        rule: 'gdpr-processing-records',
        severity: 'medium',
        message: 'Records of processing activities not found',
        file: 'docs/',
        line: 0,
        recommendation:
          'Maintain records of processing activities per Article 30. Document: purposes of processing, categories of data subjects and personal data, recipients, international transfers, retention periods, security measures.',
        autoFixable: false,
      };
    }

    return null;
  }

  private async checkBreachProcedures(context: RuleContext): Promise<ComplianceViolation | null> {
    const { contents } = context;

    const breachDocs = [
      'docs/breach-response.md',
      'docs/incident-response.md',
      'docs/security-incident.md',
      'BREACH_PROCEDURES.md',
    ];

    const hasBreachProcedures = contents.some(
      file =>
        breachDocs.some(doc => file.path.toLowerCase().includes(doc.toLowerCase())) ||
        file.name.toLowerCase().includes('breach') ||
        file.name.toLowerCase().includes('incident')
    );

    if (!hasBreachProcedures) {
      return {
        rule: 'gdpr-breach-procedures',
        severity: 'high',
        message: 'Data breach notification procedures not documented',
        file: 'docs/',
        line: 0,
        recommendation:
          'Document breach notification procedures per Articles 33-34. Must notify supervisory authority within 72 hours of breach. Include detection, assessment, notification, and mitigation procedures.',
        autoFixable: false,
      };
    }

    return null;
  }

  // Helper methods

  private async checkPIIInFile(
    filePath: string,
    content: string
  ): Promise<ComplianceViolation | null> {
    if (!this.isCodeFile(filePath)) return null;

    const piiPatterns = [
      /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
      /\b(?:\d{1,3}\.){3}\d{1,3}\b/g,
    ];

    for (const pattern of piiPatterns) {
      if (pattern.test(content)) {
        return {
          rule: 'gdpr-pii-detection',
          severity: 'critical',
          message: 'Personal data detected in source code',
          file: filePath,
          line: 0,
          recommendation: 'Remove personal data from code. Use secure storage per GDPR Article 32.',
          autoFixable: false,
        };
      }
    }

    return null;
  }

  private async checkCookieConsent(
    filePath: string,
    content: string
  ): Promise<ComplianceViolation | null> {
    if (!this.isCodeFile(filePath)) return null;

    // Check for cookie usage without consent mechanism
    if (content.includes('document.cookie') || content.includes('setCookie')) {
      if (!content.toLowerCase().includes('consent') && !content.toLowerCase().includes('accept')) {
        return {
          rule: 'gdpr-consent-mechanism',
          severity: 'high',
          message: 'Cookie usage without consent mechanism',
          file: filePath,
          line: 0,
          recommendation: 'Implement cookie consent per GDPR Article 7 and ePrivacy Directive.',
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
      '.html',
      '.vue',
      '.jsx',
      '.tsx',
    ];
    return codeExtensions.some(ext => filename.endsWith(ext));
  }
}
