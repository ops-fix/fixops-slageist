/**
 * Auto-Fixer Tests
 *
 * Tests automatic code fixing functionality
 */

import { AutoFixer } from '../../src/engines/auto-fixer'; // TODO: Check if this import is used
import { CodeIssue } from '../../src/engines/code-reviewer'; // TODO: Check if this import is used
import { Octokit } from 'octokit';  // TODO: Check if this import is used
// TODO: Check if this import is used
describe('AutoFixer', () => {
  let fixer: AutoFixer;
  let mockOctokit: jest.Mocked<Octokit>;

  beforeEach(() => {
    fixer = new AutoFixer();
    mockOctokit = {
      rest: {
        pulls: {
          get: jest.fn(),
        },
        repos: {
          getContent: jest.fn(),
          createOrUpdateFileContents: jest.fn(),
        },
        issues: {
          createComment: jest.fn(),
        },
      },
    } as any;
  });

  describe('Fixable Issues Filtering', () => {
    it('should only fix issues marked as fixable', async () => {
      const issues: CodeIssue[] = [
        {
          file: 'a.ts',
          line: 1,
          type: 'linting',
          severity: 'low',
          message: 'console.log',
          fixable: true,
        },
        {
          file: 'b.ts',
          line: 1,
          type: 'security',
          severity: 'critical',
          message: 'hardcoded secret',
          fixable: false,
        },
      ];

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { ref: 'feature-branch' } },
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('console.log("test");').toString('base64'),
          sha: 'abc123',
        },
      } as any);

      mockOctokit.rest.repos.createOrUpdateFileContents.mockResolvedValue({} as any);
      mockOctokit.rest.issues.createComment.mockResolvedValue({} as any);

      const fixedCount = await fixer.fix(mockOctokit, 'owner', 'repo', 1, issues);

      expect(fixedCount).toBe(1);
      expect(mockOctokit.rest.repos.createOrUpdateFileContents).toHaveBeenCalledTimes(1);
    });

    it('should return 0 if no fixable issues', async () => {
      const issues: CodeIssue[] = [
        {
          file: 'a.ts',
          line: 1,
          type: 'security',
          severity: 'critical',
          message: 'SQL injection',
          fixable: false,
        },
      ];

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { ref: 'feature-branch' } },
      } as any);

      const fixedCount = await fixer.fix(mockOctokit, 'owner', 'repo', 1, issues);

      expect(fixedCount).toBe(0);
      expect(mockOctokit.rest.repos.createOrUpdateFileContents).not.toHaveBeenCalled();
    });
  });

  describe('Linting Fixes', () => {
    it('should remove console.log statements', async () => {
      const issues: CodeIssue[] = [
        {
          file: 'app.ts',
          line: 1,
          type: 'linting',
          severity: 'low',
          message: 'console.log() should be removed',
          fixable: true,
        },
      ];

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { ref: 'main' } },
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('console.log("debug");').toString('base64'),
          sha: 'abc123',
        },
      } as any);

      mockOctokit.rest.repos.createOrUpdateFileContents.mockResolvedValue({} as any);
      mockOctokit.rest.issues.createComment.mockResolvedValue({} as any);

      await fixer.fix(mockOctokit, 'owner', 'repo', 1, issues);

      const updateCall = mockOctokit.rest.repos.createOrUpdateFileContents.mock.calls[0][0];
      const fixedContent = Buffer.from(updateCall.content, 'base64').toString('utf-8');

      expect(fixedContent).not.toContain('console.log');
    });

    it('should remove debugger statements', async () => {
      const issues: CodeIssue[] = [
        {
          file: 'app.ts',
          line: 1,
          type: 'linting',
          severity: 'medium',
          message: 'debugger statement should be removed',
          fixable: true,
        },
      ];

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { ref: 'main' } },
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('debugger;').toString('base64'),
          sha: 'abc123',
        },
      } as any);

      mockOctokit.rest.repos.createOrUpdateFileContents.mockResolvedValue({} as any);
      mockOctokit.rest.issues.createComment.mockResolvedValue({} as any);

      await fixer.fix(mockOctokit, 'owner', 'repo', 1, issues);

      const updateCall = mockOctokit.rest.repos.createOrUpdateFileContents.mock.calls[0][0];
      const fixedContent = Buffer.from(updateCall.content, 'base64').toString('utf-8');

      expect(fixedContent).not.toContain('debugger');
    });

    it('should replace var with const', async () => {
      const issues: CodeIssue[] = [
        {
          file: 'app.ts',
          line: 1,
          type: 'linting',
          severity: 'low',
          message: 'Use const/let instead of var',
          fixable: true,
        },
      ];

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { ref: 'main' } },
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('var x = 1;').toString('base64'),
          sha: 'abc123',
        },
      } as any);

      mockOctokit.rest.repos.createOrUpdateFileContents.mockResolvedValue({} as any);
      mockOctokit.rest.issues.createComment.mockResolvedValue({} as any);

      await fixer.fix(mockOctokit, 'owner', 'repo', 1, issues);

      const updateCall = mockOctokit.rest.repos.createOrUpdateFileContents.mock.calls[0][0];
      const fixedContent = Buffer.from(updateCall.content, 'base64').toString('utf-8');

      expect(fixedContent).toContain('const');
      expect(fixedContent).not.toMatch(/\bvar\b/);
    });
  });

  describe('Best Practice Fixes', () => {
    it('should replace == with ===', async () => {
      const issues: CodeIssue[] = [
        {
          file: 'app.ts',
          line: 1,
          type: 'best-practice',
          severity: 'low',
          message: 'Use strict equality (===)',
          fixable: true,
        },
      ];

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { ref: 'main' } },
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('if (x == 1) {}').toString('base64'),
          sha: 'abc123',
        },
      } as any);

      mockOctokit.rest.repos.createOrUpdateFileContents.mockResolvedValue({} as any);
      mockOctokit.rest.issues.createComment.mockResolvedValue({} as any);

      await fixer.fix(mockOctokit, 'owner', 'repo', 1, issues);

      const updateCall = mockOctokit.rest.repos.createOrUpdateFileContents.mock.calls[0][0];
      const fixedContent = Buffer.from(updateCall.content, 'base64').toString('utf-8');

      expect(fixedContent).toContain('===');
    });

    it('should replace != with !==', async () => {
      const issues: CodeIssue[] = [
        {
          file: 'app.ts',
          line: 1,
          type: 'best-practice',
          severity: 'low',
          message: 'Use strict equality (!==)',
          fixable: true,
        },
      ];

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { ref: 'main' } },
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('if (x != null) {}').toString('base64'),
          sha: 'abc123',
        },
      } as any);

      mockOctokit.rest.repos.createOrUpdateFileContents.mockResolvedValue({} as any);
      mockOctokit.rest.issues.createComment.mockResolvedValue({} as any);

      await fixer.fix(mockOctokit, 'owner', 'repo', 1, issues);

      const updateCall = mockOctokit.rest.repos.createOrUpdateFileContents.mock.calls[0][0];
      const fixedContent = Buffer.from(updateCall.content, 'base64').toString('utf-8');

      expect(fixedContent).toContain('!==');
    });

    it('should simplify arrow functions', async () => {
      const issues: CodeIssue[] = [
        {
          file: 'app.ts',
          line: 1,
          type: 'best-practice',
          severity: 'low',
          message: 'Unnecessary braces in arrow function',
          fixable: true,
        },
      ];

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { ref: 'main' } },
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('const fn = () => { return 42; }').toString('base64'),
          sha: 'abc123',
        },
      } as any);

      mockOctokit.rest.repos.createOrUpdateFileContents.mockResolvedValue({} as any);
      mockOctokit.rest.issues.createComment.mockResolvedValue({} as any);

      await fixer.fix(mockOctokit, 'owner', 'repo', 1, issues);

      const updateCall = mockOctokit.rest.repos.createOrUpdateFileContents.mock.calls[0][0];
      const fixedContent = Buffer.from(updateCall.content, 'base64').toString('utf-8');

      expect(fixedContent).toContain('=> 42');
      expect(fixedContent).not.toContain('return');
    });
  });

  describe('Multiple Issues in Single File', () => {
    it('should fix multiple issues in same file', async () => {
      const issues: CodeIssue[] = [
        {
          file: 'app.ts',
          line: 1,
          type: 'linting',
          severity: 'low',
          message: 'console.log',
          fixable: true,
        },
        {
          file: 'app.ts',
          line: 2,
          type: 'linting',
          severity: 'medium',
          message: 'debugger',
          fixable: true,
        },
      ];

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { ref: 'main' } },
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('console.log("test");\ndebugger;').toString('base64'),
          sha: 'abc123',
        },
      } as any);

      mockOctokit.rest.repos.createOrUpdateFileContents.mockResolvedValue({} as any);
      mockOctokit.rest.issues.createComment.mockResolvedValue({} as any);

      const fixedCount = await fixer.fix(mockOctokit, 'owner', 'repo', 1, issues);

      expect(fixedCount).toBe(2);
      expect(mockOctokit.rest.repos.createOrUpdateFileContents).toHaveBeenCalledTimes(1);
    });
  });

  describe('Multiple Files', () => {
    it('should fix issues across multiple files', async () => {
      const issues: CodeIssue[] = [
        {
          file: 'a.ts',
          line: 1,
          type: 'linting',
          severity: 'low',
          message: 'console.log',
          fixable: true,
        },
        {
          file: 'b.ts',
          line: 1,
          type: 'linting',
          severity: 'medium',
          message: 'debugger',
          fixable: true,
        },
      ];

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { ref: 'main' } },
      } as any);

      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from('console.log("test");').toString('base64'),
            sha: 'abc123',
          },
        } as any)
        .mockResolvedValueOnce({
          data: {
            type: 'file',
            content: Buffer.from('debugger;').toString('base64'),
            sha: 'def456',
          },
        } as any);

      mockOctokit.rest.repos.createOrUpdateFileContents.mockResolvedValue({} as any);
      mockOctokit.rest.issues.createComment.mockResolvedValue({} as any);

      const fixedCount = await fixer.fix(mockOctokit, 'owner', 'repo', 1, issues);

      expect(fixedCount).toBe(2);
      expect(mockOctokit.rest.repos.createOrUpdateFileContents).toHaveBeenCalledTimes(2);
    });
  });

  describe('Comment Generation', () => {
    it('should create PR comment after fixing', async () => {
      const issues: CodeIssue[] = [
        {
          file: 'app.ts',
          line: 1,
          type: 'linting',
          severity: 'low',
          message: 'console.log',
          fixable: true,
        },
      ];

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { ref: 'main' } },
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('console.log("test");').toString('base64'),
          sha: 'abc123',
        },
      } as any);

      mockOctokit.rest.repos.createOrUpdateFileContents.mockResolvedValue({} as any);
      mockOctokit.rest.issues.createComment.mockResolvedValue({} as any);

      await fixer.fix(mockOctokit, 'owner', 'repo', 1, issues);

      expect(mockOctokit.rest.issues.createComment).toHaveBeenCalledTimes(1);
      const commentCall = mockOctokit.rest.issues.createComment.mock.calls[0][0];
      expect(commentCall.body).toContain('Auto-Healing PR Bot');
      expect(commentCall.body).toContain('Successfully auto-fixed');
      expect(commentCall.body).toContain('app.ts');
    });

    it('should include fix statistics in comment', async () => {
      const issues: CodeIssue[] = [
        {
          file: 'app.ts',
          line: 1,
          type: 'linting',
          severity: 'low',
          message: 'console.log',
          fixable: true,
        },
        {
          file: 'app.ts',
          line: 2,
          type: 'best-practice',
          severity: 'low',
          message: 'strict equality',
          fixable: true,
        },
      ];

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { ref: 'main' } },
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('console.log("test"); if(x==1){}').toString('base64'),
          sha: 'abc123',
        },
      } as any);

      mockOctokit.rest.repos.createOrUpdateFileContents.mockResolvedValue({} as any);
      mockOctokit.rest.issues.createComment.mockResolvedValue({} as any);

      await fixer.fix(mockOctokit, 'owner', 'repo', 1, issues);

      const commentCall = mockOctokit.rest.issues.createComment.mock.calls[0][0];
      expect(commentCall.body).toContain('linting');
      expect(commentCall.body).toContain('best-practice');
      expect(commentCall.body).toContain('Fixed Issues by Type');
    });

    it('should not create comment if no fixes applied', async () => {
      const issues: CodeIssue[] = [
        {
          file: 'app.ts',
          line: 1,
          type: 'security',
          severity: 'critical',
          message: 'SQL injection',
          fixable: false,
        },
      ];

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { ref: 'main' } },
      } as any);

      await fixer.fix(mockOctokit, 'owner', 'repo', 1, issues);

      expect(mockOctokit.rest.issues.createComment).not.toHaveBeenCalled();
    });
  });

  describe('Error Handling', () => {
    it('should handle file fetch errors', async () => {
      const issues: CodeIssue[] = [
        {
          file: 'missing.ts',
          line: 1,
          type: 'linting',
          severity: 'low',
          message: 'console.log',
          fixable: true,
        },
      ];

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { ref: 'main' } },
      } as any);

      mockOctokit.rest.repos.getContent.mockRejectedValue(new Error('File not found'));

      const fixedCount = await fixer.fix(mockOctokit, 'owner', 'repo', 1, issues);

      expect(fixedCount).toBe(0);
    });

    it('should handle file update errors', async () => {
      const issues: CodeIssue[] = [
        {
          file: 'app.ts',
          line: 1,
          type: 'linting',
          severity: 'low',
          message: 'console.log',
          fixable: true,
        },
      ];

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { ref: 'main' } },
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('console.log("test");').toString('base64'),
          sha: 'abc123',
        },
      } as any);

      mockOctokit.rest.repos.createOrUpdateFileContents.mockRejectedValue(
        new Error('Update failed')
      );

      const fixedCount = await fixer.fix(mockOctokit, 'owner', 'repo', 1, issues);

      expect(fixedCount).toBe(0);
    });

    it('should skip directory entries', async () => {
      const issues: CodeIssue[] = [
        {
          file: 'src',
          line: 1,
          type: 'linting',
          severity: 'low',
          message: 'console.log',
          fixable: true,
        },
      ];

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { ref: 'main' } },
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: [{ type: 'dir', name: 'src' }],
      } as any);

      const fixedCount = await fixer.fix(mockOctokit, 'owner', 'repo', 1, issues);

      expect(fixedCount).toBe(0);
    });
  });

  describe('Fix Count Tracking', () => {
    it('should track total fixes', async () => {
      const issues: CodeIssue[] = [
        {
          file: 'app.ts',
          line: 1,
          type: 'linting',
          severity: 'low',
          message: 'console.log',
          fixable: true,
        },
      ];

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { ref: 'main' } },
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('console.log("test");').toString('base64'),
          sha: 'abc123',
        },
      } as any);

      mockOctokit.rest.repos.createOrUpdateFileContents.mockResolvedValue({} as any);
      mockOctokit.rest.issues.createComment.mockResolvedValue({} as any);

      const fixed1 = await fixer.fix(mockOctokit, 'owner', 'repo', 1, issues);
      const fixed2 = await fixer.fix(mockOctokit, 'owner', 'repo', 2, issues);

      expect(fixed1).toBe(1);
      expect(fixed2).toBe(1);
    });
  });

  describe('Commit Messages', () => {
    it('should include fix count in commit message', async () => {
      const issues: CodeIssue[] = [
        {
          file: 'app.ts',
          line: 1,
          type: 'linting',
          severity: 'low',
          message: 'console.log',
          fixable: true,
        },
        {
          file: 'app.ts',
          line: 2,
          type: 'linting',
          severity: 'medium',
          message: 'debugger',
          fixable: true,
        },
      ];

      mockOctokit.rest.pulls.get.mockResolvedValue({
        data: { head: { ref: 'main' } },
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('console.log("test");\ndebugger;').toString('base64'),
          sha: 'abc123',
        },
      } as any);

      mockOctokit.rest.repos.createOrUpdateFileContents.mockResolvedValue({} as any);
      mockOctokit.rest.issues.createComment.mockResolvedValue({} as any);

      await fixer.fix(mockOctokit, 'owner', 'repo', 1, issues);

      const updateCall = mockOctokit.rest.repos.createOrUpdateFileContents.mock.calls[0][0];
      expect(updateCall.message).toContain('Auto-fix');
      expect(updateCall.message).toContain('2');
      expect(updateCall.message).toContain('app.ts');
    });
  });
});
