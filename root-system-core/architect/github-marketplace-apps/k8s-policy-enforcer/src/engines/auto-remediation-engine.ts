/**
 * Auto-Remediation Engine - Automatically fixes K8s manifest violations
 *
 * Features:
 * - YAML manipulation
 * - Safe auto-fixes
 * - GitOps integration
 * - PR generation
 */

import yaml from 'js-yaml'; // TODO: Check if this import is used
import { Logger } from '../utils/logger'; // TODO: Check if this import is used
import { PolicyResult, Violation } from './policy-engine'; // TODO: Check if this import is used
import { Octokit } from '@octokit/rest';  // TODO: Check if this import is used
// TODO: Check if this import is used
const logger = new Logger('AutoRemediationEngine');

export interface RemediationResult {
  success: boolean;
  fixedViolations: number;
  fixedManifest: string;
  changes: Change[];
  prUrl?: string;
}

export interface Change {
  path: string;
  oldValue: any;
  newValue: any;
  reason: string;
}

export class AutoRemediationEngine {
  private octokit?: Octokit;

  constructor(githubToken?: string) {
    if (githubToken) {
      this.octokit = new Octokit({ auth: githubToken });
    }
  }

  /**
   * Auto-remediate violations in Kubernetes manifest
   */
  async remediateManifest(
    manifestYaml: string,
    policyResults: PolicyResult[],
    options?: {
      autoFix?: boolean;
      createPR?: boolean;
      repo?: { owner: string; repo: string; branch: string };
    }
  ): Promise<RemediationResult> {
    try {
      const manifest = yaml.load(manifestYaml) as any;
      const changes: Change[] = [];
      let fixedCount = 0;

      // Get all violations
      const violations = policyResults.flatMap(r => r.violations);

      // Apply fixes for each violation
      for (const result of policyResults) {
        for (const violation of result.violations) {
          const fix = await this.applyFix(manifest, violation, result.policy);
          if (fix) {
            changes.push(fix);
            fixedCount++;
          }
        }
      }

      // Convert back to YAML
      const fixedManifest = yaml.dump(manifest, {
        indent: 2,
        lineWidth: -1,
      });

      // Create PR if requested
      let prUrl: string | undefined;
      if (options?.createPR && options.repo && this.octokit) {
        prUrl = await this.createRemediationPR(
          options.repo,
          manifestYaml,
          fixedManifest,
          changes,
          policyResults
        );
      }

      return {
        success: true,
        fixedViolations: fixedCount,
        fixedManifest,
        changes,
        prUrl,
      };
    } catch (error) {
      logger.error('Failed to remediate manifest', error);
      throw error;
    }
  }

  /**
   * Apply fix for a single violation
   */
  private async applyFix(
    manifest: any,
    violation: Violation,
    policyName: string
  ): Promise<Change | null> {
    try {
      const pathParts = violation.path.split('.');

      // Navigate to the violation location
      let current = manifest;
      let parent = null;
      let lastKey = null;

      for (let i = 0; i < pathParts.length - 1; i++) {
        const part = pathParts[i];
        const match = part.match(/^(\w+)\[(\d+)\]$/);

        if (match) {
          // Array access: containers[0]
          const key = match[1];
          const index = parseInt(match[2]);
          parent = current;
          lastKey = key;
          current = current[key][index];
        } else {
          parent = current;
          lastKey = part;
          current = current[part];
        }
      }

      const finalKey = pathParts[pathParts.length - 1];
      const oldValue = current[finalKey];

      // Apply policy-specific fixes
      switch (policyName) {
        case 'no-privileged-containers':
          current.securityContext = current.securityContext || {};
          current.securityContext.privileged = false;
          break;

        case 'require-read-only-root':
          current.securityContext = current.securityContext || {};
          current.securityContext.readOnlyRootFilesystem = true;
          break;

        case 'drop-capabilities':
          current.securityContext = current.securityContext || {};
          current.securityContext.capabilities = current.securityContext.capabilities || {};
          current.securityContext.capabilities.drop = ['ALL'];
          break;

        case 'require-resource-limits':
          current.resources = current.resources || {};
          current.resources.limits = {
            cpu: '500m',
            memory: '512Mi',
          };
          break;

        case 'require-resource-requests':
          current.resources = current.resources || {};
          current.resources.requests = {
            cpu: '100m',
            memory: '128Mi',
          };
          break;

        case 'disallow-latest-tag': {
          // Extract image name and replace :latest with :v1.0.0
          const image = current.image as string;
          current.image = image.replace(':latest', ':v1.0.0');
          break;
        }

        case 'require-image-tag':
          // Add :v1.0.0 if no tag
          if (!current.image.includes(':')) {
            current.image = `${current.image}:v1.0.0`;
          }
          break;

        case 'pod-security-baseline':
          current.securityContext = current.securityContext || {};
          current.securityContext.runAsNonRoot = true;
          current.securityContext.runAsUser = 1000;
          break;

        default:
          logger.warn(`No auto-fix available for policy: ${policyName}`);
          return null;
      }

      return {
        path: violation.path,
        oldValue,
        newValue: current[finalKey],
        reason: violation.message,
      };
    } catch (error) {
      logger.error(`Failed to apply fix for ${policyName}`, error);
      return null;
    }
  }

  /**
   * Create a Pull Request with remediation changes
   */
  private async createRemediationPR(
    repo: { owner: string; repo: string; branch: string },
    originalManifest: string,
    fixedManifest: string,
    changes: Change[],
    policyResults: PolicyResult[]
  ): Promise<string> {
    if (!this.octokit) {
      throw new Error('GitHub client not initialized');
    }

    try {
      const branchName = `k8s-policy-remediation-${Date.now()}`;

      // Get reference of base branch
      const baseRef = await this.octokit.git.getRef({
        owner: repo.owner,
        repo: repo.repo,
        ref: `heads/${repo.branch}`,
      });

      // Create new branch
      await this.octokit.git.createRef({
        owner: repo.owner,
        repo: repo.repo,
        ref: `refs/heads/${branchName}`,
        sha: baseRef.data.object.sha,
      });

      // Create/update file
      const filePath = 'k8s/manifests/deployment.yaml'; // Configurable
      const content = Buffer.from(fixedManifest).toString('base64');

      await this.octokit.repos.createOrUpdateFileContents({
        owner: repo.owner,
        repo: repo.repo,
        path: filePath,
        message: 'fix: Auto-remediate K8s policy violations',
        content,
        branch: branchName,
      });

      // Create PR
      const prBody = this.generatePRBody(changes, policyResults);
      const pr = await this.octokit.pulls.create({
        owner: repo.owner,
        repo: repo.repo,
        title: '🔧 Auto-Remediation: K8s Policy Violations',
        head: branchName,
        base: repo.branch,
        body: prBody,
      });

      logger.info(`Created remediation PR: ${pr.data.html_url}`);
      return pr.data.html_url;
    } catch (error) {
      logger.error('Failed to create remediation PR', error);
      throw error;
    }
  }

  /**
   * Generate PR body with detailed changes
   */
  private generatePRBody(changes: Change[], policyResults: PolicyResult[]): string {
    const failedPolicies = policyResults.filter(r => !r.passed);

    let body = '# 🔧 Automated Kubernetes Policy Remediation\n\n';
    body += `This PR automatically fixes **${changes.length} policy violations** detected by the K8s Policy Enforcer.\n\n`;

    body += '## 📊 Summary\n\n';
    body += `- **Total Violations**: ${failedPolicies.reduce((sum, r) => sum + r.violations.length, 0)}\n`;
    body += `- **Auto-Fixed**: ${changes.length}\n`;
    body += `- **Policies Violated**: ${failedPolicies.length}\n\n`;

    body += '## 🔍 Changes Made\n\n';
    changes.forEach((change, index) => {
      body += `### ${index + 1}. ${change.path}\n\n`;
      body += `**Reason**: ${change.reason}\n\n`;
      body += '```diff\n';
      body += `- ${JSON.stringify(change.oldValue)}\n`;
      body += `+ ${JSON.stringify(change.newValue)}\n`;
      body += '```\n\n';
    });

    body += '## 🛡️ Policy Violations Fixed\n\n';
    failedPolicies.forEach(result => {
      body += `### ❌ ${result.policy} (${result.severity})\n\n`;
      result.violations.forEach(v => {
        body += `- ${v.message}\n`;
      });
      if (result.remediation) {
        body += `\n**Remediation**: ${result.remediation}\n`;
      }
      body += '\n';
    });

    body += '---\n\n';
    body += '🤖 *This PR was automatically generated by K8s Policy Enforcer*\n';
    body += '✅ Please review the changes and merge if they look correct.\n';

    return body;
  }

  /**
   * Detect configuration drift
   */
  async detectDrift(expectedManifest: string, actualManifest: string): Promise<Change[]> {
    try {
      const expected = yaml.load(expectedManifest) as any;
      const actual = yaml.load(actualManifest) as any;

      const changes: Change[] = [];
      this.compareObjects(expected, actual, '', changes);

      return changes;
    } catch (error) {
      logger.error('Failed to detect drift', error);
      throw error;
    }
  }

  /**
   * Recursively compare objects to find differences
   */
  private compareObjects(expected: any, actual: any, path: string, changes: Change[]): void {
    if (typeof expected !== typeof actual) {
      changes.push({
        path,
        oldValue: actual,
        newValue: expected,
        reason: 'Type mismatch',
      });
      return;
    }

    if (typeof expected === 'object' && expected !== null) {
      for (const key in expected) {
        const newPath = path ? `${path}.${key}` : key;
        if (!(key in actual)) {
          changes.push({
            path: newPath,
            oldValue: undefined,
            newValue: expected[key],
            reason: 'Missing in actual',
          });
        } else {
          this.compareObjects(expected[key], actual[key], newPath, changes);
        }
      }
    } else if (expected !== actual) {
      changes.push({
        path,
        oldValue: actual,
        newValue: expected,
        reason: 'Value mismatch',
      });
    }
  }
}

export default AutoRemediationEngine;
