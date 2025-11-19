/**
 * SOC2 Rules Tests
 */

import { SOC2Rules } from '../../src/rules/soc2';
import { Octokit } from 'octokit';

describe('SOC2Rules', () => {
  let soc2Rules: SOC2Rules;
  let mockOctokit: jest.Mocked<Octokit>;

  beforeEach(() => {
    soc2Rules = new SOC2Rules();
    mockOctokit = {
      rest: {
        repos: {
          getContent: jest.fn(),
          getBranchProtection: jest.fn(),
          listBranches: jest.fn(),
        },
        pulls: {
          listFiles: jest.fn(),
        },
      },
    } as any;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getTotalRules', () => {
    it('should return 8 rules', () => {
      expect(soc2Rules.getTotalRules()).toBe(8);
    });
  });

  describe('scan', () => {
    it('should scan repository for SOC2 compliance', async () => {
      const mockContents = [
        { type: 'file', name: 'index.ts', path: 'src/index.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const password = "secret123";').toString('base64'),
        },
      } as any);

      mockOctokit.rest.repos.getBranchProtection.mockRejectedValue({
        status: 404,
      });

      const violations = await soc2Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        { default_branch: 'main' },
        mockContents
      );

      expect(violations.length).toBeGreaterThan(0);
      expect(violations.some(v => v.rule === 'soc2-hardcoded-secrets')).toBe(true);
    });

    it('should detect hardcoded secrets', async () => {
      const mockContents = [
        { type: 'file', name: 'config.ts', path: 'src/config.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const apiKey = "sk_live_abc123456789";').toString('base64'),
        },
      } as any);

      const violations = await soc2Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        { default_branch: 'main' },
        mockContents
      );

      const secretViolation = violations.find(v => v.rule === 'soc2-hardcoded-secrets');
      expect(secretViolation).toBeDefined();
      expect(secretViolation?.severity).toBe('critical');
      expect(secretViolation?.message).toContain('Hardcoded secrets');
    });

    it('should detect missing security policy', async () => {
      const mockContents = [
        { type: 'file', name: 'README.md', path: 'README.md' },
      ];

      mockOctokit.rest.repos.getContent.mockRejectedValue({
        status: 404,
      });

      const violations = await soc2Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        { default_branch: 'main' },
        mockContents
      );

      const policyViolation = violations.find(v => v.rule === 'soc2-security-policy');
      expect(policyViolation).toBeDefined();
      expect(policyViolation?.message).toContain('security policy');
    });

    it('should detect missing branch protection', async () => {
      const mockContents = [];

      mockOctokit.rest.repos.getBranchProtection.mockRejectedValue({
        status: 404,
      });

      const violations = await soc2Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        { default_branch: 'main' },
        mockContents
      );

      const branchViolation = violations.find(v => v.rule === 'soc2-branch-protection');
      expect(branchViolation).toBeDefined();
      expect(branchViolation?.severity).toBe('high');
    });

    it('should pass when branch protection is enabled', async () => {
      const mockContents = [];

      mockOctokit.rest.repos.getBranchProtection.mockResolvedValue({
        data: {
          required_pull_request_reviews: {
            required_approving_review_count: 1,
          },
        },
      } as any);

      const violations = await soc2Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        { default_branch: 'main' },
        mockContents
      );

      const branchViolation = violations.find(v => v.rule === 'soc2-branch-protection');
      expect(branchViolation).toBeUndefined();
    });

    it('should handle API errors gracefully', async () => {
      const mockContents = [
        { type: 'file', name: 'test.ts', path: 'src/test.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockRejectedValue(
        new Error('API rate limit exceeded')
      );

      const violations = await soc2Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        { default_branch: 'main' },
        mockContents
      );

      // Should not throw, should continue processing
      expect(Array.isArray(violations)).toBe(true);
    });
  });

  describe('scanFile', () => {
    it('should scan individual file for violations', async () => {
      const mockFile = {
        name: 'auth.ts',
        path: 'src/auth.ts',
        size: 1000,
      };

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const password = "hardcoded123";').toString('base64'),
        },
      } as any);

      const violations = await soc2Rules.scanFile(
        mockOctokit,
        'test-owner',
        'test-repo',
        mockFile
      );

      expect(violations.length).toBeGreaterThan(0);
      expect(violations[0].file).toBe('src/auth.ts');
    });

    it('should skip large files', async () => {
      const mockFile = {
        name: 'large.ts',
        path: 'src/large.ts',
        size: 2000000, // 2MB
      };

      const violations = await soc2Rules.scanFile(
        mockOctokit,
        'test-owner',
        'test-repo',
        mockFile
      );

      expect(violations).toEqual([]);
      expect(mockOctokit.rest.repos.getContent).not.toHaveBeenCalled();
    });

    it('should skip binary files', async () => {
      const mockFile = {
        name: 'image.png',
        path: 'assets/image.png',
        size: 1000,
      };

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: 'binarydata',
        },
      } as any);

      const violations = await soc2Rules.scanFile(
        mockOctokit,
        'test-owner',
        'test-repo',
        mockFile
      );

      expect(violations).toEqual([]);
    });
  });

  describe('Edge cases', () => {
    it('should handle empty repository', async () => {
      const mockContents: any[] = [];

      const violations = await soc2Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        { default_branch: 'main' },
        mockContents
      );

      expect(Array.isArray(violations)).toBe(true);
    });

    it('should handle malformed content', async () => {
      const mockContents = [
        { type: 'file', name: 'bad.ts', path: 'src/bad.ts' },
      ];

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: 'not-base64!!!',
        },
      } as any);

      const violations = await soc2Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        { default_branch: 'main' },
        mockContents
      );

      // Should not throw
      expect(Array.isArray(violations)).toBe(true);
    });

    it('should handle missing default branch', async () => {
      const mockContents: any[] = [];

      mockOctokit.rest.repos.getBranchProtection.mockRejectedValue({
        status: 404,
      });

      const violations = await soc2Rules.scan(
        mockOctokit,
        'test-owner',
        'test-repo',
        {}, // No default_branch
        mockContents
      );

      expect(Array.isArray(violations)).toBe(true);
    });
  });
});
