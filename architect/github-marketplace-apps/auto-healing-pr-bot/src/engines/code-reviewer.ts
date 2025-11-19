/**
 * Code Reviewer - AI-powered code review
 */

import { Octokit } from 'octokit';
import { logger } from '../utils/logger';

export interface CodeIssue {
  file: string;
  line: number;
  type: 'linting' | 'formatting' | 'security' | 'performance';
  message: string;
  fixable: boolean;
}

export class CodeReviewer {
  async review(
    octokit: Octokit,
    owner: string,
    repo: string,
    prNumber: number
  ): Promise<CodeIssue[]> {
    logger.info(`Reviewing PR #${prNumber}`);

    const issues: CodeIssue[] = [];

    try {
      const { data: files } = await octokit.rest.pulls.listFiles({
        owner,
        repo,
        pull_number: prNumber,
      });

      for (const file of files) {
        if (file.filename.endsWith('.js') || file.filename.endsWith('.ts')) {
          // Simple linting checks
          if (file.patch?.includes('console.log')) {
            issues.push({
              file: file.filename,
              line: 1,
              type: 'linting',
              message: 'Remove console.log statements',
              fixable: true,
            });
          }
        }
      }

      logger.info(`Found ${issues.length} issues`);
      return issues;
    } catch (error) {
      logger.error('Error reviewing code:', error);
      return [];
    }
  }
}
