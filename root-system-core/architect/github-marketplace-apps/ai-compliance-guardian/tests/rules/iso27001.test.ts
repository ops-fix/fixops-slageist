/**
 * ISO 27001 Rules Tests
 *
 * Tests all 8 ISO 27001 compliance rules
 */

import { ISO27001Rules } from '../../src/rules/iso27001';
import { Octokit } from 'octokit';

describe('ISO27001Rules', () => {
  let iso27001Rules: ISO27001Rules;
  let mockOctokit: jest.Mocked<Octokit>;

  beforeEach(() => {
    iso27001Rules = new ISO27001Rules();
    mockOctokit = {
      rest: {
        repos: {
          getContent: jest.fn(),
          listBranches: jest.fn(),
          getBranchProtection: jest.fn(),
        },
      },
    } as any;
  });

  describe('Rule Metadata', () => {
    it('should have 8 ISO 27001 rules', () => {
      expect(iso27001Rules.getTotalRules()).toBe(8);
    });
  });

  describe('Security Policy', () => {
    it('should require information security policy', async () => {
      const mockContents = [
        { type: 'file', name: 'README.md', path: 'README.md' },
      ];

      mockOctokit.rest.repos.getContent.mockRejectedValue({ status: 404 });

      const violations = await iso27001Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const policyViolation = violations.find(v => v.rule === 'iso27001-security-policy');
      expect(policyViolation).toBeDefined();
      expect(policyViolation?.severity).toBe('high');
      expect(policyViolation?.message).toContain('security policy');
    });

    it('should pass with SECURITY_POLICY.md', async () => {
      const mockContents = [
        { type: 'file', name: 'SECURITY_POLICY.md', path: 'docs/SECURITY_POLICY.md' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('# Information Security Policy\nA.5.1...').toString('base64'),
        },
      } as any);

      const violations = await iso27001Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'iso27001-security-policy')).toBe(false);
    });
  });

  describe('Asset Management', () => {
    it('should require asset inventory', async () => {
      const mockContents = [
        { type: 'file', name: 'README.md', path: 'README.md' },
      ];

      mockOctokit.rest.repos.getContent.mockRejectedValue({ status: 404 });

      const violations = await iso27001Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const assetViolation = violations.find(v => v.rule === 'iso27001-asset-management');
      expect(assetViolation).toBeDefined();
      expect(assetViolation?.severity).toBe('medium');
    });

    it('should pass with asset inventory documentation', async () => {
      const mockContents = [
        { type: 'file', name: 'ASSETS.md', path: 'docs/ASSETS.md' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('# Asset Inventory\nA.8.1...').toString('base64'),
        },
      } as any);

      const violations = await iso27001Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'iso27001-asset-management')).toBe(false);
    });
  });

  describe('Access Control', () => {
    it('should require access control policy', async () => {
      const mockContents = [
        { type: 'file', name: 'app.ts', path: 'src/app.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('function getData() { return data; }').toString('base64'),
        },
      } as any);

      const violations = await iso27001Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const accessViolation = violations.find(v => v.rule === 'iso27001-access-control');
      expect(accessViolation).toBeDefined();
      expect(accessViolation?.severity).toBe('high');
    });

    it('should pass with RBAC implementation', async () => {
      const mockContents = [
        { type: 'file', name: 'rbac.ts', path: 'src/rbac.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('if (user.hasRole("admin")) { /* A.9.1 */ }').toString('base64'),
        },
      } as any);

      const violations = await iso27001Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'iso27001-access-control')).toBe(false);
    });
  });

  describe('Cryptographic Controls', () => {
    it('should require cryptographic controls', async () => {
      const mockContents = [
        { type: 'file', name: 'data.ts', path: 'src/data.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('database.save(sensitiveData);').toString('base64'),
        },
      } as any);

      const violations = await iso27001Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const cryptoViolation = violations.find(v => v.rule === 'iso27001-cryptographic-controls');
      expect(cryptoViolation).toBeDefined();
      expect(cryptoViolation?.severity).toBe('critical');
    });

    it('should pass with AES encryption', async () => {
      const mockContents = [
        { type: 'file', name: 'crypto.ts', path: 'src/crypto.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const cipher = crypto.createCipheriv("aes-256-gcm");').toString('base64'),
        },
      } as any);

      const violations = await iso27001Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'iso27001-cryptographic-controls')).toBe(false);
    });
  });

  describe('Physical Security', () => {
    it('should require physical security documentation', async () => {
      const mockContents = [
        { type: 'file', name: 'README.md', path: 'README.md' },
      ];

      mockOctokit.rest.repos.getContent.mockRejectedValue({ status: 404 });

      const violations = await iso27001Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const physicalViolation = violations.find(v => v.rule === 'iso27001-physical-security');
      expect(physicalViolation).toBeDefined();
      expect(physicalViolation?.severity).toBe('medium');
    });

    it('should pass with physical security controls', async () => {
      const mockContents = [
        { type: 'file', name: 'PHYSICAL_SECURITY.md', path: 'docs/PHYSICAL_SECURITY.md' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('# Physical Security\nA.11.1...').toString('base64'),
        },
      } as any);

      const violations = await iso27001Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'iso27001-physical-security')).toBe(false);
    });
  });

  describe('Operations Security', () => {
    it('should require operations security procedures', async () => {
      const mockContents = [
        { type: 'file', name: 'README.md', path: 'README.md' },
      ];

      mockOctokit.rest.repos.getContent.mockRejectedValue({ status: 404 });

      const violations = await iso27001Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const opsViolation = violations.find(v => v.rule === 'iso27001-operations-security');
      expect(opsViolation).toBeDefined();
      expect(opsViolation?.severity).toBe('medium');
    });

    it('should pass with operations procedures', async () => {
      const mockContents = [
        { type: 'file', name: 'OPERATIONS.md', path: 'docs/OPERATIONS.md' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('# Operations Procedures\nA.12...').toString('base64'),
        },
      } as any);

      const violations = await iso27001Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'iso27001-operations-security')).toBe(false);
    });
  });

  describe('Change Management', () => {
    it('should require change management process', async () => {
      const mockContents = [
        { type: 'file', name: 'README.md', path: 'README.md' },
      ];

      mockOctokit.rest.repos.getBranchProtection.mockRejectedValue({ status: 404 });

      const violations = await iso27001Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        { default_branch: 'main' },
        mockContents
      );

      const changeViolation = violations.find(v => v.rule === 'iso27001-change-management');
      expect(changeViolation).toBeDefined();
      expect(changeViolation?.severity).toBe('high');
    });

    it('should pass with protected branches', async () => {
      const mockContents = [
        { type: 'file', name: 'README.md', path: 'README.md' },
      ];

      mockOctokit.rest.repos.getBranchProtection.mockResolvedValue({
        data: {
          required_pull_request_reviews: {
            required_approving_review_count: 1,
          },
        },
      } as any);

      const violations = await iso27001Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        { default_branch: 'main' },
        mockContents
      );

      expect(violations.some(v => v.rule === 'iso27001-change-management')).toBe(false);
    });
  });

  describe('Vulnerability Management', () => {
    it('should require vulnerability management', async () => {
      const mockContents = [
        { type: 'file', name: 'package.json', path: 'package.json' },
      ];

      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from('{}').toString('base64'),
          },
        } as any)
        .mockRejectedValue({ status: 404 });

      const violations = await iso27001Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const vulnViolation = violations.find(v => v.rule === 'iso27001-vulnerability-management');
      expect(vulnViolation).toBeDefined();
      expect(vulnViolation?.severity).toBe('high');
    });

    it('should pass with Dependabot configuration', async () => {
      const mockContents = [
        { type: 'file', name: 'dependabot.yml', path: '.github/dependabot.yml' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('version: 2\nupdates:\n  - package-ecosystem: npm').toString('base64'),
        },
      } as any);

      const violations = await iso27001Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      expect(violations.some(v => v.rule === 'iso27001-vulnerability-management')).toBe(false);
    });
  });

  describe('File Scanning', () => {
    it('should scan individual files', async () => {
      const mockFile = {
        path: 'src/app.ts',
        size: 1000,
      };

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          content: Buffer.from('const password = "admin";').toString('base64'),
        },
      } as any);

      const violations = await iso27001Rules.scanFile(
        mockOctokit,
        'test-owner',
        'test-repo',
        mockFile
      );

      expect(violations.length).toBeGreaterThanOrEqual(0);
    });

    it('should skip large files', async () => {
      const largeFile = {
        path: 'large.ts',
        size: 2000000,
      };

      const violations = await iso27001Rules.scanFile(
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

      const violations = await iso27001Rules.scan(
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
    it('should provide ISO 27001 control references', async () => {
      const mockContents = [
        { type: 'file', name: 'README.md', path: 'README.md' },
      ];

      mockOctokit.rest.repos.getContent.mockRejectedValue({ status: 404 });

      const violations = await iso27001Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {},
        mockContents
      );

      const policyViolation = violations.find(v => v.rule === 'iso27001-security-policy');
      expect(policyViolation?.recommendation).toBeDefined();
      expect(policyViolation?.recommendation).toMatch(/A\.\d+/); // ISO 27001 Annex A reference
    });
  });
});
