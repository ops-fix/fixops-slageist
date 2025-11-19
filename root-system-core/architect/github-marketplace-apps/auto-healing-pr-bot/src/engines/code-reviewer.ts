/**
 * Code Reviewer - AI-powered code review with comprehensive checks
 */

import { Octokit } from 'octokit'; // TODO: Check if this import is used
import { logger } from '../utils/logger';  // TODO: Check if this import is used
// TODO: Check if this import is used
export interface CodeIssue {
  file: string;
  line: number;
  type: 'linting' | 'formatting' | 'security' | 'performance' | 'best-practice';
  severity: 'critical' | 'high' | 'medium' | 'low';
  message: string;
  fixable: boolean;
  suggestion?: string;
}

interface ReviewRule {
  name: string;
  pattern: RegExp;
  type: CodeIssue['type'];
  severity: CodeIssue['severity'];
  message: string;
  fixable: boolean;
  suggestion?: string;
  fileTypes?: string[];
}

export class CodeReviewer {
  private rules: ReviewRule[] = [
    // Security issues
    {
      name: 'hardcoded-api-key',
      pattern: /(?:api[_-]?key|apikey)\s*[:=]\s*['"][a-zA-Z0-9]{20,}['"]/gi,
      type: 'security',
      severity: 'critical',
      message: 'Hardcoded API key detected',
      fixable: false,
      suggestion: 'Use environment variables for API keys',
    },
    {
      name: 'hardcoded-password',
      pattern: /(?:password|passwd|pwd)\s*[:=]\s*['"][^'"]{8,}['"]/gi,
      type: 'security',
      severity: 'critical',
      message: 'Hardcoded password detected',
      fixable: false,
      suggestion: 'Use secure credential management',
    },
    {
      name: 'sql-injection-risk',
      pattern: /\.query\s*\(\s*['"].*?\$\{.*?\}.*?['"]/g,
      type: 'security',
      severity: 'high',
      message: 'Potential SQL injection vulnerability',
      fixable: false,
      suggestion: 'Use parameterized queries',
    },
    {
      name: 'eval-usage',
      pattern: /\beval\s*\(/g,
      type: 'security',
      severity: 'high',
      message: 'eval() usage detected - security risk',
      fixable: false,
      suggestion: 'Avoid eval(), use safer alternatives',
    },

    // Linting issues
    {
      name: 'console-log',
      pattern: /console\.(log|debug|info)\s*\(/g,
      type: 'linting',
      severity: 'low',
      message: 'console.log() should be removed before production',
      fixable: true,
      suggestion: 'Use proper logging library',
    },
    {
      name: 'debugger-statement',
      pattern: /\bdebugger\s*;/g,
      type: 'linting',
      severity: 'medium',
      message: 'debugger statement should be removed',
      fixable: true,
      suggestion: 'Remove debugger statement',
    },
    {
      name: 'var-usage',
      pattern: /\bvar\s+\w+/g,
      type: 'linting',
      severity: 'low',
      message: 'Use const/let instead of var',
      fixable: true,
      suggestion: 'Replace var with const or let',
      fileTypes: ['.js', '.ts'],
    },
    {
      name: 'todo-comment',
      pattern: /\/\/\s*TODO(?!:)/gi,
      type: 'linting',
      severity: 'low',
      message: 'TODO comment without details',
      fixable: false,
      suggestion: 'Add description to TODO: // TODO: description',
    },

    // Performance issues
    {
      name: 'nested-loops',
      pattern: /for\s*\([^)]+\)\s*\{[^}]*for\s*\([^)]+\)\s*\{[^}]*for\s*\(/gs,
      type: 'performance',
      severity: 'medium',
      message: 'Triple nested loop detected - O(n³) complexity',
      fixable: false,
      suggestion: 'Consider optimizing algorithm complexity',
    },
    {
      name: 'sync-file-operations',
      pattern: /fs\.(readFileSync|writeFileSync|appendFileSync)/g,
      type: 'performance',
      severity: 'medium',
      message: 'Synchronous file operation blocks event loop',
      fixable: false,
      suggestion: 'Use async file operations',
      fileTypes: ['.js', '.ts'],
    },
    {
      name: 'inefficient-array-concat',
      pattern: /\.concat\s*\(/g,
      type: 'performance',
      severity: 'low',
      message: 'Array concat in loop is inefficient',
      fixable: false,
      suggestion: 'Use push() or spread operator',
    },

    // Best practices
    {
      name: 'missing-error-handling',
      pattern: /await\s+[^;]+(?!\.catch\(|try)/g,
      type: 'best-practice',
      severity: 'medium',
      message: 'Unhandled promise - add error handling',
      fixable: false,
      suggestion: 'Use try/catch or .catch()',
    },
    {
      name: 'magic-numbers',
      pattern: /(?<![a-zA-Z_])[0-9]{3,}(?![a-zA-Z_])/g,
      type: 'best-practice',
      severity: 'low',
      message: 'Magic number detected',
      fixable: false,
      suggestion: 'Extract to named constant',
    },
    {
      name: 'arrow-function-return',
      pattern: /=>\s*\{[^}]*return\s+[^;]+;?\s*\}/g,
      type: 'best-practice',
      severity: 'low',
      message: 'Unnecessary braces in arrow function',
      fixable: true,
      suggestion: 'Use implicit return: => value',
    },
    {
      name: 'equality-check',
      pattern: /[^!=]==[^=]|[^!=]!=[^=]/g,
      type: 'best-practice',
      severity: 'low',
      message: 'Use strict equality (=== or !==)',
      fixable: true,
      suggestion: 'Replace == with === and != with !==',
      fileTypes: ['.js', '.ts'],
    },

    // TypeScript specific
    {
      name: 'any-type',
      pattern: /:\s*any(?![a-zA-Z])/g,
      type: 'best-practice',
      severity: 'medium',
      message: 'Avoid using any type',
      fixable: false,
      suggestion: 'Use specific type or unknown',
      fileTypes: ['.ts', '.tsx'],
    },
    {
      name: 'no-explicit-return-type',
      pattern: /function\s+\w+\s*\([^)]*\)\s*\{/g,
      type: 'best-practice',
      severity: 'low',
      message: 'Function missing explicit return type',
      fixable: false,
      suggestion: 'Add return type annotation',
      fileTypes: ['.ts', '.tsx'],
    },

    // React specific
    {
      name: 'missing-key-prop',
      pattern: /\.map\s*\([^)]*=>\s*<[^>]+(?!key=)/g,
      type: 'best-practice',
      severity: 'high',
      message: 'Missing key prop in mapped component',
      fixable: false,
      suggestion: 'Add unique key prop',
      fileTypes: ['.jsx', '.tsx'],
    },
  ];

  async review(
    octokit: Octokit,
    owner: string,
    repo: string,
    prNumber: number
  ): Promise<CodeIssue[]> {
    logger.info(`Reviewing PR #${prNumber}`);

    const issues: CodeIssue[] = [];

    try {
      // Get PR files
      const { data: files } = await octokit.rest.pulls.listFiles({
        owner,
        repo,
        pull_number: prNumber,
      });

      // Get PR details for better context
      const { data: pr } = await octokit.rest.pulls.get({
        owner,
        repo,
        pull_number: prNumber,
      });

      logger.info(`Reviewing ${files.length} files in PR #${prNumber}`);

      for (const file of files) {
        // Skip deleted files
        if (file.status === 'removed') continue;

        // Get file content
        const fileContent = await this.getFileContent(
          octokit,
          owner,
          repo,
          file.filename,
          pr.head.sha
        );
        if (!fileContent) continue;

        // Review file
        const fileIssues = this.reviewFile(file.filename, fileContent, file.patch || '');
        issues.push(...fileIssues);
      }

      logger.info(`Found ${issues.length} issues across ${files.length} files`);
      return issues;
    } catch (error) {
      logger.error('Error reviewing code:', error);
      return [];
    }
  }

  /**
   * Review a single file
   */
  private reviewFile(filename: string, content: string, patch: string): CodeIssue[] {
    const issues: CodeIssue[] = [];
    const ext = filename.substring(filename.lastIndexOf('.'));

    for (const rule of this.rules) {
      // Check if rule applies to this file type
      if (rule.fileTypes && !rule.fileTypes.includes(ext)) {
        continue;
      }

      // Reset regex lastIndex
      rule.pattern.lastIndex = 0;

      // Find matches
      let match;
      while ((match = rule.pattern.exec(content)) !== null) {
        // Calculate line number
        const lineNumber = content.substring(0, match.index).split('\n').length;

        issues.push({
          file: filename,
          line: lineNumber,
          type: rule.type,
          severity: rule.severity,
          message: rule.message,
          fixable: rule.fixable,
          suggestion: rule.suggestion,
        });
      }
    }

    return issues;
  }

  /**
   * Get file content from repository
   */
  private async getFileContent(
    octokit: Octokit,
    owner: string,
    repo: string,
    path: string,
    ref: string
  ): Promise<string | null> {
    try {
      const { data } = await octokit.rest.repos.getContent({
        owner,
        repo,
        path,
        ref,
      });

      if (Array.isArray(data) || data.type !== 'file') {
        return null;
      }

      return Buffer.from(data.content, 'base64').toString('utf-8');
    } catch (error) {
      logger.debug(`Could not fetch content for ${path}:`, error);
      return null;
    }
  }

  /**
   * Get review statistics
   */
  getStats(issues: CodeIssue[]): {
    total: number;
    bySeverity: Record<string, number>;
    byType: Record<string, number>;
    fixable: number;
  } {
    const bySeverity: Record<string, number> = {};
    const byType: Record<string, number> = {};
    let fixable = 0;

    for (const issue of issues) {
      bySeverity[issue.severity] = (bySeverity[issue.severity] || 0) + 1;
      byType[issue.type] = (byType[issue.type] || 0) + 1;
      if (issue.fixable) fixable++;
    }

    return {
      total: issues.length,
      bySeverity,
      byType,
      fixable,
    };
  }
}
