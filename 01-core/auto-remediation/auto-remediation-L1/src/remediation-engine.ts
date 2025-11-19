/**
 * Autonomous Remediation Engine
 * Core engine for detecting issues and creating PRs automatically
 */

import { Octokit } from '@octokit/rest';
import { execSync } from 'child_process';
import {
  RemediationConfig,
  DetectedIssue,
  FixAction,
  PRResult,
  RemediationStats,
} from './types';
import { logger } from './logger';
import { ErrorHandler, GitHubAPIError, FixApplicationError } from './error-handler';

export class AutonomousRemediationEngine {
  private octokit: Octokit;
  private config: RemediationConfig;
  private stats: RemediationStats;

  constructor(config: RemediationConfig) {
    this.config = config;
    this.octokit = new Octokit({ auth: config.githubToken });
    this.stats = {
      totalRemediations: 0,
      successfulRemediations: 0,
      failedRemediations: 0,
      successRate: 0,
      avgConfidence: 0,
      costSavings: '$0',
      recentPRs: [],
    };
  }

  async run(): Promise<void> {
    logger.info('Starting autonomous remediation cycle');

    try {
      // Step 1: Detect issues
      const issues = await ErrorHandler.retry(() => this.detectIssues(), {
        maxRetries: 3,
        delay: 2000,
        onRetry: (attempt, error) => {
          logger.warn(`Issue detection failed, retry ${attempt}`, { error: error.message });
        },
      });

      logger.info(`Detected ${issues.length} issues`, {
        issueTypes: issues.map(i => i.type),
      });

      if (issues.length === 0) {
        logger.info('No issues detected. System is healthy!');
        return;
      }

      // Step 2: Generate fixes
      const fixes = this.generateFixes(issues);
      logger.info(`Generated ${fixes.length} fixes`, {
        fixTypes: fixes.map(f => f.type),
      });

      // Step 3: Apply fixes and create PRs
      for (const fix of fixes) {
        try {
          await this.applyFixAndCreatePR(fix);
        } catch (error) {
          ErrorHandler.handle(error, { fix: fix.type });
          // Continue with next fix even if one fails
        }
      }

      logger.info('Remediation cycle completed successfully', {
        totalIssues: issues.length,
        appliedFixes: fixes.length,
      });
    } catch (error) {
      logger.error('Remediation cycle failed', error instanceof Error ? error : undefined);
      throw error;
    }
  }

  private async detectIssues(): Promise<DetectedIssue[]> {
    const issues: DetectedIssue[] = [];

    try {
      logger.debug('Fetching recent workflow runs');

      // Check recent workflow runs for failures
      const { data: workflowRuns } = await this.octokit.actions.listWorkflowRunsForRepo({
        owner: this.config.owner,
        repo: this.config.repo,
        per_page: 20,
        status: 'completed',
      });

      logger.debug(`Found ${workflowRuns.total_count} completed workflow runs`);

      for (const run of workflowRuns.workflow_runs) {
        if (run.conclusion === 'failure') {
          logger.debug(`Analyzing failed workflow: ${run.name}`, { runId: run.id });
          const issue = this.analyzeWorkflowFailure(run);
          if (issue) {
            logger.info(`Issue detected: ${issue.type}`, {
              severity: issue.severity,
              confidence: issue.confidence,
            });
            issues.push(issue);
          }
        }
      }
    } catch (error) {
      throw new GitHubAPIError(
        'Failed to fetch workflow runs',
        undefined,
        { owner: this.config.owner, repo: this.config.repo }
      );
    }

    return issues;
  }

  private analyzeWorkflowFailure(run: any): DetectedIssue | null {
    const name = run.name.toLowerCase();

    if (name.includes('lint') || name.includes('eslint')) {
      return {
        type: 'lint',
        severity: 'low',
        message: `Linting failed in ${run.name}`,
        confidence: 0.95,
      };
    }

    if (name.includes('security') || name.includes('audit')) {
      return {
        type: 'security',
        severity: 'high',
        message: `Security check failed in ${run.name}`,
        confidence: 0.90,
      };
    }

    if (name.includes('test')) {
      return {
        type: 'test',
        severity: 'medium',
        message: `Tests failed in ${run.name}`,
        confidence: 0.70,
      };
    }

    return null;
  }

  private generateFixes(issues: DetectedIssue[]): FixAction[] {
    const fixes: FixAction[] = [];

    for (const issue of issues) {
      if (issue.confidence < this.config.confidenceThreshold) {
        logger.info(`Skipping low confidence issue: ${issue.message}`, {
          confidence: issue.confidence,
          threshold: this.config.confidenceThreshold,
        });
        continue;
      }

      const fix = this.createFixAction(issue);
      if (fix) {
        logger.debug(`Created fix action for ${issue.type}`, { fixType: fix.type });
        fixes.push(fix);
      } else {
        logger.warn(`No fix action available for issue type: ${issue.type}`);
      }
    }

    return fixes;
  }

  private createFixAction(issue: DetectedIssue): FixAction | null {
    switch (issue.type) {
      case 'lint':
        return {
          type: 'lint-fix',
          description: 'Auto-fix linting issues',
          commands: ['npm run lint -- --fix || true', 'git add .'],
          confidence: issue.confidence,
          requiresReview: false,
        };

      case 'security':
        return {
          type: 'security-fix',
          description: 'Update vulnerable dependencies',
          commands: ['npm audit fix || true', 'npm install || true', 'git add package*.json'],
          confidence: issue.confidence,
          requiresReview: true,
        };

      case 'dependency':
        return {
          type: 'dependency-update',
          description: 'Update outdated dependencies',
          commands: ['npm update || true', 'git add package*.json'],
          confidence: issue.confidence,
          requiresReview: false,
        };

      default:
        return null;
    }
  }

  private async applyFixAndCreatePR(fix: FixAction): Promise<PRResult> {
    logger.info(`Applying fix: ${fix.description}`, { type: fix.type });

    if (this.config.dryRun) {
      logger.warn('[DRY RUN] Would apply fix and create PR');
      return { success: true };
    }

    try {
      const branchName = `auto-fix/${fix.type}-${Date.now()}`;
      logger.debug(`Creating branch: ${branchName}`);

      // Create branch
      this.exec(`git checkout -b ${branchName}`);

      // Apply fix
      for (const cmd of fix.commands) {
        logger.debug(`Executing: ${cmd}`);
        this.exec(cmd);
      }

      // Check if there are changes
      const status = this.exec('git status --porcelain');
      if (!status.trim()) {
        logger.info('No changes to commit, skipping PR creation');
        this.exec(`git checkout main || git checkout master`);
        this.exec(`git branch -D ${branchName}`);
        return { success: true };
      }

      // Commit and push
      this.exec('git add .');
      this.exec(`git commit -m "🤖 ${fix.description}"`);

      logger.debug(`Pushing branch: ${branchName}`);
      this.exec(`git push -u origin ${branchName}`);

      // Create PR
      const pr = await this.createPR(branchName, fix);

      // Update stats
      this.stats.totalRemediations++;
      if (pr.success) {
        this.stats.successfulRemediations++;
        logger.info(`Fix applied successfully`, { prNumber: pr.prNumber, prUrl: pr.prUrl });
      } else {
        this.stats.failedRemediations++;
        logger.error(`Fix application failed`, undefined, { error: pr.error });
      }

      return pr;
    } catch (error) {
      logger.error('Failed to apply fix', error instanceof Error ? error : undefined, {
        fixType: fix.type,
      });
      this.stats.failedRemediations++;

      throw new FixApplicationError(
        `Failed to apply fix: ${fix.description}`,
        { fixType: fix.type, error: ErrorHandler.sanitizeError(error) }
      );
    }
  }

  private async createPR(branchName: string, fix: FixAction): Promise<PRResult> {
    try {
      const { data: pr } = await this.octokit.pulls.create({
        owner: this.config.owner,
        repo: this.config.repo,
        title: `🤖 ${fix.description}`,
        body: this.generatePRBody(fix),
        head: branchName,
        base: 'main',
      });

      console.log(`✅ PR created: #${pr.number} - ${pr.html_url}`);

      // Add labels
      await this.octokit.issues.addLabels({
        owner: this.config.owner,
        repo: this.config.repo,
        issue_number: pr.number,
        labels: ['auto-remediation', 'automated-pr', fix.type],
      });

      // Track PR
      this.stats.recentPRs.unshift({
        number: pr.number,
        url: pr.html_url,
        status: 'open',
        created: new Date().toISOString(),
      });

      // Keep only last 10 PRs
      this.stats.recentPRs = this.stats.recentPRs.slice(0, 10);

      return {
        success: true,
        prNumber: pr.number,
        prUrl: pr.html_url,
      };
    } catch (error) {
      console.error('❌ Failed to create PR:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  private generatePRBody(fix: FixAction): string {
    return `## 🤖 Autonomous Remediation

**Fix Type**: ${fix.type}
**Confidence**: ${(fix.confidence * 100).toFixed(0)}%
**Automation Level**: ${this.config.automationLevel}
**Requires Review**: ${fix.requiresReview ? '✋ Yes' : '✅ No'}

### Description
${fix.description}

### Changes Applied
${fix.commands.map(cmd => `- \`${cmd}\``).join('\n')}

### Configuration
- **Auto-merge**: ${this.config.autoMergeEnabled ? '✅ Enabled' : '❌ Disabled'}
- **Confidence Threshold**: ${(this.config.confidenceThreshold * 100).toFixed(0)}%

---

*This PR was automatically created by the Autonomous Remediation System (01-core).*
*No AI agent costs incurred. System operates autonomously.*

**Timestamp**: ${new Date().toISOString()}
**Module**: core.auto-remediation@L1
`;
  }

  private exec(command: string): string {
    try {
      return execSync(command, {
        encoding: 'utf8',
        cwd: process.cwd(),
        stdio: ['pipe', 'pipe', 'pipe'],
      });
    } catch (error: any) {
      // Some commands may fail but that's ok
      return error.stdout || '';
    }
  }

  async getStatistics(): Promise<RemediationStats> {
    this.stats.successRate =
      this.stats.totalRemediations > 0
        ? this.stats.successfulRemediations / this.stats.totalRemediations
        : 0;

    // Calculate cost savings (assuming $0.04 per agent invocation)
    const estimatedAgentCost = this.stats.totalRemediations * 0.04;
    this.stats.costSavings = `$${estimatedAgentCost.toFixed(2)}`;

    return this.stats;
  }
}
