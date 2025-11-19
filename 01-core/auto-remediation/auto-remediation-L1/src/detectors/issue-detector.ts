/**
 * Issue Detector - Comprehensive CI/CD failure detection
 */

import { Octokit } from '@octokit/rest';
import { DetectedIssue } from '../types';
import { logger } from '../logger';
import { ErrorHandler, GitHubAPIError } from '../error-handler';

export interface DetectorConfig {
  owner: string;
  repo: string;
  confidenceThreshold: number;
}

export abstract class BaseDetector {
  protected octokit: Octokit;
  protected config: DetectorConfig;

  constructor(octokit: Octokit, config: DetectorConfig) {
    this.octokit = octokit;
    this.config = config;
  }

  abstract detect(): Promise<DetectedIssue[]>;
  abstract get name(): string;
}

/**
 * Detects workflow run failures
 */
export class WorkflowFailureDetector extends BaseDetector {
  get name(): string {
    return 'WorkflowFailureDetector';
  }

  async detect(): Promise<DetectedIssue[]> {
    const issues: DetectedIssue[] = [];

    try {
      logger.debug(`[${this.name}] Fetching recent workflow runs`);

      const { data: workflowRuns } = await this.octokit.actions.listWorkflowRunsForRepo({
        owner: this.config.owner,
        repo: this.config.repo,
        per_page: 30,
        status: 'completed',
      });

      logger.debug(`[${this.name}] Found ${workflowRuns.total_count} completed runs`);

      for (const run of workflowRuns.workflow_runs) {
        if (run.conclusion === 'failure' || run.conclusion === 'timed_out') {
          const issue = await this.analyzeWorkflowRun(run);
          if (issue) {
            issues.push(issue);
          }
        }
      }

      logger.info(`[${this.name}] Detected ${issues.length} workflow issues`);
    } catch (error) {
      ErrorHandler.handle(error, { detector: this.name });
    }

    return issues;
  }

  private async analyzeWorkflowRun(run: any): Promise<DetectedIssue | null> {
    const name = run.name?.toLowerCase() || '';
    const headCommit = run.head_commit?.message || '';

    // Lint failures
    if (name.includes('lint') || name.includes('eslint') || name.includes('prettier')) {
      return {
        type: 'lint',
        severity: 'low',
        message: `Linting failed in workflow: ${run.name}`,
        confidence: 0.95,
        file: undefined,
      };
    }

    // Security/audit failures
    if (name.includes('security') || name.includes('audit') || name.includes('vulnerability')) {
      return {
        type: 'security',
        severity: 'high',
        message: `Security check failed in workflow: ${run.name}`,
        confidence: 0.90,
        file: undefined,
      };
    }

    // Test failures
    if (name.includes('test') || name.includes('spec') || name.includes('jest')) {
      return {
        type: 'test',
        severity: 'medium',
        message: `Tests failed in workflow: ${run.name}`,
        confidence: 0.75,
        file: undefined,
      };
    }

    // Build failures
    if (name.includes('build') || name.includes('compile')) {
      return {
        type: 'build',
        severity: 'high',
        message: `Build failed in workflow: ${run.name}`,
        confidence: 0.80,
        file: undefined,
      };
    }

    // Dependency issues
    if (name.includes('dependency') || name.includes('npm') || name.includes('package')) {
      return {
        type: 'dependency',
        severity: 'medium',
        message: `Dependency issue in workflow: ${run.name}`,
        confidence: 0.85,
        file: undefined,
      };
    }

    // Check if it's a timeout
    if (run.conclusion === 'timed_out') {
      return {
        type: 'build',
        severity: 'medium',
        message: `Workflow timed out: ${run.name}`,
        confidence: 0.70,
        file: undefined,
      };
    }

    logger.debug(`[${this.name}] Could not classify workflow failure: ${run.name}`);
    return null;
  }
}

/**
 * Detects check run failures
 */
export class CheckRunDetector extends BaseDetector {
  get name(): string {
    return 'CheckRunDetector';
  }

  async detect(): Promise<DetectedIssue[]> {
    const issues: DetectedIssue[] = [];

    try {
      logger.debug(`[${this.name}] Fetching recent check runs`);

      // Get latest commit
      const { data: commits } = await this.octokit.repos.listCommits({
        owner: this.config.owner,
        repo: this.config.repo,
        per_page: 1,
      });

      if (commits.length === 0) {
        return issues;
      }

      const latestCommit = commits[0];

      // Get check runs for latest commit
      const { data: checkRuns } = await this.octokit.checks.listForRef({
        owner: this.config.owner,
        repo: this.config.repo,
        ref: latestCommit.sha,
      });

      logger.debug(`[${this.name}] Found ${checkRuns.total_count} check runs`);

      for (const check of checkRuns.check_runs) {
        if (
          check.conclusion === 'failure' ||
          check.conclusion === 'action_required' ||
          check.conclusion === 'timed_out'
        ) {
          const issue = this.analyzeCheckRun(check);
          if (issue) {
            issues.push(issue);
          }
        }
      }

      logger.info(`[${this.name}] Detected ${issues.length} check run issues`);
    } catch (error) {
      ErrorHandler.handle(error, { detector: this.name });
    }

    return issues;
  }

  private analyzeCheckRun(check: any): DetectedIssue | null {
    const name = check.name?.toLowerCase() || '';
    const output = check.output?.title?.toLowerCase() || '';

    // Analyze based on check name and output
    if (name.includes('lint') || output.includes('lint')) {
      return {
        type: 'lint',
        severity: 'low',
        message: `Check failed: ${check.name}`,
        confidence: 0.90,
        file: undefined,
      };
    }

    if (name.includes('security') || output.includes('vulnerability')) {
      return {
        type: 'security',
        severity: 'high',
        message: `Security check failed: ${check.name}`,
        confidence: 0.85,
        file: undefined,
      };
    }

    if (name.includes('test')) {
      return {
        type: 'test',
        severity: 'medium',
        message: `Test check failed: ${check.name}`,
        confidence: 0.75,
        file: undefined,
      };
    }

    return null;
  }
}

/**
 * Detects issues from pull request reviews
 */
export class PRReviewDetector extends BaseDetector {
  get name(): string {
    return 'PRReviewDetector';
  }

  async detect(): Promise<DetectedIssue[]> {
    const issues: DetectedIssue[] = [];

    try {
      logger.debug(`[${this.name}] Fetching recent pull requests`);

      const { data: prs } = await this.octokit.pulls.list({
        owner: this.config.owner,
        repo: this.config.repo,
        state: 'open',
        sort: 'updated',
        per_page: 10,
      });

      logger.debug(`[${this.name}] Found ${prs.length} open PRs`);

      for (const pr of prs) {
        const prIssues = await this.analyzePRComments(pr.number);
        issues.push(...prIssues);
      }

      logger.info(`[${this.name}] Detected ${issues.length} PR review issues`);
    } catch (error) {
      ErrorHandler.handle(error, { detector: this.name });
    }

    return issues;
  }

  private async analyzePRComments(prNumber: number): Promise<DetectedIssue[]> {
    const issues: DetectedIssue[] = [];

    try {
      const { data: comments } = await this.octokit.pulls.listReviewComments({
        owner: this.config.owner,
        repo: this.config.repo,
        pull_number: prNumber,
        per_page: 50,
      });

      for (const comment of comments) {
        const body = comment.body?.toLowerCase() || '';

        // Look for common review patterns
        if (
          body.includes('security') ||
          body.includes('vulnerability') ||
          body.includes('xss') ||
          body.includes('sql injection')
        ) {
          issues.push({
            type: 'security',
            severity: 'high',
            message: `Security concern in PR #${prNumber}`,
            confidence: 0.70,
            file: comment.path,
          });
        }

        if (body.includes('lint') || body.includes('formatting')) {
          issues.push({
            type: 'lint',
            severity: 'low',
            message: `Code style issue in PR #${prNumber}`,
            confidence: 0.65,
            file: comment.path,
          });
        }
      }
    } catch (error) {
      ErrorHandler.handle(error, { detector: this.name, prNumber });
    }

    return issues;
  }
}

/**
 * Orchestrates all detectors
 */
export class IssueDetectorOrchestrator {
  private detectors: BaseDetector[] = [];
  private octokit: Octokit;
  private config: DetectorConfig;

  constructor(octokit: Octokit, config: DetectorConfig) {
    this.octokit = octokit;
    this.config = config;

    // Register all detectors
    this.registerDetector(new WorkflowFailureDetector(octokit, config));
    this.registerDetector(new CheckRunDetector(octokit, config));
    this.registerDetector(new PRReviewDetector(octokit, config));
  }

  registerDetector(detector: BaseDetector): void {
    this.detectors.push(detector);
    logger.debug(`Registered detector: ${detector.name}`);
  }

  async detectAll(): Promise<DetectedIssue[]> {
    logger.info('Running all issue detectors');

    const allIssues: DetectedIssue[] = [];

    // Run all detectors in parallel
    const results = await Promise.allSettled(this.detectors.map(d => d.detect()));

    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        allIssues.push(...result.value);
      } else {
        logger.error(`Detector ${this.detectors[index].name} failed`, result.reason);
      }
    });

    // Deduplicate issues
    const uniqueIssues = this.deduplicateIssues(allIssues);

    logger.info(`Total unique issues detected: ${uniqueIssues.length}`, {
      byType: this.groupByType(uniqueIssues),
    });

    return uniqueIssues;
  }

  private deduplicateIssues(issues: DetectedIssue[]): DetectedIssue[] {
    const seen = new Set<string>();
    const unique: DetectedIssue[] = [];

    for (const issue of issues) {
      const key = `${issue.type}-${issue.message}-${issue.file || 'global'}`;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(issue);
      }
    }

    return unique;
  }

  private groupByType(issues: DetectedIssue[]): Record<string, number> {
    return issues.reduce(
      (acc, issue) => {
        acc[issue.type] = (acc[issue.type] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );
  }
}
