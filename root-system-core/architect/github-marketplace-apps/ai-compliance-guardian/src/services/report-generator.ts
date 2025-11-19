/**
 * Report Generator Service
 *
 * Generates compliance reports in various formats
 */

import { Octokit } from 'octokit'; // TODO: Check if this import is used
import { logger } from '../utils/logger'; // TODO: Check if this import is used
import { ComplianceReport, ComplianceFramework } from '../types'; // TODO: Check if this import is used
import { ComplianceEngine } from '../engines/compliance-engine';  // TODO: Check if this import is used
// TODO: Check if this import is used
export class ReportGenerator {
  private reportCount = 0;
  private complianceEngine: ComplianceEngine;

  constructor() {
    this.complianceEngine = new ComplianceEngine();
  }

  /**
   * Generate compliance report
   */
  async generate(
    octokit: Octokit,
    owner: string,
    repo: string,
    format: 'pdf' | 'html' | 'json' | 'markdown' = 'markdown',
    framework: ComplianceFramework = 'soc2'
  ): Promise<ComplianceReport & { content?: string }> {
    logger.info(`Generating ${format} report for ${owner}/${repo} (${framework})`);
    this.reportCount++;

    try {
      // Get compliance status
      const status = await this.complianceEngine.getComplianceStatus(
        octokit,
        owner,
        repo,
        framework
      );

      // Scan repository
      const scanResult = await this.complianceEngine.scanRepository(octokit, owner, repo, [
        framework,
      ]);

      const report: ComplianceReport = {
        owner,
        repo,
        framework,
        timestamp: new Date().toISOString(),
        score: status.score,
        compliant: status.compliant,
        violations: scanResult.violations,
        summary: {
          totalChecks: status.totalChecks,
          passedChecks: status.passedChecks,
          failedChecks: status.violations,
        },
        recommendations: this.generateRecommendations(scanResult.violations),
        format,
      };

      let content: string | undefined;

      switch (format) {
        case 'markdown':
          content = this.generateMarkdownReport(report);
          break;
        case 'html':
          content = this.generateHTMLReport(report);
          break;
        case 'json':
          content = JSON.stringify(report, null, 2);
          break;
        case 'pdf':
          // TODO: Implement PDF generation
          logger.warn('PDF generation not implemented yet');
          content = this.generateMarkdownReport(report);
          break;
      }

      return { ...report, content };
    } catch (error) {
      logger.error('Error generating report:', error);
      throw error;
    }
  }

  /**
   * Generate recommendations
   */
  private generateRecommendations(violations: any[]): string[] {
    const recommendations: string[] = [];

    if (violations.length === 0) {
      recommendations.push('✅ Your repository is compliant! Keep up the good work.');
      return recommendations;
    }

    const critical = violations.filter(v => v.severity === 'critical').length;
    const high = violations.filter(v => v.severity === 'high').length;

    if (critical > 0) {
      recommendations.push(
        `🔴 Address ${critical} critical violation(s) immediately - these pose significant security risks.`
      );
    }

    if (high > 0) {
      recommendations.push(`🟠 Fix ${high} high severity violation(s) as soon as possible.`);
    }

    recommendations.push('💡 Enable auto-remediation to automatically fix common issues.');
    recommendations.push('📊 Schedule regular compliance scans to maintain security posture.');
    recommendations.push('📚 Review compliance documentation for best practices.');

    return recommendations;
  }

  /**
   * Generate Markdown report
   */
  private generateMarkdownReport(report: ComplianceReport): string {
    return `
# Compliance Report

**Repository**: ${report.owner}/${report.repo}
**Framework**: ${report.framework.toUpperCase()}
**Date**: ${new Date(report.timestamp).toLocaleDateString()}
**Score**: ${report.score}/100
**Status**: ${report.compliant ? '✅ Compliant' : '⚠️ Non-Compliant'}

---

## Summary

| Metric | Value |
|--------|-------|
| Total Checks | ${report.summary.totalChecks} |
| Passed | ${report.summary.passedChecks} |
| Failed | ${report.summary.failedChecks} |
| Compliance Score | ${report.score}% |

---

## Violations

${
  report.violations.length === 0
    ? '✅ No violations found!'
    : report.violations
        .map(
          (v, i) => `
### ${i + 1}. ${v.title}

- **Severity**: ${v.severity}
- **Rule ID**: ${v.ruleId}
- **File**: ${v.file || 'N/A'}
${v.line ? `- **Line**: ${v.line}` : ''}

**Description**: ${v.description}

${v.recommendation ? `**Recommendation**: ${v.recommendation}` : ''}

---
`
        )
        .join('\n')
}

---

## Recommendations

${report.recommendations.map(r => `- ${r}`).join('\n')}

---

## Next Steps

1. Review all violations listed above
2. Apply recommended fixes
3. Run another compliance scan to verify
4. Enable auto-remediation for automatic fixes

---

*Generated by [AI Compliance Guardian](https://github.com/marketplace/ai-compliance-guardian)*
`;
  }

  /**
   * Generate HTML report
   */
  private generateHTMLReport(report: ComplianceReport): string {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Compliance Report - ${report.owner}/${report.repo}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
            line-height: 1.6;
            max-width: 900px;
            margin: 0 auto;
            padding: 20px;
            color: #333;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            border-radius: 10px;
            margin-bottom: 30px;
        }
        .score {
            font-size: 48px;
            font-weight: bold;
        }
        .summary {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        .card {
            background: #f7fafc;
            padding: 20px;
            border-radius: 8px;
            border-left: 4px solid #667eea;
        }
        .violation {
            background: white;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 20px;
        }
        .severity {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: bold;
            text-transform: uppercase;
        }
        .critical { background: #feb2b2; color: #742a2a; }
        .high { background: #fbd38d; color: #7c2d12; }
        .medium { background: #faf089; color: #744210; }
        .low { background: #9ae6b4; color: #22543d; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Compliance Report</h1>
        <p><strong>${report.owner}/${report.repo}</strong></p>
        <p>${report.framework.toUpperCase()} | ${new Date(report.timestamp).toLocaleDateString()}</p>
        <div class="score">${report.score}/100</div>
        <p>${report.compliant ? '✅ Compliant' : '⚠️ Non-Compliant'}</p>
    </div>

    <div class="summary">
        <div class="card">
            <h3>Total Checks</h3>
            <p style="font-size: 32px; margin: 0;">${report.summary.totalChecks}</p>
        </div>
        <div class="card">
            <h3>Passed</h3>
            <p style="font-size: 32px; margin: 0; color: #48bb78;">${
              report.summary.passedChecks
            }</p>
        </div>
        <div class="card">
            <h3>Failed</h3>
            <p style="font-size: 32px; margin: 0; color: #f56565;">${
              report.summary.failedChecks
            }</p>
        </div>
    </div>

    <h2>Violations</h2>
    ${
      report.violations.length === 0
        ? '<p style="color: #48bb78; font-size: 18px;">✅ No violations found!</p>'
        : report.violations
            .map(
              v => `
        <div class="violation">
            <h3>${v.title}</h3>
            <span class="severity ${v.severity}">${v.severity}</span>
            <p><strong>Rule ID:</strong> ${v.ruleId}</p>
            <p><strong>File:</strong> ${v.file || 'N/A'}</p>
            ${v.line ? `<p><strong>Line:</strong> ${v.line}</p>` : ''}
            <p>${v.description}</p>
            ${v.recommendation ? `<p><strong>Recommendation:</strong> ${v.recommendation}</p>` : ''}
        </div>
    `
            )
            .join('')
    }

    <h2>Recommendations</h2>
    <ul>
        ${report.recommendations.map(r => `<li>${r}</li>`).join('')}
    </ul>

    <footer style="margin-top: 50px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; color: #718096;">
        Generated by <a href="https://github.com/marketplace/ai-compliance-guardian" style="color: #667eea;">AI Compliance Guardian</a>
    </footer>
</body>
</html>
`;
  }

  /**
   * Get total reports generated
   */
  async getTotalReports(): Promise<number> {
    return this.reportCount;
  }
}
