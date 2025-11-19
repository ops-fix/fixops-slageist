/**
 * Auto-Remediation Engine
 *
 * Automatically fixes compliance violations using AI
 */

import { Octokit } from 'octokit'; // TODO: Check if this import is used
import OpenAI from 'openai'; // TODO: Check if this import is used
import { logger } from '../utils/logger'; // TODO: Check if this import is used
import { ComplianceViolation, RemediationResult, RemediationStrategy } from '../types'; // TODO: Check if this import is used
import { config } from '../config';  // TODO: Check if this import is used
// TODO: Check if this import is used
export class AutoRemediationEngine {
  private fixCount = 0;
  private openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({
      apiKey: config.ai.openaiApiKey,
    });
  }

  /**
   * Auto-remediate compliance violations
   */
  async autoRemediate(
    octokit: Octokit,
    owner: string,
    repo: string,
    violations: ComplianceViolation[]
  ): Promise<RemediationResult[]> {
    logger.info(`Starting auto-remediation for ${owner}/${repo} (${violations.length} violations)`);

    const results: RemediationResult[] = [];

    for (const violation of violations) {
      try {
        const result = await this.remediateViolation(octokit, owner, repo, violation);
        results.push(result);

        if (result.success) {
          this.fixCount++;
        }
      } catch (error) {
        logger.error(`Error remediating violation ${violation.id}:`, error);
        results.push({
          violationId: violation.id,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    logger.info(
      `Auto-remediation completed: ${results.filter(r => r.success).length}/${violations.length} fixed`
    );

    return results;
  }

  /**
   * Remediate a single violation
   */
  private async remediateViolation(
    octokit: Octokit,
    owner: string,
    repo: string,
    violation: ComplianceViolation
  ): Promise<RemediationResult> {
    logger.debug(`Remediating violation: ${violation.id}`);

    // Determine remediation strategy
    const strategy = this.getRemediationStrategy(violation);

    switch (strategy) {
      case 'file_modification':
        return await this.remediateFileModification(octokit, owner, repo, violation);

      case 'configuration_update':
        return await this.remediateConfiguration(octokit, owner, repo, violation);

      case 'pr_creation':
        return await this.createRemediationPR(octokit, owner, repo, violation);

      case 'manual_review':
        return {
          violationId: violation.id,
          success: false,
          strategy,
          message: 'Manual review required',
        };

      default:
        return {
          violationId: violation.id,
          success: false,
          strategy,
          message: 'Unknown remediation strategy',
        };
    }
  }

  /**
   * Get remediation strategy for a violation
   */
  private getRemediationStrategy(violation: ComplianceViolation): RemediationStrategy {
    // Critical and high severity violations require PR review
    if (violation.severity === 'critical' || violation.severity === 'high') {
      return 'pr_creation';
    }

    // File-based violations
    if (violation.file) {
      if (violation.file.endsWith('.yml') || violation.file.endsWith('.yaml')) {
        return 'configuration_update';
      }
      if (violation.autoFixable) {
        return 'file_modification';
      }
    }

    // Default to manual review
    return 'manual_review';
  }

  /**
   * Remediate by modifying a file
   */
  private async remediateFileModification(
    octokit: Octokit,
    owner: string,
    repo: string,
    violation: ComplianceViolation
  ): Promise<RemediationResult> {
    if (!violation.file) {
      return {
        violationId: violation.id,
        success: false,
        strategy: 'file_modification',
        message: 'No file specified',
      };
    }

    try {
      // Get file content
      const { data: fileData } = await octokit.rest.repos.getContent({
        owner,
        repo,
        path: violation.file,
      });

      if (Array.isArray(fileData) || fileData.type !== 'file') {
        throw new Error('Invalid file type');
      }

      const content = Buffer.from(fileData.content, 'base64').toString('utf-8');

      // Use AI to generate fix
      const fixedContent = await this.generateAIFix(violation, content);

      // Update file
      await octokit.rest.repos.createOrUpdateFileContents({
        owner,
        repo,
        path: violation.file,
        message: `Fix: ${violation.title} [AI Compliance Guardian]`,
        content: Buffer.from(fixedContent).toString('base64'),
        sha: fileData.sha,
      });

      return {
        violationId: violation.id,
        success: true,
        strategy: 'file_modification',
        message: `Fixed ${violation.file}`,
      };
    } catch (error) {
      logger.error(`Error in file modification:`, error);
      return {
        violationId: violation.id,
        success: false,
        strategy: 'file_modification',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Remediate by updating configuration
   */
  private async remediateConfiguration(
    octokit: Octokit,
    owner: string,
    repo: string,
    violation: ComplianceViolation
  ): Promise<RemediationResult> {
    // Similar to file modification but specifically for config files
    return await this.remediateFileModification(octokit, owner, repo, violation);
  }

  /**
   * Create a pull request with remediation
   */
  private async createRemediationPR(
    octokit: Octokit,
    owner: string,
    repo: string,
    violation: ComplianceViolation
  ): Promise<RemediationResult> {
    try {
      const branchName = `compliance/fix-${violation.id}`;

      // Get default branch
      const { data: repo_data } = await octokit.rest.repos.get({ owner, repo });
      const defaultBranch = repo_data.default_branch;

      // Get default branch ref
      const { data: ref } = await octokit.rest.git.getRef({
        owner,
        repo,
        ref: `heads/${defaultBranch}`,
      });

      // Create new branch
      await octokit.rest.git.createRef({
        owner,
        repo,
        ref: `refs/heads/${branchName}`,
        sha: ref.object.sha,
      });

      // Make fixes on new branch
      if (violation.file) {
        const { data: fileData } = await octokit.rest.repos.getContent({
          owner,
          repo,
          path: violation.file,
          ref: branchName,
        });

        if (!Array.isArray(fileData) && fileData.type === 'file') {
          const content = Buffer.from(fileData.content, 'base64').toString('utf-8');
          const fixedContent = await this.generateAIFix(violation, content);

          await octokit.rest.repos.createOrUpdateFileContents({
            owner,
            repo,
            path: violation.file,
            message: `Fix: ${violation.title}`,
            content: Buffer.from(fixedContent).toString('base64'),
            sha: fileData.sha,
            branch: branchName,
          });
        }
      }

      // Create pull request
      const { data: pr } = await octokit.rest.pulls.create({
        owner,
        repo,
        title: `[Compliance] Fix: ${violation.title}`,
        head: branchName,
        base: defaultBranch,
        body: this.generatePRBody(violation),
      });

      return {
        violationId: violation.id,
        success: true,
        strategy: 'pr_creation',
        message: `Created PR #${pr.number}`,
        prUrl: pr.html_url,
      };
    } catch (error) {
      logger.error(`Error creating remediation PR:`, error);
      return {
        violationId: violation.id,
        success: false,
        strategy: 'pr_creation',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Generate AI-powered fix for violation
   */
  private async generateAIFix(violation: ComplianceViolation, content: string): Promise<string> {
    const prompt = `
You are an expert in ${violation.framework} compliance.

Fix the following compliance violation:

Title: ${violation.title}
Description: ${violation.description}
Severity: ${violation.severity}
File: ${violation.file}
${violation.line ? `Line: ${violation.line}` : ''}

Original content:
\`\`\`
${content}
\`\`\`

Provide ONLY the fixed content without any explanations.
`;

    const response = await this.openai.chat.completions.create({
      model: config.ai.model,
      messages: [
        {
          role: 'system',
          content: 'You are a compliance expert who fixes code to meet regulatory standards.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: config.ai.temperature,
    });

    return response.choices[0]?.message?.content || content;
  }

  /**
   * Generate PR body for remediation
   */
  private generatePRBody(violation: ComplianceViolation): string {
    return `
## 🤖 AI Compliance Guardian - Auto-Remediation

This PR automatically fixes a compliance violation detected by AI Compliance Guardian.

### Violation Details

- **Framework**: ${violation.framework}
- **Title**: ${violation.title}
- **Severity**: ${violation.severity}
- **File**: ${violation.file || 'N/A'}
${violation.line ? `- **Line**: ${violation.line}` : ''}

### Description

${violation.description}

${violation.recommendation ? `### Recommendation\n\n${violation.recommendation}` : ''}

---

**Note**: This PR was automatically generated. Please review the changes carefully before merging.

For more information, visit the [AI Compliance Guardian documentation](https://docs.architect-platform.io/compliance-guardian).
`;
  }

  /**
   * Get total fixes applied
   */
  async getTotalFixes(): Promise<number> {
    return this.fixCount;
  }
}
