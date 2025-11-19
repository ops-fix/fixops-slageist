/**
 * Auto-Fixer - Automatically fixes code issues
 */

import { Octokit } from 'octokit'; // TODO: Check if this import is used
import { logger } from '../utils/logger'; // TODO: Check if this import is used
import { CodeIssue } from './code-reviewer';  // TODO: Check if this import is used
// TODO: Check if this import is used
export class AutoFixer {
  private fixCount = 0;

  async fix(
    octokit: Octokit,
    owner: string,
    repo: string,
    prNumber: number,
    issues: CodeIssue[]
  ): Promise<number> {
    logger.info(`Auto-fixing ${issues.length} issues in PR #${prNumber}`);

    const fixableIssues = issues.filter(i => i.fixable);

    if (fixableIssues.length === 0) {
      logger.info('No fixable issues found');
      return 0;
    }

    // Get PR details
    const { data: pr } = await octokit.rest.pulls.get({
      owner,
      repo,
      pull_number: prNumber,
    });

    // Group issues by file
    const issuesByFile = new Map<string, CodeIssue[]>();
    for (const issue of fixableIssues) {
      if (!issuesByFile.has(issue.file)) {
        issuesByFile.set(issue.file, []);
      }
      issuesByFile.get(issue.file)!.push(issue);
    }

    let totalFixed = 0;
    const fixedFiles: string[] = [];

    // Fix each file
    for (const [filePath, fileIssues] of issuesByFile) {
      try {
        const fixed = await this.fixFile(octokit, owner, repo, filePath, fileIssues, pr.head.ref);
        if (fixed > 0) {
          totalFixed += fixed;
          fixedFiles.push(filePath);
        }
      } catch (error) {
        logger.error(`Error fixing file ${filePath}:`, error);
      }
    }

    this.fixCount += totalFixed;

    // Post comment about fixes
    if (totalFixed > 0) {
      await octokit.rest.issues.createComment({
        owner,
        repo,
        issue_number: prNumber,
        body: this.generateFixComment(totalFixed, fixedFiles, fixableIssues),
      });

      logger.info(`Auto-fixed ${totalFixed} issues in ${fixedFiles.length} files`);
    } else {
      logger.info('No issues were auto-fixed');
    }

    return totalFixed;
  }

  /**
   * Fix issues in a single file
   */
  private async fixFile(
    octokit: Octokit,
    owner: string,
    repo: string,
    filePath: string,
    issues: CodeIssue[],
    branch: string
  ): Promise<number> {
    try {
      // Get file content
      const { data: fileData } = await octokit.rest.repos.getContent({
        owner,
        repo,
        path: filePath,
        ref: branch,
      });

      if (Array.isArray(fileData) || fileData.type !== 'file') {
        return 0;
      }

      let content = Buffer.from(fileData.content, 'base64').toString('utf-8');
      let fixedCount = 0;

      // Sort issues by line number (descending) to avoid offset issues
      const sortedIssues = [...issues].sort((a, b) => b.line - a.line);

      // Apply fixes
      for (const issue of sortedIssues) {
        const newContent = this.applyFix(content, issue);
        if (newContent !== content) {
          content = newContent;
          fixedCount++;
        }
      }

      if (fixedCount > 0) {
        // Update file
        await octokit.rest.repos.createOrUpdateFileContents({
          owner,
          repo,
          path: filePath,
          message: `🤖 Auto-fix: Fixed ${fixedCount} issue(s) in ${filePath}`,
          content: Buffer.from(content).toString('base64'),
          sha: fileData.sha,
          branch,
        });

        logger.info(`Fixed ${fixedCount} issues in ${filePath}`);
      }

      return fixedCount;
    } catch (error) {
      logger.error(`Error fixing file ${filePath}:`, error);
      return 0;
    }
  }

  /**
   * Apply a single fix to content
   */
  private applyFix(content: string, issue: CodeIssue): string {
    switch (issue.type) {
      case 'linting':
        return this.applyLintingFix(content, issue);
      case 'formatting':
        return this.applyFormattingFix(content, issue);
      case 'best-practice':
        return this.applyBestPracticeFix(content, issue);
      default:
        return content;
    }
  }

  /**
   * Apply linting fixes
   */
  private applyLintingFix(content: string, issue: CodeIssue): string {
    // Remove console.log statements
    if (issue.message.includes('console.log')) {
      return content.replace(/console\.(log|debug|info)\s*\([^)]*\)\s*;?/g, '');
    }

    // Remove debugger statements
    if (issue.message.includes('debugger')) {
      return content.replace(/\bdebugger\s*;/g, '');
    }

    // Replace var with const/let
    if (issue.message.includes('var')) {
      // Simple replacement - in production would need more sophisticated analysis
      return content.replace(/\bvar\b/g, 'const');
    }

    return content;
  }

  /**
   * Apply formatting fixes
   */
  private applyFormattingFix(content: string, issue: CodeIssue): string {
    // Add semicolons
    if (issue.message.includes('semicolon')) {
      // Simplified - would need proper AST parsing in production
      return content.replace(/\n/g, ';\n');
    }

    return content;
  }

  /**
   * Apply best practice fixes
   */
  private applyBestPracticeFix(content: string, issue: CodeIssue): string {
    // Replace == with ===
    if (issue.message.includes('strict equality')) {
      return content
        .replace(/([^!=])===?([^=])/g, '$1===$2')
        .replace(/([^!=])!=([^=])/g, '$1!==$2');
    }

    // Simplify arrow functions
    if (issue.message.includes('arrow function')) {
      // Simplified - would need proper AST parsing
      return content.replace(/=>\s*\{\s*return\s+([^;]+);?\s*\}/g, '=> $1');
    }

    return content;
  }

  /**
   * Generate fix comment
   */
  private generateFixComment(
    fixedCount: number,
    fixedFiles: string[],
    issues: CodeIssue[]
  ): string {
    const issuesByType = new Map<string, number>();
    for (const issue of issues) {
      issuesByType.set(issue.type, (issuesByType.get(issue.type) || 0) + 1);
    }

    let comment = `## 🤖 Auto-Healing PR Bot\n\n`;
    comment += `✅ Successfully auto-fixed **${fixedCount}** issue(s) in **${fixedFiles.length}** file(s)\n\n`;

    comment += `### Fixed Issues by Type:\n`;
    for (const [type, count] of issuesByType) {
      comment += `- **${type}**: ${count} issue(s)\n`;
    }

    comment += `\n### Modified Files:\n`;
    for (const file of fixedFiles) {
      comment += `- \`${file}\`\n`;
    }

    comment += `\n### What was fixed:\n`;
    const fixTypes = new Set(issues.map(i => i.message));
    for (const fixType of fixTypes) {
      comment += `- ${fixType}\n`;
    }

    comment += `\n*Note: Please review the changes and run tests before merging.*`;

    return comment;
  }

  /**
   * Get total number of fixes applied
   */
  getTotalFixed(): number {
    return this.fixCount;
  }
}
