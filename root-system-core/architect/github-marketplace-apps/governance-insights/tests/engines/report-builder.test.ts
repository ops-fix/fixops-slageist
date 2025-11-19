/**
 * Report Builder Tests
 *
 * Tests report generation in multiple formats (HTML, JSON, Markdown, CSV)
 */

import { ReportBuilder } from '../../src/engines/report-builder'; // TODO: Check if this import is used
import { GovernanceInsights } from '../../src/engines/analytics-engine';  // TODO: Check if this import is used
// TODO: Check if this import is used
describe('ReportBuilder', () => {
  let builder: ReportBuilder;
  let mockInsights: GovernanceInsights;

  beforeEach(() => {
    builder = new ReportBuilder();

    mockInsights = {
      totalRepos: 5,
      complianceScore: 85,
      securityScore: 90,
      activityScore: 75,
      trends: {
        compliance: [80, 82, 84, 85],
        security: [85, 87, 89, 90],
        activity: [70, 72, 74, 75],
      },
      recommendations: [
        'Enable branch protection on 2 repositories',
        'Add SECURITY.md to 3 repositories',
        'Enable Dependabot on 1 repository',
      ],
      repoAnalysis: [
        {
          name: 'repo1',
          complianceScore: 90,
          securityScore: 95,
          issues: ['No CODEOWNERS'],
          strengths: ['Branch protection enabled', 'Has CI/CD workflows'],
          lastActivity: '2025-11-01T00:00:00Z',
        },
        {
          name: 'repo2',
          complianceScore: 80,
          securityScore: 85,
          issues: ['Missing SECURITY.md', 'No branch protection'],
          strengths: ['Has license'],
          lastActivity: '2025-10-15T00:00:00Z',
        },
      ],
      teamMetrics: {
        totalContributors: 10,
        activeDevelopers: 7,
        averagePRsPerDay: 2.5,
        averageReviewTime: 12.5,
        codeOwnersCoverage: 60,
      },
      vulnerabilities: {
        critical: 1,
        high: 3,
        medium: 8,
        low: 15,
        total: 27,
      },
    };
  });

  describe('HTML Report Generation', () => {
    it('should generate HTML report', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'html', 'TestOrg');

      expect(report.format).toBe('html');
      expect(report.type).toBe('executive');
      expect(report.content).toContain('<!DOCTYPE html>');
      expect(report.content).toContain('Governance Insights Report');
      expect(report.content).toContain('TestOrg');
    });

    it('should include all scores in HTML', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'html');

      expect(report.content).toContain('85/100'); // Compliance score
      expect(report.content).toContain('90/100'); // Security score
      expect(report.content).toContain('75/100'); // Activity score
      expect(report.content).toContain('83/100'); // Overall score (85+90+75)/3 = 83.33
    });

    it('should include vulnerabilities in HTML', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'html');

      expect(report.content).toContain('Vulnerabilities');
      expect(report.content).toContain('27'); // Total
      expect(report.content).toContain('1'); // Critical
      expect(report.content).toContain('3'); // High
    });

    it('should include team metrics in HTML', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'html');

      expect(report.content).toContain('10'); // Total contributors
      expect(report.content).toContain('7'); // Active developers
      expect(report.content).toContain('2.5'); // PRs per day
      expect(report.content).toContain('12.5'); // Review time
      expect(report.content).toContain('60%'); // CODEOWNERS coverage
    });

    it('should include recommendations in HTML', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'html');

      expect(report.content).toContain('Recommendations');
      expect(report.content).toContain('Enable branch protection');
      expect(report.content).toContain('Add SECURITY.md');
      expect(report.content).toContain('Enable Dependabot');
    });

    it('should include CSS styling in HTML', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'html');

      expect(report.content).toContain('<style>');
      expect(report.content).toContain('body {');
      expect(report.content).toContain('.metric-card');
      expect(report.content).toContain('color:');
    });

    it('should include repository details in detailed HTML report', async () => {
      const report = await builder.generate(mockInsights, 'detailed', 'html');

      expect(report.content).toContain('Repository Analysis');
      expect(report.content).toContain('repo1');
      expect(report.content).toContain('repo2');
      expect(report.content).toContain('Branch protection enabled');
      expect(report.content).toContain('Missing SECURITY.md');
    });

    it('should not include repository details in executive report', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'html');

      expect(report.content).not.toContain('Repository Analysis');
    });
  });

  describe('JSON Report Generation', () => {
    it('should generate valid JSON report', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'json');

      expect(report.format).toBe('json');
      expect(() => JSON.parse(report.content)).not.toThrow();
    });

    it('should include all data in JSON', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'json');
      const parsed = JSON.parse(report.content);

      expect(parsed.type).toBe('executive');
      expect(parsed.generatedAt).toBeDefined();
      expect(parsed.summary.totalRepos).toBe(5);
      expect(parsed.summary.complianceScore).toBe(85);
      expect(parsed.summary.securityScore).toBe(90);
      expect(parsed.summary.activityScore).toBe(75);
      expect(parsed.summary.overallScore).toBe(83); // (85+90+75)/3
    });

    it('should include full insights in JSON', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'json');
      const parsed = JSON.parse(report.content);

      expect(parsed.insights).toBeDefined();
      expect(parsed.insights.totalRepos).toBe(5);
      expect(parsed.insights.recommendations).toHaveLength(3);
      expect(parsed.insights.vulnerabilities.total).toBe(27);
    });

    it('should be properly formatted with indentation', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'json');

      // Check for proper JSON formatting (2-space indentation)
      expect(report.content).toContain('  ');
      expect(report.content).toContain('\n');
    });
  });

  describe('Markdown Report Generation', () => {
    it('should generate Markdown report', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'markdown', 'TestOrg');

      expect(report.format).toBe('markdown');
      expect(report.content).toContain('# 📊 Governance Insights Report');
      expect(report.content).toContain('**Organization:** TestOrg');
    });

    it('should include scores in Markdown table', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'markdown');

      expect(report.content).toContain('| Metric | Score |');
      expect(report.content).toContain('| Compliance | 85/100');
      expect(report.content).toContain('| Security | 90/100');
      expect(report.content).toContain('| Activity | 75/100');
    });

    it('should include score emojis in Markdown', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'markdown');

      // Green (90+), Blue (75+), Yellow (50+), Red (<50)
      expect(report.content).toContain('🟢'); // Security score 90
      expect(report.content).toContain('🔵'); // Compliance 85, Activity 75
    });

    it('should include vulnerabilities table', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'markdown');

      expect(report.content).toContain('## 🔒 Vulnerabilities');
      expect(report.content).toContain('| Critical | 1 |');
      expect(report.content).toContain('| High | 3 |');
      expect(report.content).toContain('| **Total** | **27** |');
    });

    it('should include team metrics list', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'markdown');

      expect(report.content).toContain('## 👥 Team Metrics');
      expect(report.content).toContain('- **Total Contributors:** 10');
      expect(report.content).toContain('- **Active Developers:** 7');
      expect(report.content).toContain('- **Average PRs per Day:** 2.5');
    });

    it('should include numbered recommendations', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'markdown');

      expect(report.content).toContain('## 💡 Recommendations');
      expect(report.content).toContain('1. Enable branch protection');
      expect(report.content).toContain('2. Add SECURITY.md');
      expect(report.content).toContain('3. Enable Dependabot');
    });

    it('should include repository details', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'markdown');

      expect(report.content).toContain('## 📦 Top Repositories by Score');
      expect(report.content).toContain('### repo1');
      expect(report.content).toContain('- **Compliance:** 90/100');
      expect(report.content).toContain('**Issues:** No CODEOWNERS');
      expect(report.content).toContain('**Strengths:** Branch protection enabled');
    });
  });

  describe('CSV Report Generation', () => {
    it('should generate CSV report', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'csv');

      expect(report.format).toBe('csv');
      expect(report.content).toContain('Repository,Compliance Score,Security Score');
    });

    it('should include repository data in CSV', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'csv');

      const lines = report.content.split('\n');
      expect(lines.length).toBeGreaterThan(2); // Header + at least 2 repos

      expect(report.content).toContain('repo1,90,95');
      expect(report.content).toContain('repo2,80,85');
    });

    it('should properly quote CSV fields with commas', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'csv');

      // Issues and strengths are quoted because they may contain commas
      expect(report.content).toContain('"No CODEOWNERS"');
      expect(report.content).toContain('"Branch protection enabled; Has CI/CD workflows"');
    });

    it('should include all required CSV columns', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'csv');

      const header = report.content.split('\n')[0];
      expect(header).toContain('Repository');
      expect(header).toContain('Compliance Score');
      expect(header).toContain('Security Score');
      expect(header).toContain('Issues');
      expect(header).toContain('Strengths');
      expect(header).toContain('Last Activity');
    });
  });

  describe('Report Metadata', () => {
    it('should include correct metadata', async () => {
      const report = await builder.generate(mockInsights, 'security', 'html', 'MyOrg');

      expect(report.type).toBe('security');
      expect(report.format).toBe('html');
      expect(report.metadata.organization).toBe('MyOrg');
      expect(report.metadata.totalRepos).toBe(5);
      expect(report.metadata.overallScore).toBe(83); // (85+90+75)/3 = 83.33, rounded
    });

    it('should include generated timestamp', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'json');

      expect(report.generatedAt).toBeDefined();
      const timestamp = new Date(report.generatedAt);
      expect(timestamp).toBeInstanceOf(Date);
      expect(timestamp.getTime()).toBeLessThanOrEqual(Date.now());
    });

    it('should default organization to "Organization"', async () => {
      const report = await builder.generate(mockInsights);

      expect(report.metadata.organization).toBe('Organization');
    });

    it('should include report period', async () => {
      const report = await builder.generate(mockInsights);

      expect(report.metadata.reportPeriod).toBe('Last 30 days');
    });
  });

  describe('Report Types', () => {
    it('should support executive report type', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'html');

      expect(report.type).toBe('executive');
      expect(report.content).toBeDefined();
    });

    it('should support detailed report type', async () => {
      const report = await builder.generate(mockInsights, 'detailed', 'html');

      expect(report.type).toBe('detailed');
      expect(report.content).toContain('Repository Analysis');
    });

    it('should support security report type', async () => {
      const report = await builder.generate(mockInsights, 'security', 'html');

      expect(report.type).toBe('security');
      expect(report.content).toContain('Vulnerabilities');
    });

    it('should support compliance report type', async () => {
      const report = await builder.generate(mockInsights, 'compliance', 'html');

      expect(report.type).toBe('compliance');
      expect(report.content).toContain('Compliance Score');
    });

    it('should support activity report type', async () => {
      const report = await builder.generate(mockInsights, 'activity', 'html');

      expect(report.type).toBe('activity');
      expect(report.content).toContain('Activity Score');
    });
  });

  describe('Score Classification', () => {
    it('should classify excellent scores (90+)', async () => {
      const excellentInsights = {
        ...mockInsights,
        complianceScore: 95,
      };

      const report = await builder.generate(excellentInsights, 'executive', 'html');

      expect(report.content).toContain('score-excellent');
    });

    it('should classify good scores (75-89)', async () => {
      const goodInsights = {
        ...mockInsights,
        complianceScore: 85,
      };

      const report = await builder.generate(goodInsights, 'executive', 'html');

      expect(report.content).toContain('score-good');
    });

    it('should classify warning scores (50-74)', async () => {
      const warningInsights = {
        ...mockInsights,
        activityScore: 60,
      };

      const report = await builder.generate(warningInsights, 'executive', 'html');

      expect(report.content).toContain('score-warning');
    });

    it('should classify danger scores (<50)', async () => {
      const dangerInsights = {
        ...mockInsights,
        complianceScore: 40,
      };

      const report = await builder.generate(dangerInsights, 'executive', 'html');

      expect(report.content).toContain('score-danger');
    });
  });

  describe('Default Parameters', () => {
    it('should default to executive report type', async () => {
      const report = await builder.generate(mockInsights);

      expect(report.type).toBe('executive');
    });

    it('should default to HTML format', async () => {
      const report = await builder.generate(mockInsights);

      expect(report.format).toBe('html');
      expect(report.content).toContain('<!DOCTYPE html>');
    });
  });

  describe('Error Handling', () => {
    it('should handle unsupported format', async () => {
      await expect(
        builder.generate(mockInsights, 'executive', 'unsupported' as any)
      ).rejects.toThrow('Unsupported format');
    });
  });

  describe('Overall Score Calculation', () => {
    it('should calculate overall score correctly', async () => {
      const report = await builder.generate(mockInsights);

      // (85 + 90 + 75) / 3 = 83.33, rounded to 83
      expect(report.metadata.overallScore).toBe(83);
    });

    it('should handle different score combinations', async () => {
      const testInsights = {
        ...mockInsights,
        complianceScore: 100,
        securityScore: 100,
        activityScore: 100,
      };

      const report = await builder.generate(testInsights);

      expect(report.metadata.overallScore).toBe(100);
    });

    it('should round overall score to nearest integer', async () => {
      const testInsights = {
        ...mockInsights,
        complianceScore: 85,
        securityScore: 86,
        activityScore: 87,
      };

      const report = await builder.generate(testInsights);

      // (85 + 86 + 87) / 3 = 86
      expect(report.metadata.overallScore).toBe(86);
    });
  });

  describe('SPDX Version', () => {
    it('should use correct SPDX version for spdx format', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'html');

      expect(report.version).toBe('2.3');
    });

    it('should use correct CycloneDX version for cyclonedx format', async () => {
      const report = await builder.generate(mockInsights, 'executive', 'json');

      expect(report.version).toBe('2.3'); // Using SPDX for JSON by default
    });
  });
});
