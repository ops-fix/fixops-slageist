/**
 * GitHub Webhooks handler
 */

import { App } from 'octokit'; // TODO: Check if this import is used
import { logger } from '../utils/logger'; // TODO: Check if this import is used
import { ComplianceEngine } from '../engines/compliance-engine'; // TODO: Check if this import is used
import { AutoRemediationEngine } from '../engines/auto-remediation-engine'; // TODO: Check if this import is used
import { ReportGenerator } from '../services/report-generator'; // TODO: Check if this import is used
import { NotificationService } from '../services/notification-service'; // TODO: Check if this import is used
import { config } from '../config';  // TODO: Check if this import is used
// TODO: Check if this import is used
interface Services {
  complianceEngine: ComplianceEngine;
  remediationEngine: AutoRemediationEngine;
  reportGenerator: ReportGenerator;
  notificationService: NotificationService;
}

export function setupWebhooks(app: App, services: Services) {
  const { complianceEngine, remediationEngine, reportGenerator, notificationService } = services;

  /**
   * Handle pull request events
   */
  app.webhooks.on('pull_request.opened', async ({ octokit, payload }) => {
    logger.info(
      `Pull request opened: ${payload.repository.full_name}#${payload.pull_request.number}`
    );

    try {
      // Scan pull request
      const result = await complianceEngine.scanPullRequest(
        octokit,
        payload.repository.owner.login,
        payload.repository.name,
        payload.pull_request.number
      );

      // Create check run
      await createCheckRun(octokit, payload, result);

      // Post comment with results
      await postPRComment(octokit, payload, result);

      // Send notification
      await notificationService.notify({
        type: 'scan_complete',
        owner: payload.repository.owner.login,
        repo: payload.repository.name,
        result,
      });

      // Auto-remediate if enabled
      if (config.compliance.autoRemediate && result.violations.length > 0) {
        const remediationResults = await remediationEngine.autoRemediate(
          octokit,
          payload.repository.owner.login,
          payload.repository.name,
          result.violations.filter(v => v.autoFixable)
        );

        await notificationService.notify({
          type: 'remediation_complete',
          owner: payload.repository.owner.login,
          repo: payload.repository.name,
          remediation: remediationResults,
        });
      }
    } catch (error) {
      logger.error('Error handling pull_request.opened:', error);
    }
  });

  /**
   * Handle pull request synchronize (new commits)
   */
  app.webhooks.on('pull_request.synchronize', async ({ octokit, payload }) => {
    logger.info(
      `Pull request synchronized: ${payload.repository.full_name}#${payload.pull_request.number}`
    );

    try {
      const result = await complianceEngine.scanPullRequest(
        octokit,
        payload.repository.owner.login,
        payload.repository.name,
        payload.pull_request.number
      );

      await createCheckRun(octokit, payload, result);
      await postPRComment(octokit, payload, result);
    } catch (error) {
      logger.error('Error handling pull_request.synchronize:', error);
    }
  });

  /**
   * Handle push events
   */
  app.webhooks.on('push', async ({ octokit, payload }) => {
    // Only scan pushes to main/master branch
    const defaultBranch = payload.repository.default_branch;
    const pushedBranch = payload.ref.replace('refs/heads/', '');

    if (pushedBranch !== defaultBranch) {
      return;
    }

    logger.info(`Push to ${defaultBranch}: ${payload.repository.full_name}`);

    try {
      const result = await complianceEngine.scanRepository(
        octokit,
        payload.repository.owner.login,
        payload.repository.name
      );

      if (result.violations.length > 0) {
        await notificationService.notify({
          type: 'violation_found',
          owner: payload.repository.owner.login,
          repo: payload.repository.name,
          violations: result.violations,
        });

        // Create an issue for violations
        await createComplianceIssue(octokit, payload, result);
      }
    } catch (error) {
      logger.error('Error handling push:', error);
    }
  });

  /**
   * Handle installation events
   */
  app.webhooks.on('installation.created', async ({ octokit, payload }) => {
    logger.info(`App installed for: ${payload.installation.account.login}`);

    // Send welcome notification
    // Perform initial scan on all repositories
    if (payload.repositories) {
      for (const repo of payload.repositories) {
        try {
          await complianceEngine.scanRepository(
            octokit,
            payload.installation.account.login,
            repo.name
          );
        } catch (error) {
          logger.error(`Error scanning repository ${repo.name}:`, error);
        }
      }
    }
  });

  /**
   * Handle repository events
   */
  app.webhooks.on('repository.created', async ({ octokit, payload }) => {
    logger.info(`New repository created: ${payload.repository.full_name}`);

    try {
      // Perform initial scan
      await complianceEngine.scanRepository(
        octokit,
        payload.repository.owner.login,
        payload.repository.name
      );
    } catch (error) {
      logger.error('Error scanning new repository:', error);
    }
  });

  /**
   * Handle issue comment events (for commands)
   */
  app.webhooks.on('issue_comment.created', async ({ octokit, payload }) => {
    const comment = payload.comment.body.trim();

    // Check for bot commands
    if (!comment.startsWith('/compliance')) {
      return;
    }

    logger.info(`Compliance command received: ${comment}`);

    try {
      if (comment === '/compliance scan') {
        // Trigger full repository scan
        const result = await complianceEngine.scanRepository(
          octokit,
          payload.repository.owner.login,
          payload.repository.name
        );

        // Post results as comment
        await octokit.rest.issues.createComment({
          owner: payload.repository.owner.login,
          repo: payload.repository.name,
          issue_number: payload.issue.number,
          body: generateScanSummary(result),
        });
      } else if (comment === '/compliance report') {
        // Generate and post report
        const report = await reportGenerator.generate(
          octokit,
          payload.repository.owner.login,
          payload.repository.name,
          'markdown'
        );

        await octokit.rest.issues.createComment({
          owner: payload.repository.owner.login,
          repo: payload.repository.name,
          issue_number: payload.issue.number,
          body: report.content || 'Report generation failed',
        });
      }
    } catch (error) {
      logger.error('Error handling issue comment:', error);
    }
  });
}

/**
 * Create a check run for pull request
 */
async function createCheckRun(octokit: any, payload: any, result: any) {
  const conclusion = result.violations.length === 0 ? 'success' : 'failure';
  const critical = result.summary.critical;
  const high = result.summary.high;

  await octokit.rest.checks.create({
    owner: payload.repository.owner.login,
    repo: payload.repository.name,
    name: 'Compliance Check',
    head_sha: payload.pull_request.head.sha,
    status: 'completed',
    conclusion,
    output: {
      title: 'Compliance Scan Results',
      summary: `Found ${result.violations.length} violation(s) - 🔴 ${critical} critical, 🟠 ${high} high`,
      text: generateCheckOutput(result),
      annotations: result.violations.slice(0, 50).map((v: any) => ({
        path: v.file || 'unknown',
        start_line: v.line || 1,
        end_line: v.line || 1,
        annotation_level:
          v.severity === 'critical' || v.severity === 'high' ? 'failure' : 'warning',
        message: v.title,
        title: `[${v.framework.toUpperCase()}] ${v.title}`,
      })),
    },
  });
}

/**
 * Post comment on pull request
 */
async function postPRComment(octokit: any, payload: any, result: any) {
  const comment = generatePRComment(result);

  await octokit.rest.issues.createComment({
    owner: payload.repository.owner.login,
    repo: payload.repository.name,
    issue_number: payload.pull_request.number,
    body: comment,
  });
}

/**
 * Create compliance issue
 */
async function createComplianceIssue(octokit: any, payload: any, result: any) {
  const critical = result.violations.filter((v: any) => v.severity === 'critical');

  if (critical.length === 0) {
    return; // Only create issues for critical violations
  }

  await octokit.rest.issues.create({
    owner: payload.repository.owner.login,
    repo: payload.repository.name,
    title: `🚨 ${critical.length} Critical Compliance Violation(s) Detected`,
    body: generateIssueBody(result),
    labels: ['compliance', 'security', 'critical'],
  });
}

/**
 * Generate check output
 */
function generateCheckOutput(result: any): string {
  return `
## Compliance Scan Results

**Total Violations**: ${result.violations.length}

### Severity Breakdown
- 🔴 Critical: ${result.summary.critical}
- 🟠 High: ${result.summary.high}
- 🟡 Medium: ${result.summary.medium}
- 🔵 Low: ${result.summary.low}

### Frameworks Scanned
${result.frameworks.map((f: string) => `- ${f.toUpperCase()}`).join('\n')}

**Scan Duration**: ${result.scanDuration}ms
`;
}

/**
 * Generate PR comment
 */
function generatePRComment(result: any): string {
  if (result.violations.length === 0) {
    return `
## ✅ Compliance Check Passed

All compliance checks passed successfully!

### Frameworks Scanned
${result.frameworks.map((f: string) => `- ${f.toUpperCase()}`).join('\n')}
`;
  }

  return `
## ⚠️ Compliance Violations Detected

Found **${result.violations.length}** violation(s) in this pull request.

### Severity Breakdown
- 🔴 Critical: ${result.summary.critical}
- 🟠 High: ${result.summary.high}
- 🟡 Medium: ${result.summary.medium}
- 🔵 Low: ${result.summary.low}

### Top Violations
${result.violations
  .slice(0, 5)
  .map(
    (v: any, i: number) => `
${i + 1}. **[${v.framework.toUpperCase()}] ${v.title}** (${v.severity})
   - File: \`${v.file || 'N/A'}\`${v.line ? ` (Line ${v.line})` : ''}
   - ${v.description}
`
  )
  .join('\n')}

${result.violations.length > 5 ? `\n... and ${result.violations.length - 5} more` : ''}

---
🤖 Powered by [AI Compliance Guardian](https://github.com/marketplace/ai-compliance-guardian)
`;
}

/**
 * Generate scan summary
 */
function generateScanSummary(result: any): string {
  return `
## 📊 Compliance Scan Summary

**Total Violations**: ${result.violations.length}
**Scan Duration**: ${result.scanDuration}ms
**Timestamp**: ${result.timestamp}

### Severity Breakdown
| Severity | Count |
|----------|-------|
| 🔴 Critical | ${result.summary.critical} |
| 🟠 High | ${result.summary.high} |
| 🟡 Medium | ${result.summary.medium} |
| 🔵 Low | ${result.summary.low} |

### Frameworks Scanned
${result.frameworks.map((f: string) => `- ${f.toUpperCase()}`).join('\n')}
`;
}

/**
 * Generate issue body
 */
function generateIssueBody(result: any): string {
  const critical = result.violations.filter((v: any) => v.severity === 'critical');

  return `
## 🚨 Critical Compliance Violations

Our automated compliance scan detected **${critical.length}** critical violation(s) that require immediate attention.

### Critical Violations

${critical
  .map(
    (v: any, i: number) => `
#### ${i + 1}. [${v.framework.toUpperCase()}] ${v.title}

**File**: \`${v.file || 'N/A'}\`${v.line ? ` (Line ${v.line})` : ''}
**Severity**: ${v.severity}

**Description**: ${v.description}

${v.recommendation ? `**Recommendation**: ${v.recommendation}` : ''}

---
`
  )
  .join('\n')}

### Next Steps

1. Review the violations listed above
2. Apply recommended fixes
3. Run \`/compliance scan\` to verify

---
🤖 This issue was automatically created by [AI Compliance Guardian](https://github.com/marketplace/ai-compliance-guardian)
`;
}
