/**
 * Compliance Engine Tests
 */

import { ComplianceEngine } from '../../src/engines/compliance-engine';
import { Octokit } from 'octokit';

describe('ComplianceEngine', () => {
  let engine: ComplianceEngine;
  let mockOctokit: jest.Mocked<Octokit>;

  beforeEach(() => {
    engine = new ComplianceEngine();
    mockOctokit = {
      rest: {
        repos: {
          getContent: jest.fn(),
          getBranchProtection: jest.fn(),
          listBranches: jest.fn(),
        },
      },
    } as any;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('scanRepository', () => {
    it('should scan repository with all frameworks', async () => {
      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: [
          { type: 'file', name: 'README.md', path: 'README.md' },
        ],
      } as any);

      const result = await engine.scanRepository(
        mockOctokit,
        'test-owner',
        'test-repo'
      );

      expect(result).toBeDefined();
      expect(result.repository).toBe('test-owner/test-repo');
      expect(result.frameworks).toContain('soc2');
      expect(result.frameworks).toContain('pci-dss');
      expect(result.frameworks).toContain('hipaa');
      expect(result.frameworks).toContain('gdpr');
      expect(result.frameworks).toContain('iso27001');
    });

    it('should scan with specific frameworks only', async () => {
      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: [],
      } as any);

      const result = await engine.scanRepository(
        mockOctokit,
        'test-owner',
        'test-repo',
        ['soc2', 'gdpr']
      );

      expect(result.frameworks).toEqual(['soc2', 'gdpr']);
      expect(result.frameworks).not.toContain('pci-dss');
    });

    it('should calculate compliance score', async () => {
      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: [],
      } as any);

      const result = await engine.scanRepository(
        mockOctokit,
        'test-owner',
        'test-repo'
      );

      expect(result.complianceScore).toBeGreaterThanOrEqual(0);
      expect(result.complianceScore).toBeLessThanOrEqual(100);
    });

    it('should include scan timestamp', async () => {
      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: [],
      } as any);

      const result = await engine.scanRepository(
        mockOctokit,
        'test-owner',
        'test-repo'
      );

      expect(result.scannedAt).toBeDefined();
      expect(new Date(result.scannedAt).getTime()).toBeLessThanOrEqual(Date.now());
    });

    it('should handle scan errors gracefully', async () => {
      mockOctokit.rest.repos.getContent.mockRejectedValue(
        new Error('Repository not found')
      );

      await expect(
        engine.scanRepository(mockOctokit, 'test-owner', 'test-repo')
      ).rejects.toThrow('Repository not found');
    });

    it('should aggregate violations from all frameworks', async () => {
      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: [
          { type: 'file', name: 'secret.ts', path: 'src/secret.ts' },
        ],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValueOnce({
        data: [
          { type: 'file', name: 'secret.ts', path: 'src/secret.ts' },
        ],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValueOnce({
        data: {
          type: 'file',
          content: Buffer.from('const apiKey = "secret123";').toString('base64'),
        },
      } as any);

      const result = await engine.scanRepository(
        mockOctokit,
        'test-owner',
        'test-repo',
        ['soc2']
      );

      expect(result.violations.length).toBeGreaterThan(0);
    });
  });

  describe('scanPullRequest', () => {
    it('should scan PR files', async () => {
      mockOctokit.rest.pulls = {
        listFiles: jest.fn().mockResolvedValue({
          data: [
            {
              filename: 'src/test.ts',
              status: 'added',
              additions: 10,
              deletions: 0,
            },
          ],
        }),
      } as any;

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('console.log("test");').toString('base64'),
        },
      } as any);

      const result = await engine.scanPullRequest(
        mockOctokit,
        'test-owner',
        'test-repo',
        123
      );

      expect(result).toBeDefined();
      expect(result.pullRequest).toBe(123);
      expect(result.filesScanned).toBe(1);
    });

    it('should handle PR not found', async () => {
      mockOctokit.rest.pulls = {
        listFiles: jest.fn().mockRejectedValue(new Error('PR not found')),
      } as any;

      await expect(
        engine.scanPullRequest(mockOctokit, 'test-owner', 'test-repo', 999)
      ).rejects.toThrow('PR not found');
    });

    it('should skip deleted files in PR', async () => {
      mockOctokit.rest.pulls = {
        listFiles: jest.fn().mockResolvedValue({
          data: [
            {
              filename: 'src/deleted.ts',
              status: 'removed',
              additions: 0,
              deletions: 100,
            },
            {
              filename: 'src/added.ts',
              status: 'added',
              additions: 50,
              deletions: 0,
            },
          ],
        }),
      } as any;

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('// new file').toString('base64'),
        },
      } as any);

      const result = await engine.scanPullRequest(
        mockOctokit,
        'test-owner',
        'test-repo',
        123
      );

      // Should only scan non-deleted files
      expect(result.filesScanned).toBe(1);
    });
  });

  describe('Performance', () => {
    it('should complete scan within reasonable time', async () => {
      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: [
          { type: 'file', name: 'test1.ts', path: 'src/test1.ts' },
          { type: 'file', name: 'test2.ts', path: 'src/test2.ts' },
          { type: 'file', name: 'test3.ts', path: 'src/test3.ts' },
        ],
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const x = 1;').toString('base64'),
        },
      } as any);

      const startTime = Date.now();
      await engine.scanRepository(
        mockOctokit,
        'test-owner',
        'test-repo',
        ['soc2']
      );
      const duration = Date.now() - startTime;

      // Should complete in less than 5 seconds for small repo
      expect(duration).toBeLessThan(5000);
    });
  });

  describe('Edge cases', () => {
    it('should handle empty framework list', async () => {
      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: [],
      } as any);

      const result = await engine.scanRepository(
        mockOctokit,
        'test-owner',
        'test-repo',
        []
      );

      expect(result.violations).toEqual([]);
      expect(result.frameworks).toEqual([]);
    });

    it('should handle null/undefined values', async () => {
      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: null,
      } as any);

      await expect(
        engine.scanRepository(mockOctokit, 'test-owner', 'test-repo')
      ).rejects.toThrow();
    });

    it('should handle very large repositories', async () => {
      const manyFiles = Array.from({ length: 100 }, (_, i) => ({
        type: 'file',
        name: `file${i}.ts`,
        path: `src/file${i}.ts`,
      }));

      mockOctokit.rest.repos.getContent.mockResolvedValueOnce({
        data: manyFiles,
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const x = 1;').toString('base64'),
        },
      } as any);

      const result = await engine.scanRepository(
        mockOctokit,
        'test-owner',
        'test-repo',
        ['soc2']
      );

      expect(result).toBeDefined();
    });
  });
});
