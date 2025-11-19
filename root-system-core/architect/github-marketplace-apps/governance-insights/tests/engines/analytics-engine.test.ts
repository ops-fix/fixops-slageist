/**
 * Analytics Engine Tests
 *
 * Tests governance insights generation and repository analysis
 */

import { AnalyticsEngine } from '../../src/engines/analytics-engine'; // TODO: Check if this import is used
import { Octokit } from 'octokit';  // TODO: Check if this import is used
// TODO: Check if this import is used
describe('AnalyticsEngine', () => {
  let engine: AnalyticsEngine;
  let mockOctokit: jest.Mocked<Octokit>;

  beforeEach(() => {
    engine = new AnalyticsEngine();
    mockOctokit = {
      rest: {
        users: {
          getAuthenticated: jest.fn(),
        },
        repos: {
          listForOrg: jest.fn(),
          listForAuthenticatedUser: jest.fn(),
          getBranchProtection: jest.fn(),
          getContent: jest.fn(),
          listContributors: jest.fn(),
          get: jest.fn(),
        },
        actions: {
          listRepoWorkflows: jest.fn(),
        },
        pulls: {
          list: jest.fn(),
        },
      },
    } as any;
  });

  describe('Insights Generation', () => {
    it('should generate comprehensive insights', async () => {
      mockOctokit.rest.users.getAuthenticated.mockResolvedValue({
        data: { login: 'testuser' },
      } as any);

      mockOctokit.rest.repos.listForAuthenticatedUser.mockResolvedValue({
        data: [
          {
            name: 'test-repo',
            default_branch: 'main',
            has_vulnerability_alerts: true,
            license: { key: 'mit' },
            updated_at: new Date().toISOString(),
          },
        ],
      } as any);

      mockOctokit.rest.repos.getBranchProtection.mockResolvedValue({
        data: {
          required_pull_request_reviews: {
            required_approving_review_count: 1,
          },
        },
      } as any);

      mockOctokit.rest.repos.getContent.mockResolvedValue({
        data: {
          type: 'file',
          content: Buffer.from('# README').toString('base64'),
        },
      } as any);

      mockOctokit.rest.repos.listContributors.mockResolvedValue({
        data: [{ login: 'dev1' }, { login: 'dev2' }],
      } as any);

      mockOctokit.rest.actions.listRepoWorkflows.mockResolvedValue({
        data: {
          total_count: 2,
          workflows: [],
        },
      } as any);

      mockOctokit.rest.pulls.list.mockResolvedValue({
        data: [],
      } as any);

      const insights = await engine.generateInsights(mockOctokit);

      expect(insights).toBeDefined();
      expect(insights.totalRepos).toBe(1);
      expect(insights.complianceScore).toBeGreaterThanOrEqual(0);
      expect(insights.complianceScore).toBeLessThanOrEqual(100);
      expect(insights.securityScore).toBeGreaterThanOrEqual(0);
      expect(insights.activityScore).toBeGreaterThanOrEqual(0);
    });

    it('should handle multiple repositories', async () => {
      mockOctokit.rest.users.getAuthenticated.mockResolvedValue({
        data: { login: 'testorg' },
      } as any);

      mockOctokit.rest.repos.listForOrg.mockResolvedValue({
        data: [
          { name: 'repo1', default_branch: 'main', updated_at: new Date().toISOString() },
          { name: 'repo2', default_branch: 'main', updated_at: new Date().toISOString() },
          { name: 'repo3', default_branch: 'main', updated_at: new Date().toISOString() },
        ],
      } as any);

      mockOctokit.rest.repos.getBranchProtection.mockRejectedValue({ status: 404 });
      mockOctokit.rest.repos.getContent.mockRejectedValue({ status: 404 });
      mockOctokit.rest.repos.listContributors.mockResolvedValue({ data: [] } as any);
      mockOctokit.rest.actions.listRepoWorkflows.mockResolvedValue({
        data: { total_count: 0, workflows: [] },
      } as any);
      mockOctokit.rest.pulls.list.mockResolvedValue({ data: [] } as any);

      const insights = await engine.generateInsights(mockOctokit, 'testorg');

      expect(insights.totalRepos).toBe(3);
      expect(insights.repoAnalysis).toHaveLength(3);
    });
  });

  describe('Repository Analysis', () => {
    beforeEach(() => {
      mockOctokit.rest.users.getAuthenticated.mockResolvedValue({
        data: { login: 'testuser' },
      } as any);
    });

    it('should detect branch protection', async () => {
      mockOctokit.rest.repos.listForAuthenticatedUser.mockResolvedValue({
        data: [
          {
            name: 'protected-repo',
            default_branch: 'main',
            updated_at: new Date().toISOString(),
          },
        ],
      } as any);

      mockOctokit.rest.repos.getBranchProtection.mockResolvedValue({
        data: {
          required_pull_request_reviews: {
            required_approving_review_count: 2,
          },
        },
      } as any);

      mockOctokit.rest.repos.getContent.mockRejectedValue({ status: 404 });
      mockOctokit.rest.repos.listContributors.mockResolvedValue({ data: [] } as any);
      mockOctokit.rest.actions.listRepoWorkflows.mockResolvedValue({
        data: { total_count: 0, workflows: [] },
      } as any);
      mockOctokit.rest.pulls.list.mockResolvedValue({ data: [] } as any);

      const insights = await engine.generateInsights(mockOctokit);

      const repo = insights.repoAnalysis[0];
      expect(repo.strengths).toContain('Branch protection enabled');
      expect(repo.strengths).toContain('Requires code reviews');
    });

    it('should detect missing branch protection', async () => {
      mockOctokit.rest.repos.listForAuthenticatedUser.mockResolvedValue({
        data: [
          {
            name: 'unprotected-repo',
            default_branch: 'main',
            updated_at: new Date().toISOString(),
          },
        ],
      } as any);

      mockOctokit.rest.repos.getBranchProtection.mockRejectedValue({ status: 404 });
      mockOctokit.rest.repos.getContent.mockRejectedValue({ status: 404 });
      mockOctokit.rest.repos.listContributors.mockResolvedValue({ data: [] } as any);
      mockOctokit.rest.actions.listRepoWorkflows.mockResolvedValue({
        data: { total_count: 0, workflows: [] },
      } as any);
      mockOctokit.rest.pulls.list.mockResolvedValue({ data: [] } as any);

      const insights = await engine.generateInsights(mockOctokit);

      const repo = insights.repoAnalysis[0];
      expect(repo.issues).toContain('No branch protection');
    });

    it('should detect security files', async () => {
      mockOctokit.rest.repos.listForAuthenticatedUser.mockResolvedValue({
        data: [
          {
            name: 'secure-repo',
            default_branch: 'main',
            license: { key: 'mit' },
            updated_at: new Date().toISOString(),
          },
        ],
      } as any);

      mockOctokit.rest.repos.getBranchProtection.mockRejectedValue({ status: 404 });
      mockOctokit.rest.repos.getContent
        .mockResolvedValueOnce({
          data: { type: 'file', content: Buffer.from('# Security').toString('base64') },
        } as any) // SECURITY.md
        .mockResolvedValueOnce({
          data: { type: 'file', content: Buffer.from('# README').toString('base64') },
        } as any) // README.md
        .mockResolvedValueOnce({
          data: { type: 'file', content: Buffer.from('* @team').toString('base64') },
        } as any); // CODEOWNERS

      mockOctokit.rest.repos.listContributors.mockResolvedValue({ data: [] } as any);
      mockOctokit.rest.actions.listRepoWorkflows.mockResolvedValue({
        data: { total_count: 0, workflows: [] },
      } as any);
      mockOctokit.rest.pulls.list.mockResolvedValue({ data: [] } as any);

      const insights = await engine.generateInsights(mockOctokit);

      const repo = insights.repoAnalysis[0];
      expect(repo.strengths).toContain('Has SECURITY.md');
      expect(repo.strengths).toContain('Has README');
      expect(repo.strengths).toContain('Has CODEOWNERS');
      expect(repo.strengths).toContain('Has license');
    });

    it('should detect CI/CD workflows', async () => {
      mockOctokit.rest.repos.listForAuthenticatedUser.mockResolvedValue({
        data: [
          {
            name: 'cicd-repo',
            default_branch: 'main',
            updated_at: new Date().toISOString(),
          },
        ],
      } as any);

      mockOctokit.rest.repos.getBranchProtection.mockRejectedValue({ status: 404 });
      mockOctokit.rest.repos.getContent.mockRejectedValue({ status: 404 });
      mockOctokit.rest.repos.listContributors.mockResolvedValue({ data: [] } as any);
      mockOctokit.rest.actions.listRepoWorkflows.mockResolvedValue({
        data: {
          total_count: 3,
          workflows: [{ name: 'CI' }, { name: 'Deploy' }, { name: 'Tests' }],
        },
      } as any);
      mockOctokit.rest.pulls.list.mockResolvedValue({ data: [] } as any);

      const insights = await engine.generateInsights(mockOctokit);

      const repo = insights.repoAnalysis[0];
      expect(repo.strengths).toContain('Has CI/CD workflows');
    });

    it('should detect inactive repositories', async () => {
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 7);

      mockOctokit.rest.repos.listForAuthenticatedUser.mockResolvedValue({
        data: [
          {
            name: 'inactive-repo',
            default_branch: 'main',
            updated_at: sixMonthsAgo.toISOString(),
          },
        ],
      } as any);

      mockOctokit.rest.repos.getBranchProtection.mockRejectedValue({ status: 404 });
      mockOctokit.rest.repos.getContent.mockRejectedValue({ status: 404 });
      mockOctokit.rest.repos.listContributors.mockResolvedValue({ data: [] } as any);
      mockOctokit.rest.actions.listRepoWorkflows.mockResolvedValue({
        data: { total_count: 0, workflows: [] },
      } as any);
      mockOctokit.rest.pulls.list.mockResolvedValue({ data: [] } as any);

      const insights = await engine.generateInsights(mockOctokit);

      const repo = insights.repoAnalysis[0];
      expect(repo.issues).toContain('Inactive for 6+ months');
    });
  });

  describe('Vulnerability Tracking', () => {
    it('should track vulnerabilities', async () => {
      mockOctokit.rest.users.getAuthenticated.mockResolvedValue({
        data: { login: 'testuser' },
      } as any);

      mockOctokit.rest.repos.listForAuthenticatedUser.mockResolvedValue({
        data: Array(5).fill({
          name: 'repo',
          default_branch: 'main',
          updated_at: new Date().toISOString(),
        }),
      } as any);

      mockOctokit.rest.repos.getBranchProtection.mockRejectedValue({ status: 404 });
      mockOctokit.rest.repos.getContent.mockRejectedValue({ status: 404 });
      mockOctokit.rest.repos.listContributors.mockResolvedValue({ data: [] } as any);
      mockOctokit.rest.actions.listRepoWorkflows.mockResolvedValue({
        data: { total_count: 0, workflows: [] },
      } as any);
      mockOctokit.rest.pulls.list.mockResolvedValue({ data: [] } as any);

      const insights = await engine.generateInsights(mockOctokit);

      expect(insights.vulnerabilities).toBeDefined();
      expect(insights.vulnerabilities.total).toBeGreaterThanOrEqual(0);
      expect(insights.vulnerabilities.critical).toBeGreaterThanOrEqual(0);
      expect(insights.vulnerabilities.high).toBeGreaterThanOrEqual(0);
      expect(insights.vulnerabilities.medium).toBeGreaterThanOrEqual(0);
      expect(insights.vulnerabilities.low).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Team Metrics', () => {
    it('should calculate team metrics', async () => {
      mockOctokit.rest.users.getAuthenticated.mockResolvedValue({
        data: { login: 'testuser' },
      } as any);

      mockOctokit.rest.repos.listForAuthenticatedUser.mockResolvedValue({
        data: [
          {
            name: 'team-repo',
            default_branch: 'main',
            updated_at: new Date().toISOString(),
          },
        ],
      } as any);

      mockOctokit.rest.repos.getBranchProtection.mockRejectedValue({ status: 404 });
      mockOctokit.rest.repos.getContent
        .mockRejectedValueOnce({ status: 404 }) // SECURITY.md
        .mockRejectedValueOnce({ status: 404 }) // README.md
        .mockResolvedValueOnce({
          data: { type: 'file', content: Buffer.from('* @team').toString('base64') },
        } as any); // CODEOWNERS

      mockOctokit.rest.repos.listContributors.mockResolvedValue({
        data: [{ login: 'dev1' }, { login: 'dev2' }, { login: 'dev3' }],
      } as any);

      mockOctokit.rest.actions.listRepoWorkflows.mockResolvedValue({
        data: { total_count: 0, workflows: [] },
      } as any);

      const now = new Date();
      const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);

      mockOctokit.rest.pulls.list.mockResolvedValue({
        data: [
          {
            created_at: now.toISOString(),
            merged_at: twoDaysAgo.toISOString(),
          },
        ],
      } as any);

      const insights = await engine.generateInsights(mockOctokit);

      expect(insights.teamMetrics).toBeDefined();
      expect(insights.teamMetrics.totalContributors).toBe(3);
      expect(insights.teamMetrics.activeDevelopers).toBeGreaterThan(0);
      expect(insights.teamMetrics.codeOwnersCoverage).toBeGreaterThan(0);
    });
  });

  describe('Recommendations', () => {
    it('should generate recommendations', async () => {
      mockOctokit.rest.users.getAuthenticated.mockResolvedValue({
        data: { login: 'testuser' },
      } as any);

      mockOctokit.rest.repos.listForAuthenticatedUser.mockResolvedValue({
        data: [
          {
            name: 'repo1',
            default_branch: 'main',
            updated_at: new Date().toISOString(),
          },
          {
            name: 'repo2',
            default_branch: 'main',
            updated_at: new Date().toISOString(),
          },
        ],
      } as any);

      mockOctokit.rest.repos.getBranchProtection.mockRejectedValue({ status: 404 });
      mockOctokit.rest.repos.getContent.mockRejectedValue({ status: 404 });
      mockOctokit.rest.repos.listContributors.mockResolvedValue({ data: [] } as any);
      mockOctokit.rest.actions.listRepoWorkflows.mockResolvedValue({
        data: { total_count: 0, workflows: [] },
      } as any);
      mockOctokit.rest.pulls.list.mockResolvedValue({ data: [] } as any);

      const insights = await engine.generateInsights(mockOctokit);

      expect(insights.recommendations).toBeDefined();
      expect(Array.isArray(insights.recommendations)).toBe(true);
      expect(insights.recommendations.length).toBeGreaterThan(0);
    });

    it('should recommend branch protection', async () => {
      mockOctokit.rest.users.getAuthenticated.mockResolvedValue({
        data: { login: 'testuser' },
      } as any);

      mockOctokit.rest.repos.listForAuthenticatedUser.mockResolvedValue({
        data: [
          {
            name: 'unprotected-repo',
            default_branch: 'main',
            updated_at: new Date().toISOString(),
          },
        ],
      } as any);

      mockOctokit.rest.repos.getBranchProtection.mockRejectedValue({ status: 404 });
      mockOctokit.rest.repos.getContent.mockRejectedValue({ status: 404 });
      mockOctokit.rest.repos.listContributors.mockResolvedValue({ data: [] } as any);
      mockOctokit.rest.actions.listRepoWorkflows.mockResolvedValue({
        data: { total_count: 0, workflows: [] },
      } as any);
      mockOctokit.rest.pulls.list.mockResolvedValue({ data: [] } as any);

      const insights = await engine.generateInsights(mockOctokit);

      const branchProtectionRec = insights.recommendations.find(r =>
        r.includes('branch protection')
      );
      expect(branchProtectionRec).toBeDefined();
    });
  });

  describe('Trends', () => {
    it('should generate trend data', async () => {
      mockOctokit.rest.users.getAuthenticated.mockResolvedValue({
        data: { login: 'testuser' },
      } as any);

      mockOctokit.rest.repos.listForAuthenticatedUser.mockResolvedValue({
        data: [
          {
            name: 'repo',
            default_branch: 'main',
            updated_at: new Date().toISOString(),
          },
        ],
      } as any);

      mockOctokit.rest.repos.getBranchProtection.mockRejectedValue({ status: 404 });
      mockOctokit.rest.repos.getContent.mockRejectedValue({ status: 404 });
      mockOctokit.rest.repos.listContributors.mockResolvedValue({ data: [] } as any);
      mockOctokit.rest.actions.listRepoWorkflows.mockResolvedValue({
        data: { total_count: 0, workflows: [] },
      } as any);
      mockOctokit.rest.pulls.list.mockResolvedValue({ data: [] } as any);

      const insights = await engine.generateInsights(mockOctokit);

      expect(insights.trends).toBeDefined();
      expect(insights.trends.compliance).toHaveLength(4);
      expect(insights.trends.security).toHaveLength(4);
      expect(insights.trends.activity).toHaveLength(4);
    });
  });

  describe('Error Handling', () => {
    it('should handle API errors gracefully', async () => {
      mockOctokit.rest.users.getAuthenticated.mockRejectedValue(new Error('API Error'));

      await expect(engine.generateInsights(mockOctokit)).rejects.toThrow('API Error');
    });

    it('should handle repository fetch errors', async () => {
      mockOctokit.rest.users.getAuthenticated.mockResolvedValue({
        data: { login: 'testuser' },
      } as any);

      mockOctokit.rest.repos.listForOrg.mockRejectedValue({ status: 404 });
      mockOctokit.rest.repos.listForAuthenticatedUser.mockResolvedValue({
        data: [],
      } as any);

      const insights = await engine.generateInsights(mockOctokit);

      expect(insights.totalRepos).toBe(0);
      expect(insights.repoAnalysis).toEqual([]);
    });

    it('should handle analysis failures for individual repos', async () => {
      mockOctokit.rest.users.getAuthenticated.mockResolvedValue({
        data: { login: 'testuser' },
      } as any);

      mockOctokit.rest.repos.listForAuthenticatedUser.mockResolvedValue({
        data: [
          {
            name: 'error-repo',
            default_branch: 'main',
            updated_at: new Date().toISOString(),
          },
        ],
      } as any);

      mockOctokit.rest.repos.getBranchProtection.mockRejectedValue(new Error('Unexpected error'));
      mockOctokit.rest.repos.getContent.mockRejectedValue(new Error('Unexpected error'));
      mockOctokit.rest.repos.listContributors.mockRejectedValue(new Error('Unexpected error'));
      mockOctokit.rest.actions.listRepoWorkflows.mockRejectedValue(new Error('Unexpected error'));
      mockOctokit.rest.pulls.list.mockRejectedValue(new Error('Unexpected error'));

      const insights = await engine.generateInsights(mockOctokit);

      // Should still return insights, even if analysis fails for individual repos
      expect(insights.totalRepos).toBe(1);
    });
  });
});
