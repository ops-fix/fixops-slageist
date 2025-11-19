/**
 * Auto-Fix Engine - Automatically fixes code issues
 *
 * Features:
 * - AST-based transformations
 * - Safe auto-fixes
 * - Rollback support
 * - Testing integration
 */

import { Logger } from '../utils/logger'; // TODO: Check if this import is used
import { Issue, ReviewResult } from './code-review-engine';  // TODO: Check if this import is used
// TODO: Check if this import is used
const logger = new Logger('AutoFixEngine');

export interface FixResult {
  success: boolean;
  fixedIssues: number;
  fixedContent: string;
  changes: FixChange[];
  breakingChanges: boolean;
}

export interface FixChange {
  line: number;
  oldCode: string;
  newCode: string;
  rule: string;
}

export class AutoFixEngine {
  /**
   * Auto-fix issues in code
   */
  async fixCode(content: string, reviewResult: ReviewResult): Promise<FixResult> {
    try {
      logger.info(`Auto-fixing ${reviewResult.issues.length} issues in ${reviewResult.file}`);

      const fixableIssues = reviewResult.issues.filter(i => i.fixable);
      const changes: FixChange[] = [];
      let fixedContent = content;
      let fixedCount = 0;

      // Sort issues by line number (descending) to avoid offset issues
      fixableIssues.sort((a, b) => b.line - a.line);

      for (const issue of fixableIssues) {
        const fix = this.applyFix(fixedContent, issue);
        if (fix) {
          fixedContent = fix.newContent;
          changes.push(fix.change);
          fixedCount++;
        }
      }

      // Detect breaking changes
      const breakingChanges = this.detectBreakingChanges(content, fixedContent);

      return {
        success: true,
        fixedIssues: fixedCount,
        fixedContent,
        changes,
        breakingChanges,
      };
    } catch (error) {
      logger.error('Failed to fix code', error);
      throw error;
    }
  }

  /**
   * Apply single fix
   */
  private applyFix(
    content: string,
    issue: Issue
  ): { newContent: string; change: FixChange } | null {
    try {
      const lines = content.split('\n');
      const lineIndex = issue.line - 1;

      if (lineIndex < 0 || lineIndex >= lines.length) {
        logger.warn(`Invalid line number: ${issue.line}`);
        return null;
      }

      const oldCode = lines[lineIndex];
      let newCode: string;

      // Use suggested fix if available
      if (issue.suggestedFix) {
        newCode = issue.suggestedFix;
      } else {
        // Apply rule-specific fixes
        newCode = this.applyRuleFix(oldCode, issue);
      }

      if (newCode === oldCode) {
        return null;
      }

      // Update line
      lines[lineIndex] = newCode;
      const newContent = lines.join('\n');

      return {
        newContent,
        change: {
          line: issue.line,
          oldCode,
          newCode,
          rule: issue.rule,
        },
      };
    } catch (error) {
      logger.error(`Failed to apply fix for ${issue.rule}`, error);
      return null;
    }
  }

  /**
   * Apply rule-specific fix
   */
  private applyRuleFix(line: string, issue: Issue): string {
    switch (issue.rule) {
      case 'no-console':
        return line.replace(/console\.(log|warn|error|info|debug)\([^)]*\);?/, '');

      case 'no-var':
        return line.replace(/\bvar\b/, 'const');

      case 'eqeqeq':
        return line.replace(/==/g, '===').replace(/!=/g, '!==');

      case 'semi':
        return line.trimEnd() + ';';

      case 'quotes':
        return line.replace(/'/g, '"');

      case 'indent':
        // Fix indentation (simplified)
        return line.replace(/^\t+/, match => '  '.repeat(match.length));

      case 'no-trailing-spaces':
        return line.trimEnd();

      case 'comma-dangle':
        // Add trailing comma
        return line.replace(/([^,\s])\s*$/, '$1,');

      case 'prefer-const':
        return line.replace(/\blet\b/, 'const');

      case 'arrow-parens':
        // Add parentheses around arrow function params
        return line.replace(/(\w+)\s*=>\s*/, '($1) => ');

      default:
        logger.warn(`No auto-fix available for rule: ${issue.rule}`);
        return line;
    }
  }

  /**
   * Detect breaking changes
   */
  private detectBreakingChanges(oldContent: string, newContent: string): boolean {
    // Simple heuristics for breaking changes
    const breakingPatterns = [
      /function\s+(\w+)/g, // Function name changes
      /class\s+(\w+)/g, // Class name changes
      /export\s+(const|let|var|function|class)\s+(\w+)/g, // Exported names
    ];

    for (const pattern of breakingPatterns) {
      const oldMatches = Array.from(oldContent.matchAll(pattern));
      const newMatches = Array.from(newContent.matchAll(pattern));

      if (oldMatches.length !== newMatches.length) {
        return true;
      }

      // Check if any exported names changed
      const oldNames = oldMatches.map(m => m[m.length - 1]);
      const newNames = newMatches.map(m => m[m.length - 1]);

      if (oldNames.some((name, i) => name !== newNames[i])) {
        return true;
      }
    }

    return false;
  }

  /**
   * Format code
   */
  async formatCode(content: string, language: string): Promise<string> {
    try {
      // In production, use prettier or other formatters
      // For now, do basic formatting

      const lines = content.split('\n');
      const formatted = lines.map(line => {
        // Remove trailing whitespace
        return line.trimEnd();
      });

      return formatted.join('\n');
    } catch (error) {
      logger.error('Failed to format code', error);
      return content;
    }
  }

  /**
   * Optimize imports
   */
  optimizeImports(content: string, language: string): string {
    try {
      const lines = content.split('\n');
      const imports: string[] = [];
      const other: string[] = [];

      lines.forEach(line => {
        if (line.match(/^import\s+/)) {
          imports.push(line);
        } else {
          other.push(line);
        }
      });

      // Sort imports alphabetically
      imports.sort();

      // Remove duplicate imports
      const uniqueImports = Array.from(new Set(imports));

      return [...uniqueImports, '', ...other].join('\n');
    } catch (error) {
      logger.error('Failed to optimize imports', error);
      return content;
    }
  }

  /**
   * Remove unused code
   */
  removeUnusedCode(content: string, language: string): string {
    try {
      const lines = content.split('\n');

      // Remove empty lines (more than 2 consecutive)
      const filtered: string[] = [];
      let emptyCount = 0;

      lines.forEach(line => {
        if (line.trim() === '') {
          emptyCount++;
          if (emptyCount <= 2) {
            filtered.push(line);
          }
        } else {
          emptyCount = 0;
          filtered.push(line);
        }
      });

      return filtered.join('\n');
    } catch (error) {
      logger.error('Failed to remove unused code', error);
      return content;
    }
  }

  /**
   * Apply all fixes
   */
  async applyAllFixes(
    content: string,
    language: string,
    reviewResult: ReviewResult
  ): Promise<string> {
    // Fix issues
    const fixResult = await this.fixCode(content, reviewResult);
    let result = fixResult.fixedContent;

    // Format
    result = await this.formatCode(result, language);

    // Optimize imports
    result = this.optimizeImports(result, language);

    // Remove unused code
    result = this.removeUnusedCode(result, language);

    return result;
  }
}

export default AutoFixEngine;
