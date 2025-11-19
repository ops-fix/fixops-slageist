/**
 * HIPAA Rules Tests
 *
 * Tests all 7 HIPAA compliance rules
 */

import { HIPAARules } from '../../src/rules/hipaa';
import { Octokit } from 'octokit';

describe('HIPAARules', () => {
  let hipaaRules: HIPAARules;
  let mockOctokit: jest.Mocked<Octokit>;

  beforeEach(() => {
    hipaaRules = new HIPAARules();
    mockOctokit = {
      rest: {
        repos: {
          getContent: jest.fn(),
        },
      },
    } as any;
  });

  describe('Rule Metadata', () => {
    it('should have 7 HIPAA rules', () => {
      expect(hipaaRules.getTotalRules()).toBe(7);
    });
  });

  describe('PHI Detection', () => {
    it('should detect Social Security Numbers (SSN)', async () => {
      const mockContents = [
        { type: 'file', name: 'patient.ts', path: 'src/patient.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const ssn = "123-45-6789";').toString('base64'),
        },
      } as any);

      const violations = await hipaaRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        { default_branch: 'main' },
        mockContents
      );

      const phiViolation = violations.find(v => v.rule === 'hipaa-phi-detection');
      expect(phiViolation).toBeDefined();
      expect(phiViolation?.severity).toBe('critical');
      expect(phiViolation?.message).toContain('PHI');
      expect(phiViolation?.message).toContain('SSN');
    });

    it('should detect SSN without hyphens', async () => {
      const mockContents = [
        { type: 'file', name: 'data.ts', path: 'src/data.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const ssn = 123456789;').toString('base64'),
        },
      } as any);

      const violations = await hipaaRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'hipaa-phi-detection')).toBe(true);
    });

    it('should detect Medical Record Numbers (MRN)', async () => {
      const mockContents = [
        { type: 'file', name: 'records.ts', path: 'src/records.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const mrn = "MRN12345";').toString('base64'),
        },
      } as any);

      const violations = await hipaaRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const mrnViolation = violations.find(v =>
        v.rule === 'hipaa-phi-detection' && v.message.includes('Medical Record')
      );
      expect(mrnViolation).toBeDefined();
    });

    it('should detect Date of Birth (DOB)', async () => {
      const mockContents = [
        { type: 'file', name: 'patient.ts', path: 'src/patient.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const dob = "1990-01-01";').toString('base64'),
        },
      } as any);

      const violations = await hipaaRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v =>
        v.rule === 'hipaa-phi-detection' && v.message.includes('Birth')
      )).toBe(true);
    });

    it('should detect health information', async () => {
      const mockContents = [
        { type: 'file', name: 'medical.ts', path: 'src/medical.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const diagnosis = "Type 2 Diabetes";').toString('base64'),
        },
      } as any);

      const violations = await hipaaRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v =>
        v.rule === 'hipaa-phi-detection' && v.message.includes('Health Information')
      )).toBe(true);
    });

    it('should not flag non-PHI content', async () => {
      const mockContents = [
        { type: 'file', name: 'utils.ts', path: 'src/utils.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const userName = "John Doe";').toString('base64'),
        },
      } as any);

      const violations = await hipaaRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'hipaa-phi-detection')).toBe(false);
    });
  });

  describe('Encryption Requirements', () => {
    it('should detect missing encryption configuration', async () => {
      const mockContents = [
        { type: 'file', name: 'README.md', path: 'README.md' },
      ];

      mockOctokit.rest.repos.getContent.mockRejectedValue({ status: 404 });

      const violations = await hipaaRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const encryptionViolation = violations.find(v => v.rule === 'hipaa-encryption-required');
      expect(encryptionViolation).toBeDefined();
      expect(encryptionViolation?.severity).toBe('high');
    });

    it('should pass when encryption config exists', async () => {
      const mockContents = [
        { type: 'file', name: 'encryption.yml', path: 'config/encryption.yml' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('encryption: AES-256').toString('base64'),
        },
      } as any);

      const violations = await hipaaRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'hipaa-encryption-required')).toBe(false);
    });
  });

  describe('Access Controls', () => {
    it('should require access control documentation', async () => {
      const mockContents = [
        { type: 'file', name: 'README.md', path: 'README.md' },
      ];

      mockOctokit.rest.repos.getContent.mockRejectedValue({ status: 404 });

      const violations = await hipaaRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const accessControlViolation = violations.find(v => v.rule === 'hipaa-access-controls');
      expect(accessControlViolation).toBeDefined();
      expect(accessControlViolation?.severity).toBe('high');
    });

    it('should pass when access controls are documented', async () => {
      const mockContents = [
        { type: 'file', name: 'ACCESS_CONTROL.md', path: 'docs/ACCESS_CONTROL.md' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('# Access Control Policy\nRole-based access control...').toString('base64'),
        },
      } as any);

      const violations = await hipaaRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'hipaa-access-controls')).toBe(false);
    });
  });

  describe('Audit Controls and Logging', () => {
    it('should require audit logging configuration', async () => {
      const mockContents = [
        { type: 'file', name: 'app.ts', path: 'src/app.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('console.log("no audit logging");').toString('base64'),
        },
      } as any);

      const violations = await hipaaRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const auditViolation = violations.find(v => v.rule === 'hipaa-audit-controls');
      expect(auditViolation).toBeDefined();
      expect(auditViolation?.severity).toBe('high');
    });

    it('should pass when audit logging is configured', async () => {
      const mockContents = [
        { type: 'file', name: 'logging.ts', path: 'src/logging.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('auditLogger.log({ action: "access", resource: "phi" });').toString('base64'),
        },
      } as any);

      const violations = await hipaaRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'hipaa-audit-controls')).toBe(false);
    });
  });

  describe('Authentication', () => {
    it('should require strong authentication', async () => {
      const mockContents = [
        { type: 'file', name: 'auth.ts', path: 'src/auth.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('if (password === "admin123") { login(); }').toString('base64'),
        },
      } as any);

      const violations = await hipaaRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const authViolation = violations.find(v => v.rule === 'hipaa-authentication');
      expect(authViolation).toBeDefined();
      expect(authViolation?.severity).toBe('high');
    });

    it('should pass with MFA configuration', async () => {
      const mockContents = [
        { type: 'file', name: 'auth.ts', path: 'src/auth.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('mfa.verify(token) && biometric.verify()').toString('base64'),
        },
      } as any);

      const violations = await hipaaRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'hipaa-authentication')).toBe(false);
    });
  });

  describe('Transmission Security', () => {
    it('should detect unencrypted HTTP transmission', async () => {
      const mockContents = [
        { type: 'file', name: 'api.ts', path: 'src/api.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('fetch("http://api.example.com/patients");').toString('base64'),
        },
      } as any);

      const violations = await hipaaRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const transmissionViolation = violations.find(v => v.rule === 'hipaa-transmission-security');
      expect(transmissionViolation).toBeDefined();
      expect(transmissionViolation?.severity).toBe('critical');
    });

    it('should pass with HTTPS transmission', async () => {
      const mockContents = [
        { type: 'file', name: 'api.ts', path: 'src/api.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('fetch("https://api.example.com/patients");').toString('base64'),
        },
      } as any);

      const violations = await hipaaRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'hipaa-transmission-security')).toBe(false);
    });

    it('should detect weak TLS configuration', async () => {
      const mockContents = [
        { type: 'file', name: 'server.ts', path: 'src/server.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('minVersion: "TLSv1.0"').toString('base64'),
        },
      } as any);

      const violations = await hipaaRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'hipaa-transmission-security')).toBe(true);
    });
  });

  describe('Data Integrity', () => {
    it('should require data integrity controls', async () => {
      const mockContents = [
        { type: 'file', name: 'data.ts', path: 'src/data.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('database.save(data);').toString('base64'),
        },
      } as any);

      const violations = await hipaaRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const integrityViolation = violations.find(v => v.rule === 'hipaa-data-integrity');
      expect(integrityViolation).toBeDefined();
      expect(integrityViolation?.severity).toBe('medium');
    });

    it('should pass with checksums or hashing', async () => {
      const mockContents = [
        { type: 'file', name: 'integrity.ts', path: 'src/integrity.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const hash = crypto.createHash("sha256").update(data);').toString('base64'),
        },
      } as any);

      const violations = await hipaaRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'hipaa-data-integrity')).toBe(false);
    });
  });

  describe('File Scanning', () => {
    it('should scan individual files for PHI', async () => {
      const mockFile = {
        path: 'src/patient.ts',
        size: 1000,
      };

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          content: Buffer.from('const ssn = "123-45-6789";').toString('base64'),
        },
      } as any);

      const violations = await hipaaRules.scanFile(
        mockOctokit,
        'test-owner',
        'test-repo',
        mockFile
      );

      expect(violations.length).toBeGreaterThan(0);
      expect(violations[0].file).toBe('src/patient.ts');
    });

    it('should skip large files', async () => {
      const largeFile = {
        path: 'large.ts',
        size: 2000000, // 2MB
      };

      const violations = await hipaaRules.scanFile(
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

      const violations = await hipaaRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      // Should not throw, should return empty or partial results
      expect(Array.isArray(violations)).toBe(true);
    });

    it('should handle malformed file content', async () => {
      const mockContents = [
        { type: 'file', name: 'test.ts', path: 'src/test.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: 'invalid-base64!!!',
        },
      } as any);

      const violations = await hipaaRules.scan(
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
    it('should provide actionable recommendations', async () => {
      const mockContents = [
        { type: 'file', name: 'patient.ts', path: 'src/patient.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const ssn = "123-45-6789";').toString('base64'),
        },
      } as any);

      const violations = await hipaaRules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const phiViolation = violations.find(v => v.rule === 'hipaa-phi-detection');
      expect(phiViolation?.recommendation).toBeDefined();
      expect(phiViolation?.recommendation).toContain('§164.312');
    });
  });
});
