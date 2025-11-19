/**
 * GDPR Rules Tests
 *
 * Tests all 8 GDPR compliance rules
 */

import { GDPRRules } from '../../src/rules/gdpr';
import { Octokit } from 'octokit';

describe('GDPRRules', () => {
  let gdprRules: GDPRRules;
  let mockOctokit: jest.Mocked<Octokit>;

  beforeEach(() => {
    gdprRules = new GDPRRules();
    mockOctokit = {
      rest: {
        repos: {
          getContent: jest.fn(),
        },
      },
    } as any;
  });

  describe('Rule Metadata', () => {
    it('should have 8 GDPR rules', () => {
      expect(gdprRules.getTotalRules()).toBe(8);
    });
  });

  describe('PII Detection', () => {
    it('should detect email addresses', async () => {
      const mockContents = [
        { type: 'file', name: 'user.ts', path: 'src/user.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const email = "user@example.com";').toString('base64'),
        },
      } as any);

      const violations = await gdprRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const piiViolation = violations.find(v => v.rule === 'gdpr-pii-detection');
      expect(piiViolation).toBeDefined();
      expect(piiViolation?.severity).toBe('critical');
      expect(piiViolation?.message).toContain('Personal data');
    });

    it('should detect phone numbers', async () => {
      const mockContents = [
        { type: 'file', name: 'contact.ts', path: 'src/contact.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const phone = "+1-555-123-4567";').toString('base64'),
        },
      } as any);

      const violations = await gdprRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'gdpr-pii-detection')).toBe(true);
    });

    it('should detect IP addresses', async () => {
      const mockContents = [
        { type: 'file', name: 'tracking.ts', path: 'src/tracking.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const userIP = "192.168.1.1";').toString('base64'),
        },
      } as any);

      const violations = await gdprRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'gdpr-pii-detection')).toBe(true);
    });

    it('should not flag non-PII content', async () => {
      const mockContents = [
        { type: 'file', name: 'config.ts', path: 'src/config.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const apiUrl = "https://api.example.com";').toString('base64'),
        },
      } as any);

      const violations = await gdprRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'gdpr-pii-detection')).toBe(false);
    });
  });

  describe('Consent Mechanism', () => {
    it('should require consent implementation', async () => {
      const mockContents = [
        { type: 'file', name: 'app.ts', path: 'src/app.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('function collectData() { }').toString('base64'),
        },
      } as any);

      const violations = await gdprRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const consentViolation = violations.find(v => v.rule === 'gdpr-consent-mechanism');
      expect(consentViolation).toBeDefined();
      expect(consentViolation?.severity).toBe('high');
    });

    it('should pass with consent implementation', async () => {
      const mockContents = [
        { type: 'file', name: 'consent.ts', path: 'src/consent.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('function checkConsent() { return user.hasConsented; }').toString('base64'),
        },
      } as any);

      const violations = await gdprRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'gdpr-consent-mechanism')).toBe(false);
    });
  });

  describe('Data Subject Rights', () => {
    it('should require data subject rights APIs', async () => {
      const mockContents = [
        { type: 'file', name: 'api.ts', path: 'src/api.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('function getUserData() { }').toString('base64'),
        },
      } as any);

      const violations = await gdprRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const rightsViolation = violations.find(v => v.rule === 'gdpr-data-subject-rights');
      expect(rightsViolation).toBeDefined();
      expect(rightsViolation?.severity).toBe('high');
    });

    it('should pass with right to access implementation', async () => {
      const mockContents = [
        { type: 'file', name: 'rights.ts', path: 'src/rights.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('function exportUserData() { return user.getAllData(); }').toString('base64'),
        },
      } as any);

      const violations = await gdprRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'gdpr-data-subject-rights')).toBe(false);
    });

    it('should pass with right to erasure implementation', async () => {
      const mockContents = [
        { type: 'file', name: 'deletion.ts', path: 'src/deletion.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('function deleteUserData() { user.delete(); }').toString('base64'),
        },
      } as any);

      const violations = await gdprRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'gdpr-data-subject-rights')).toBe(false);
    });
  });

  describe('Privacy Policy', () => {
    it('should require privacy policy documentation', async () => {
      const mockContents = [
        { type: 'file', name: 'README.md', path: 'README.md' },
      ];

      mockOctokit.rest.repos.getContent.mockRejectedValue({ status: 404 });

      const violations = await gdprRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const policyViolation = violations.find(v => v.rule === 'gdpr-privacy-policy');
      expect(policyViolation).toBeDefined();
      expect(policyViolation?.severity).toBe('high');
    });

    it('should pass with PRIVACY.md', async () => {
      const mockContents = [
        { type: 'file', name: 'PRIVACY.md', path: 'PRIVACY.md' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('# Privacy Policy\nWe collect...').toString('base64'),
        },
      } as any);

      const violations = await gdprRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'gdpr-privacy-policy')).toBe(false);
    });
  });

  describe('Data Retention', () => {
    it('should require data retention policy', async () => {
      const mockContents = [
        { type: 'file', name: 'app.ts', path: 'src/app.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('function storeData() { }').toString('base64'),
        },
      } as any);

      const violations = await gdprRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const retentionViolation = violations.find(v => v.rule === 'gdpr-data-retention');
      expect(retentionViolation).toBeDefined();
      expect(retentionViolation?.severity).toBe('medium');
    });

    it('should pass with retention policy', async () => {
      const mockContents = [
        { type: 'file', name: 'retention.ts', path: 'src/retention.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const RETENTION_DAYS = 90; deleteAfter(RETENTION_DAYS);').toString('base64'),
        },
      } as any);

      const violations = await gdprRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'gdpr-data-retention')).toBe(false);
    });
  });

  describe('Security Measures', () => {
    it('should require encryption for personal data', async () => {
      const mockContents = [
        { type: 'file', name: 'storage.ts', path: 'src/storage.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('database.save(userData);').toString('base64'),
        },
      } as any);

      const violations = await gdprRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const securityViolation = violations.find(v => v.rule === 'gdpr-security-measures');
      expect(securityViolation).toBeDefined();
      expect(securityViolation?.severity).toBe('critical');
    });

    it('should pass with encryption implementation', async () => {
      const mockContents = [
        { type: 'file', name: 'encryption.ts', path: 'src/encryption.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const encrypted = encrypt(userData, AES256);').toString('base64'),
        },
      } as any);

      const violations = await gdprRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'gdpr-security-measures')).toBe(false);
    });

    it('should pass with pseudonymization', async () => {
      const mockContents = [
        { type: 'file', name: 'pseudo.ts', path: 'src/pseudo.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const pseudonym = pseudonymize(userData);').toString('base64'),
        },
      } as any);

      const violations = await gdprRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'gdpr-security-measures')).toBe(false);
    });
  });

  describe('Processing Records', () => {
    it('should require processing records documentation', async () => {
      const mockContents = [
        { type: 'file', name: 'README.md', path: 'README.md' },
      ];

      mockOctokit.rest.repos.getContent.mockRejectedValue({ status: 404 });

      const violations = await gdprRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const recordsViolation = violations.find(v => v.rule === 'gdpr-processing-records');
      expect(recordsViolation).toBeDefined();
      expect(recordsViolation?.severity).toBe('medium');
    });

    it('should pass with ROPA documentation', async () => {
      const mockContents = [
        { type: 'file', name: 'ROPA.md', path: 'docs/ROPA.md' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('# Records of Processing Activities').toString('base64'),
        },
      } as any);

      const violations = await gdprRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'gdpr-processing-records')).toBe(false);
    });
  });

  describe('Breach Procedures', () => {
    it('should require breach notification procedures', async () => {
      const mockContents = [
        { type: 'file', name: 'README.md', path: 'README.md' },
      ];

      mockOctokit.rest.repos.getContent.mockRejectedValue({ status: 404 });

      const violations = await gdprRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const breachViolation = violations.find(v => v.rule === 'gdpr-breach-procedures');
      expect(breachViolation).toBeDefined();
      expect(breachViolation?.severity).toBe('high');
    });

    it('should pass with incident response plan', async () => {
      const mockContents = [
        { type: 'file', name: 'INCIDENT_RESPONSE.md', path: 'docs/INCIDENT_RESPONSE.md' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('# Data Breach Notification\n72 hours...').toString('base64'),
        },
      } as any);

      const violations = await gdprRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'gdpr-breach-procedures')).toBe(false);
    });
  });

  describe('File Scanning', () => {
    it('should scan individual files for PII', async () => {
      const mockFile = {
        path: 'src/user.ts',
        size: 1000,
      };

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          content: Buffer.from('const email = "user@example.com";').toString('base64'),
        },
      } as any);

      const violations = await gdprRules.scanFile(
        mockOctokit,
        'test-owner',
        'test-repo',
        mockFile
      );

      expect(violations.length).toBeGreaterThan(0);
      expect(violations[0].file).toBe('src/user.ts');
    });

    it('should detect cookie usage without consent', async () => {
      const mockFile = {
        path: 'src/tracking.ts',
        size: 1000,
      };

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          content: Buffer.from('document.cookie = "user_id=123";').toString('base64'),
        },
      } as any);

      const violations = await gdprRules.scanFile(
        mockOctokit,
        'test-owner',
        'test-repo',
        mockFile
      );

      expect(violations.length).toBeGreaterThan(0);
    });

    it('should skip large files', async () => {
      const largeFile = {
        path: 'large.ts',
        size: 2000000,
      };

      const violations = await gdprRules.scanFile(
        mockOctokit,
        'test-owner',
        'test-repo',
        largeFile
      );

      expect(violations).toEqual([]);
    });
  });

  describe('Error Handling', () => {
    it('should handle API errors gracefully', async () => {
      const mockContents = [
        { type: 'file', name: 'test.ts', path: 'src/test.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockRejectedValue(new Error('API Error'));

      const violations = await gdprRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(Array.isArray(violations)).toBe(true);
    });
  });

  describe('Recommendations', () => {
    it('should provide GDPR article references', async () => {
      const mockContents = [
        { type: 'file', name: 'user.ts', path: 'src/user.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const email = "user@example.com";').toString('base64'),
        },
      } as any);

      const violations = await gdprRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const piiViolation = violations.find(v => v.rule === 'gdpr-pii-detection');
      expect(piiViolation?.recommendation).toBeDefined();
      expect(piiViolation?.recommendation).toContain('Article');
    });
  });
});
