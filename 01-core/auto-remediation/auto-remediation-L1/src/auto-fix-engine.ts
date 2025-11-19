/**
 * Auto-Fix Engine for 01-core
 * 
 * This engine automatically detects issues and creates PRs to fix them
 * without requiring manual agent intervention, reducing costs.
 */

import { Octokit } from '@octokit/rest';
import * as fs from 'fs';
import * as path from 'path';

export interface IssueDetection {
  id: string;
  type: 'missing-tier' | 'naming-violation' | 'contract-error' | 'test-failure';
  severity: 'low' | 'medium' | 'high';
  module: string;
  description: string;
  autoFixable: boolean;
}

export interface FixStrategy {
  type: string;
  actions: FixAction[];
}

export interface FixAction {
  operation: 'create-file' | 'edit-file' | 'create-directory' | 'run-command';
  path?: string;
  content?: string;
  command?: string;
}

export class AutoFixEngine {
  private octokit: Octokit | null = null;
  private dryRun: boolean;
  private repoOwner: string;
  private repoName: string;

  constructor(config: {
    githubToken?: string;
    dryRun?: boolean;
    repoOwner?: string;
    repoName?: string;
  }) {
    this.dryRun = config.dryRun ?? true;
    this.repoOwner = config.repoOwner ?? 'root-gov-dev';
    this.repoName = config.repoName ?? 'ops-core-root-system';

    if (config.githubToken && !this.dryRun) {
      this.octokit = new Octokit({ auth: config.githubToken });
    }
  }

  /**
   * Scan 01-core modules for issues
   */
  async scanCoreModules(): Promise<IssueDetection[]> {
    const issues: IssueDetection[] = [];
    const coreDir = path.join(process.cwd(), '01-core');

    if (!fs.existsSync(coreDir)) {
      console.log('01-core directory not found');
      return issues;
    }

    const modules = fs
      .readdirSync(coreDir, { withFileTypes: true })
      .filter(dirent => dirent.isDirectory())
      .map(dirent => dirent.name);

    for (const module of modules) {
      const modulePath = path.join(coreDir, module);
      const moduleIssues = await this.scanModule(module, modulePath);
      issues.push(...moduleIssues);
    }

    return issues;
  }

  /**
   * Scan a specific module for issues
   */
  private async scanModule(
    moduleName: string,
    modulePath: string
  ): Promise<IssueDetection[]> {
    const issues: IssueDetection[] = [];

    // Check for missing tier structures (L1-L5)
    const expectedTiers = ['L1', 'L2', 'L3', 'L4', 'L5'];
    const existingTiers: string[] = [];

    for (const tier of expectedTiers) {
      const tierPath = path.join(modulePath, `${moduleName}-${tier}`);
      if (fs.existsSync(tierPath)) {
        existingTiers.push(tier);
      }
    }

    // Report missing tiers as fixable issues
    const missingTiers = expectedTiers.filter(t => !existingTiers.includes(t));
    if (missingTiers.length > 0 && moduleName !== 'scripts') {
      issues.push({
        id: `${moduleName}-missing-tiers`,
        type: 'missing-tier',
        severity: 'medium',
        module: moduleName,
        description: `Module ${moduleName} is missing tiers: ${missingTiers.join(', ')}`,
        autoFixable: true,
      });
    }

    return issues;
  }

  /**
   * Generate fix strategy for an issue
   */
  generateFixStrategy(issue: IssueDetection): FixStrategy | null {
    if (!issue.autoFixable) {
      return null;
    }

    switch (issue.type) {
      case 'missing-tier':
        return this.generateMissingTierFix(issue);
      default:
        return null;
    }
  }

  /**
   * Generate fix for missing tiers
   */
  private generateMissingTierFix(issue: IssueDetection): FixStrategy {
    const actions: FixAction[] = [];
    const module = issue.module;
    
    // Parse which tiers are missing
    const match = issue.description.match(/missing tiers: (.+)/);
    if (!match) {
      return { type: 'missing-tier', actions: [] };
    }

    const missingTiers = match[1].split(', ');

    for (const tier of missingTiers) {
      const tierDir = `01-core/${module}/${module}-${tier}`;
      
      // Create directory structure
      actions.push({
        operation: 'create-directory',
        path: tierDir,
      });

      actions.push({
        operation: 'create-directory',
        path: `${tierDir}/src`,
      });

      actions.push({
        operation: 'create-directory',
        path: `${tierDir}/contracts`,
      });

      actions.push({
        operation: 'create-directory',
        path: `${tierDir}/manifests`,
      });

      actions.push({
        operation: 'create-directory',
        path: `${tierDir}/tests`,
      });

      // Create README
      const readmeContent = this.generateTierReadme(module, tier);
      actions.push({
        operation: 'create-file',
        path: `${tierDir}/README.md`,
        content: readmeContent,
      });
    }

    return { type: 'missing-tier', actions };
  }

  /**
   * Generate README content for a tier
   */
  private generateTierReadme(module: string, tier: string): string {
    const tierConfig = {
      L1: { stability: 'stable', risk: 'low', desc: 'Standalone implementation' },
      L2: { stability: 'stable', risk: 'medium', desc: 'Kubernetes-native' },
      L3: { stability: 'beta', risk: 'medium-high', desc: 'Enterprise governance' },
      L4: { stability: 'alpha', risk: 'high', desc: 'Multi-cloud orchestration' },
      L5: { stability: 'alpha', risk: 'very-high', desc: 'Autonomous self-healing' },
    };

    const config = tierConfig[tier as keyof typeof tierConfig];

    return `# core.${module}@${tier}

## Overview

**Domain**: 01-core  
**Module**: ${module}  
**Layer**: ${tier}  
**Stability**: ${config.stability}  
**Risk Level**: ${config.risk}

${config.desc}

## Directory Structure

\`\`\`
${module}-${tier}/
├── src/              # Source code
├── contracts/        # API contracts
├── manifests/        # Kubernetes manifests
└── tests/            # Test suites
\`\`\`

## Status

🚧 Auto-generated structure - Implementation pending

## Getting Started

Implement module functionality according to the tier requirements.

## Required Checks

See [module.yaml](../module.yaml) for tier-specific validation requirements.
`;
  }

  /**
   * Apply fix strategy (local execution or PR creation)
   */
  async applyFix(issue: IssueDetection, strategy: FixStrategy): Promise<void> {
    if (this.dryRun) {
      console.log(`[DRY RUN] Would apply fix for: ${issue.description}`);
      console.log(`Strategy:`, JSON.stringify(strategy, null, 2));
      return;
    }

    // Execute fix actions locally
    for (const action of strategy.actions) {
      await this.executeAction(action);
    }

    console.log(`✅ Applied fix for: ${issue.description}`);
  }

  /**
   * Execute a single fix action
   */
  private async executeAction(action: FixAction): Promise<void> {
    switch (action.operation) {
      case 'create-directory':
        if (action.path) {
          fs.mkdirSync(action.path, { recursive: true });
          console.log(`  Created directory: ${action.path}`);
        }
        break;

      case 'create-file':
        if (action.path && action.content) {
          fs.mkdirSync(path.dirname(action.path), { recursive: true });
          fs.writeFileSync(action.path, action.content, 'utf-8');
          console.log(`  Created file: ${action.path}`);
        }
        break;

      case 'edit-file':
        // TODO: Implement file editing logic
        console.log(`  Edit file: ${action.path}`);
        break;

      case 'run-command':
        // TODO: Implement command execution
        console.log(`  Run command: ${action.command}`);
        break;
    }
  }

  /**
   * Create a PR with fixes (requires GitHub token)
   */
  async createFixPR(
    issues: IssueDetection[],
    fixes: Array<{ issue: IssueDetection; strategy: FixStrategy }>
  ): Promise<void> {
    if (!this.octokit) {
      console.log(
        'GitHub token not provided. Cannot create PR. Use DRY_RUN=true for local testing.'
      );
      return;
    }

    // TODO: Implement PR creation logic
    // This would:
    // 1. Create a new branch
    // 2. Apply all fixes
    // 3. Commit changes
    // 4. Create PR
    console.log(`Would create PR for ${fixes.length} fixes`);
  }

  /**
   * Main execution flow
   */
  async run(): Promise<void> {
    console.log('🔍 Scanning 01-core modules...\n');

    const issues = await this.scanCoreModules();

    if (issues.length === 0) {
      console.log('✅ No issues found!\n');
      return;
    }

    console.log(`Found ${issues.length} issue(s):\n`);
    issues.forEach((issue, idx) => {
      console.log(
        `${idx + 1}. [${issue.severity}] ${issue.description} (auto-fixable: ${issue.autoFixable})`
      );
    });

    console.log('\n🔧 Generating fix strategies...\n');

    const fixes: Array<{ issue: IssueDetection; strategy: FixStrategy }> = [];

    for (const issue of issues) {
      const strategy = this.generateFixStrategy(issue);
      if (strategy) {
        fixes.push({ issue, strategy });
        await this.applyFix(issue, strategy);
      }
    }

    console.log(`\n✅ Applied ${fixes.length} fix(es)\n`);

    if (!this.dryRun && this.octokit) {
      console.log('Creating PR with fixes...');
      await this.createFixPR(issues, fixes);
    }
  }
}

// CLI execution
if (require.main === module) {
  const dryRun = process.env.DRY_RUN !== 'false';
  const githubToken = process.env.GITHUB_TOKEN;

  const engine = new AutoFixEngine({
    githubToken,
    dryRun,
  });

  engine.run().catch(err => {
    console.error('Error running auto-fix engine:', err);
    process.exit(1);
  });
}
