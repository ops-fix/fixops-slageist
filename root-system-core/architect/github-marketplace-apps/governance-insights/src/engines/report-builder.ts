/**
 * Report Builder - Generates comprehensive governance reports
 */

import { Octokit } from 'octokit'; // TODO: Check if this import is used
import { logger } from '../utils/logger'; // TODO: Check if this import is used
import { GovernanceInsights } from './analytics-engine';  // TODO: Check if this import is used
// TODO: Check if this import is used
export type ReportFormat = 'html' | 'json' | 'markdown' | 'csv';
export type ReportType = 'executive' | 'detailed' | 'security' | 'compliance' | 'activity';

export interface Report {
  type: ReportType;
  format: ReportFormat;
  generatedAt: string;
  content: string;
  metadata: {
    organization: string;
    reportPeriod: string;
    totalRepos: number;
    overallScore: number;
  };
}

export class ReportBuilder {
  /**
   * Generate report from insights
   */
  async generate(
    insights: GovernanceInsights,
    reportType: ReportType = 'executive',
    format: ReportFormat = 'html',
    org: string = 'Organization'
  ): Promise<Report> {
    logger.info(`Generating ${reportType} report in ${format} format`);

    let content = '';

    switch (format) {
      case 'html':
        content = this.generateHTML(insights, reportType, org);
        break;
      case 'json':
        content = this.generateJSON(insights, reportType);
        break;
      case 'markdown':
        content = this.generateMarkdown(insights, reportType, org);
        break;
      case 'csv':
        content = this.generateCSV(insights, reportType);
        break;
      default:
        throw new Error(`Unsupported format: ${format}`);
    }

    const report: Report = {
      type: reportType,
      format,
      generatedAt: new Date().toISOString(),
      content,
      metadata: {
        organization: org,
        reportPeriod: 'Last 30 days',
        totalRepos: insights.totalRepos,
        overallScore: Math.round(
          (insights.complianceScore + insights.securityScore + insights.activityScore) / 3
        ),
      },
    };

    logger.info(`Report generated: ${reportType} (${format})`);
    return report;
  }

  /**
   * Generate HTML report
   */
  private generateHTML(insights: GovernanceInsights, reportType: ReportType, org: string): string {
    const overallScore = Math.round(
      (insights.complianceScore + insights.securityScore + insights.activityScore) / 3
    );

    let html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Governance Report - ${org}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 40px;
            border-radius: 10px;
            margin-bottom: 30px;
        }
        .header h1 {
            margin: 0 0 10px 0;
        }
        .header .subtitle {
            opacity: 0.9;
            font-size: 14px;
        }
        .metrics {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        .metric-card {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .metric-card h3 {
            margin: 0 0 10px 0;
            color: #666;
            font-size: 14px;
            font-weight: 500;
            text-transform: uppercase;
        }
        .metric-value {
            font-size: 36px;
            font-weight: bold;
            color: #333;
        }
        .score-excellent { color: #10b981; }
        .score-good { color: #3b82f6; }
        .score-warning { color: #f59e0b; }
        .score-danger { color: #ef4444; }
        .section {
            background: white;
            padding: 30px;
            border-radius: 8px;
            margin-bottom: 20px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .section h2 {
            margin: 0 0 20px 0;
            padding-bottom: 10px;
            border-bottom: 2px solid #e5e7eb;
        }
        .trend {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 10px;
        }
        .trend-label {
            width: 120px;
            font-weight: 500;
        }
        .trend-bar {
            flex: 1;
            height: 30px;
            background: #e5e7eb;
            border-radius: 4px;
            position: relative;
            overflow: hidden;
        }
        .trend-fill {
            height: 100%;
            background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
            border-radius: 4px;
            display: flex;
            align-items: center;
            justify-content: flex-end;
            padding: 0 10px;
            color: white;
            font-weight: bold;
        }
        .recommendations {
            list-style: none;
            padding: 0;
        }
        .recommendations li {
            padding: 12px;
            margin-bottom: 8px;
            background: #fef3c7;
            border-left: 4px solid #f59e0b;
            border-radius: 4px;
        }
        .repo-list {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
            gap: 15px;
        }
        .repo-card {
            border: 1px solid #e5e7eb;
            padding: 15px;
            border-radius: 6px;
        }
        .repo-card h4 {
            margin: 0 0 10px 0;
        }
        .badge {
            display: inline-block;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
            font-weight: 500;
            margin-right: 5px;
        }
        .badge-success { background: #d1fae5; color: #065f46; }
        .badge-warning { background: #fef3c7; color: #92400e; }
        .badge-danger { background: #fee2e2; color: #991b1b; }
        table {
            width: 100%;
            border-collapse: collapse;
        }
        th, td {
            text-align: left;
            padding: 12px;
            border-bottom: 1px solid #e5e7eb;
        }
        th {
            background: #f9fafb;
            font-weight: 600;
        }
        .footer {
            text-align: center;
            padding: 20px;
            color: #666;
            font-size: 14px;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>📊 Governance Insights Report</h1>
        <div class="subtitle">
            ${org} • Generated ${new Date().toLocaleDateString()} • ${insights.totalRepos} Repositories
        </div>
    </div>

    <div class="metrics">
        <div class="metric-card">
            <h3>Overall Score</h3>
            <div class="metric-value ${this.getScoreClass(overallScore)}">${overallScore}/100</div>
        </div>
        <div class="metric-card">
            <h3>Compliance Score</h3>
            <div class="metric-value ${this.getScoreClass(insights.complianceScore)}">${insights.complianceScore}/100</div>
        </div>
        <div class="metric-card">
            <h3>Security Score</h3>
            <div class="metric-value ${this.getScoreClass(insights.securityScore)}">${insights.securityScore}/100</div>
        </div>
        <div class="metric-card">
            <h3>Activity Score</h3>
            <div class="metric-value ${this.getScoreClass(insights.activityScore)}">${insights.activityScore}/100</div>
        </div>
    </div>

    <div class="section">
        <h2>📈 Trends (Last 4 Weeks)</h2>
        <div class="trend">
            <span class="trend-label">Compliance</span>
            <div class="trend-bar">
                <div class="trend-fill" style="width: ${insights.complianceScore}%">
                    ${insights.complianceScore}%
                </div>
            </div>
        </div>
        <div class="trend">
            <span class="trend-label">Security</span>
            <div class="trend-bar">
                <div class="trend-fill" style="width: ${insights.securityScore}%">
                    ${insights.securityScore}%
                </div>
            </div>
        </div>
        <div class="trend">
            <span class="trend-label">Activity</span>
            <div class="trend-bar">
                <div class="trend-fill" style="width: ${insights.activityScore}%">
                    ${insights.activityScore}%
                </div>
            </div>
        </div>
    </div>

    <div class="section">
        <h2>🔒 Vulnerabilities</h2>
        <table>
            <tr>
                <th>Severity</th>
                <th>Count</th>
            </tr>
            <tr>
                <td>Critical</td>
                <td><span class="badge badge-danger">${insights.vulnerabilities.critical}</span></td>
            </tr>
            <tr>
                <td>High</td>
                <td><span class="badge badge-warning">${insights.vulnerabilities.high}</span></td>
            </tr>
            <tr>
                <td>Medium</td>
                <td>${insights.vulnerabilities.medium}</td>
            </tr>
            <tr>
                <td>Low</td>
                <td>${insights.vulnerabilities.low}</td>
            </tr>
            <tr>
                <th>Total</th>
                <th>${insights.vulnerabilities.total}</th>
            </tr>
        </table>
    </div>

    <div class="section">
        <h2>👥 Team Metrics</h2>
        <table>
            <tr>
                <td>Total Contributors</td>
                <td><strong>${insights.teamMetrics.totalContributors}</strong></td>
            </tr>
            <tr>
                <td>Active Developers</td>
                <td><strong>${insights.teamMetrics.activeDevelopers}</strong></td>
            </tr>
            <tr>
                <td>Average PRs per Day</td>
                <td><strong>${insights.teamMetrics.averagePRsPerDay.toFixed(1)}</strong></td>
            </tr>
            <tr>
                <td>Average Review Time</td>
                <td><strong>${insights.teamMetrics.averageReviewTime.toFixed(1)} hours</strong></td>
            </tr>
            <tr>
                <td>CODEOWNERS Coverage</td>
                <td><strong>${insights.teamMetrics.codeOwnersCoverage.toFixed(0)}%</strong></td>
            </tr>
        </table>
    </div>

    <div class="section">
        <h2>💡 Recommendations</h2>
        <ul class="recommendations">
            ${insights.recommendations.map(rec => `<li>${rec}</li>`).join('')}
        </ul>
    </div>

    ${reportType === 'detailed' ? this.generateDetailedRepoSection(insights) : ''}

    <div class="footer">
        Generated by Governance Insights Dashboard • ${new Date().toISOString()}
    </div>
</body>
</html>`;

    return html;
  }

  /**
   * Generate detailed repository section for HTML
   */
  private generateDetailedRepoSection(insights: GovernanceInsights): string {
    return `
    <div class="section">
        <h2>📦 Repository Analysis</h2>
        <div class="repo-list">
            ${insights.repoAnalysis
              .map(
                repo => `
                <div class="repo-card">
                    <h4>${repo.name}</h4>
                    <div>
                        <span class="badge ${this.getScoreClass(repo.complianceScore) === 'score-excellent' ? 'badge-success' : 'badge-warning'}">
                            Compliance: ${repo.complianceScore}%
                        </span>
                        <span class="badge ${this.getScoreClass(repo.securityScore) === 'score-excellent' ? 'badge-success' : 'badge-warning'}">
                            Security: ${repo.securityScore}%
                        </span>
                    </div>
                    <p style="margin: 10px 0 5px 0;"><strong>Issues:</strong></p>
                    <ul style="margin: 0; padding-left: 20px; font-size: 13px;">
                        ${repo.issues
                          .slice(0, 3)
                          .map(issue => `<li>${issue}</li>`)
                          .join('')}
                    </ul>
                </div>
            `
              )
              .join('')}
        </div>
    </div>`;
  }

  /**
   * Generate JSON report
   */
  private generateJSON(insights: GovernanceInsights, reportType: ReportType): string {
    const report = {
      type: reportType,
      generatedAt: new Date().toISOString(),
      summary: {
        totalRepos: insights.totalRepos,
        complianceScore: insights.complianceScore,
        securityScore: insights.securityScore,
        activityScore: insights.activityScore,
        overallScore: Math.round(
          (insights.complianceScore + insights.securityScore + insights.activityScore) / 3
        ),
      },
      insights,
    };

    return JSON.stringify(report, null, 2);
  }

  /**
   * Generate Markdown report
   */
  private generateMarkdown(
    insights: GovernanceInsights,
    reportType: ReportType,
    org: string
  ): string {
    const overallScore = Math.round(
      (insights.complianceScore + insights.securityScore + insights.activityScore) / 3
    );

    let markdown = `# 📊 Governance Insights Report

**Organization:** ${org}
**Generated:** ${new Date().toLocaleDateString()}
**Repositories:** ${insights.totalRepos}

---

## Executive Summary

| Metric | Score |
|--------|-------|
| **Overall Score** | **${overallScore}/100** ${this.getScoreEmoji(overallScore)} |
| Compliance | ${insights.complianceScore}/100 ${this.getScoreEmoji(insights.complianceScore)} |
| Security | ${insights.securityScore}/100 ${this.getScoreEmoji(insights.securityScore)} |
| Activity | ${insights.activityScore}/100 ${this.getScoreEmoji(insights.activityScore)} |

---

## 🔒 Vulnerabilities

| Severity | Count |
|----------|-------|
| Critical | ${insights.vulnerabilities.critical} |
| High | ${insights.vulnerabilities.high} |
| Medium | ${insights.vulnerabilities.medium} |
| Low | ${insights.vulnerabilities.low} |
| **Total** | **${insights.vulnerabilities.total}** |

---

## 👥 Team Metrics

- **Total Contributors:** ${insights.teamMetrics.totalContributors}
- **Active Developers:** ${insights.teamMetrics.activeDevelopers}
- **Average PRs per Day:** ${insights.teamMetrics.averagePRsPerDay.toFixed(1)}
- **Average Review Time:** ${insights.teamMetrics.averageReviewTime.toFixed(1)} hours
- **CODEOWNERS Coverage:** ${insights.teamMetrics.codeOwnersCoverage.toFixed(0)}%

---

## 💡 Recommendations

${insights.recommendations.map((rec, i) => `${i + 1}. ${rec}`).join('\n')}

---

## 📦 Top Repositories by Score

${insights.repoAnalysis
  .slice(0, 10)
  .map(
    repo => `
### ${repo.name}

- **Compliance:** ${repo.complianceScore}/100
- **Security:** ${repo.securityScore}/100
- **Last Activity:** ${new Date(repo.lastActivity).toLocaleDateString()}

**Issues:** ${repo.issues.join(', ') || 'None'}
**Strengths:** ${repo.strengths.join(', ') || 'None'}
`
  )
  .join('\n')}

---

*Generated by Governance Insights Dashboard • ${new Date().toISOString()}*
`;

    return markdown;
  }

  /**
   * Generate CSV report
   */
  private generateCSV(insights: GovernanceInsights, reportType: ReportType): string {
    let csv = 'Repository,Compliance Score,Security Score,Issues,Strengths,Last Activity\n';

    for (const repo of insights.repoAnalysis) {
      csv += `"${repo.name}",${repo.complianceScore},${repo.securityScore},"${repo.issues.join('; ')}","${repo.strengths.join('; ')}","${repo.lastActivity}"\n`;
    }

    return csv;
  }

  /**
   * Get score CSS class
   */
  private getScoreClass(score: number): string {
    if (score >= 90) return 'score-excellent';
    if (score >= 75) return 'score-good';
    if (score >= 50) return 'score-warning';
    return 'score-danger';
  }

  /**
   * Get score emoji
   */
  private getScoreEmoji(score: number): string {
    if (score >= 90) return '🟢';
    if (score >= 75) return '🔵';
    if (score >= 50) return '🟡';
    return '🔴';
  }
}
