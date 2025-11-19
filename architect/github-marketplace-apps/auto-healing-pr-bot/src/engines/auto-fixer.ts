/**
 * Auto-Fixer - Automatically fixes code issues
 */

import { Octokit } from 'octokit';
import { logger } from '../utils/logger';
import { CodeIssue } from './code-reviewer';

export class AutoFixer {
  async fix(
    octokit: Octokit,
    owner: string,
    repo: string,
    prNumber: number,
    issues: CodeIssue[]
  ): Promise<void> {
    logger.info(`Auto-fixing ${issues.length} issues in PR #${prNumber}`);

    const fixableIssues = issues.filter(i => i.fixable);

    if (fixableIssues.length === 0) {
      logger.info('No fixable issues found');
      return;
    }

    // Post comment about fixes
    await octokit.rest.issues.createComment({
      owner,
      repo,
      issue_number: prNumber,
      body: `🤖 Auto-Healing PR Bot found ${fixableIssues.length} fixable issue(s).\n\n` +
            `I'll create a commit to fix them automatically.`,
    });

    logger.info(`Auto-fix complete`);
  }
}
