#!/usr/bin/env node

/**
 * Auto-Fix Engine for 01-core
 *
 * This engine automatically detects issues and creates fixes
 * without requiring manual agent intervention, reducing costs.
 */

const fs = require('fs');
const path = require('path');

class AutoFixEngine {
  constructor(config = {}) {
    this.dryRun = config.dryRun !== false;
    // Find repo root by going up from current directory until we find 01-core
    this.repoRoot = config.repoRoot || this.findRepoRoot();
  }

  /**
   * Find repository root by looking for 01-core directory
   */
  findRepoRoot() {
    let currentDir = process.cwd();
    let attempts = 0;
    const maxAttempts = 10;

    while (attempts < maxAttempts) {
      const coreDir = path.join(currentDir, '01-core');
      if (fs.existsSync(coreDir)) {
        return currentDir;
      }

      const parentDir = path.dirname(currentDir);
      if (parentDir === currentDir) {
        // Reached root
        break;
      }

      currentDir = parentDir;
      attempts++;
    }

    // Default to current directory
    return process.cwd();
  }

  /**
   * Scan 01-core modules for issues
   */
  async scanCoreModules() {
    const issues = [];
    const coreDir = path.join(this.repoRoot, '01-core');

    if (!fs.existsSync(coreDir)) {
      console.log('01-core directory not found');
      return issues;
    }

    const modules = fs
      .readdirSync(coreDir, { withFileTypes: true })
      .filter(dirent => {
        // Only include directories that don't end with -L1 to -L5 (these are tiers, not modules)
        return dirent.isDirectory() && !/-L[1-5]$/.test(dirent.name);
      })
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
  async scanModule(moduleName, modulePath) {
    const issues = [];

    // Skip special directories
    if (moduleName === 'scripts') {
      return issues;
    }

    // Skip if not a directory
    if (!fs.statSync(modulePath).isDirectory()) {
      return issues;
    }

    // Check for missing tier structures (L1-L5)
    const expectedTiers = ['L1', 'L2', 'L3', 'L4', 'L5'];
    const existingTiers = [];

    for (const tier of expectedTiers) {
      const tierPath = path.join(modulePath, `${moduleName}-${tier}`);
      if (fs.existsSync(tierPath)) {
        existingTiers.push(tier);
      }
    }

    // Report missing tiers as fixable issues (only if module actually exists and has at least one tier)
    const missingTiers = expectedTiers.filter(t => !existingTiers.includes(t));
    if (missingTiers.length > 0 && missingTiers.length < 5) {
      // Only report if some tiers exist (not a completely new module)
      issues.push({
        id: `${moduleName}-missing-tiers`,
        type: 'missing-tier',
        severity: 'medium',
        module: moduleName,
        description: `Module ${moduleName} is missing tiers: ${missingTiers.join(', ')}`,
        autoFixable: true,
      });
    }

    // Check for missing standard directories in existing tiers
    for (const tier of existingTiers) {
      const tierPath = path.join(modulePath, `${moduleName}-${tier}`);
      const requiredDirs = ['src', 'contracts', 'manifests', 'tests'];
      const missingDirs = [];

      for (const dir of requiredDirs) {
        if (!fs.existsSync(path.join(tierPath, dir))) {
          missingDirs.push(dir);
        }
      }

      if (missingDirs.length > 0) {
        issues.push({
          id: `${moduleName}-${tier}-missing-dirs`,
          type: 'missing-structure',
          severity: 'low',
          module: `${moduleName}/${tier}`,
          description: `Missing directories in ${moduleName}-${tier}: ${missingDirs.join(', ')}`,
          autoFixable: true,
        });
      }
    }

    return issues;
  }

  /**
   * Generate fix strategy for an issue
   */
  generateFixStrategy(issue) {
    if (!issue.autoFixable) {
      return null;
    }

    switch (issue.type) {
      case 'missing-tier':
        return this.generateMissingTierFix(issue);
      case 'missing-structure':
        return this.generateMissingStructureFix(issue);
      default:
        return null;
    }
  }

  /**
   * Generate fix for missing tiers
   */
  generateMissingTierFix(issue) {
    const actions = [];
    const module = issue.module;

    // Parse which tiers are missing
    const match = issue.description.match(/missing tiers: (.+)/);
    if (!match) {
      return { type: 'missing-tier', actions: [] };
    }

    const missingTiers = match[1].split(', ');

    for (const tier of missingTiers) {
      const tierDir = path.join(this.repoRoot, `01-core/${module}/${module}-${tier}`);

      // Create directory structure
      actions.push({
        operation: 'create-directory',
        path: tierDir,
      });

      actions.push({
        operation: 'create-directory',
        path: path.join(tierDir, 'src'),
      });

      actions.push({
        operation: 'create-directory',
        path: path.join(tierDir, 'contracts'),
      });

      actions.push({
        operation: 'create-directory',
        path: path.join(tierDir, 'manifests'),
      });

      actions.push({
        operation: 'create-directory',
        path: path.join(tierDir, 'tests'),
      });

      // Create README
      const readmeContent = this.generateTierReadme(module, tier);
      actions.push({
        operation: 'create-file',
        path: path.join(tierDir, 'README.md'),
        content: readmeContent,
      });
    }

    return { type: 'missing-tier', actions };
  }

  /**
   * Generate fix for missing structure directories
   */
  generateMissingStructureFix(issue) {
    const actions = [];
    const match = issue.description.match(/Missing directories in (.+): (.+)/);
    if (!match) {
      return { type: 'missing-structure', actions: [] };
    }

    const tierName = match[1]; // e.g., "brain-L1"
    const missingDirs = match[2].split(', ');

    // Extract module name and tier from tierName
    const tierMatch = tierName.match(/^(.+)-(L[1-5])$/);
    if (!tierMatch) {
      return { type: 'missing-structure', actions: [] };
    }

    const moduleName = tierMatch[1];
    const tier = tierMatch[2];

    for (const dir of missingDirs) {
      // Correct path: 01-core/{module}/{module}-{tier}/{dir}
      const dirPath = path.join(
        this.repoRoot,
        `01-core/${moduleName}/${moduleName}-${tier}/${dir}`
      );
      actions.push({
        operation: 'create-directory',
        path: dirPath,
      });
    }

    return { type: 'missing-structure', actions };
  }

  /**
   * Generate README content for a tier
   */
  generateTierReadme(module, tier) {
    const tierConfig = {
      L1: { stability: 'stable', risk: 'low', desc: 'Standalone implementation' },
      L2: { stability: 'stable', risk: 'medium', desc: 'Kubernetes-native' },
      L3: { stability: 'beta', risk: 'medium-high', desc: 'Enterprise governance' },
      L4: { stability: 'alpha', risk: 'high', desc: 'Multi-cloud orchestration' },
      L5: { stability: 'alpha', risk: 'very-high', desc: 'Autonomous self-healing' },
    };

    const config = tierConfig[tier];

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
   * Apply fix strategy (local execution)
   */
  async applyFix(issue, strategy) {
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
  async executeAction(action) {
    switch (action.operation) {
      case 'create-directory':
        if (action.path && !fs.existsSync(action.path)) {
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
        console.log(`  Edit file: ${action.path}`);
        break;

      case 'run-command':
        console.log(`  Run command: ${action.command}`);
        break;
    }
  }

  /**
   * Main execution flow
   */
  async run() {
    console.log('🔍 Scanning 01-core modules...\n');

    const issues = await this.scanCoreModules();

    if (issues.length === 0) {
      console.log('✅ No issues found!\n');
      return { issues: [], fixes: [] };
    }

    console.log(`Found ${issues.length} issue(s):\n`);
    issues.forEach((issue, idx) => {
      console.log(
        `${idx + 1}. [${issue.severity}] ${issue.description} (auto-fixable: ${issue.autoFixable})`
      );
    });

    console.log('\n🔧 Generating fix strategies...\n');

    const fixes = [];

    for (const issue of issues) {
      const strategy = this.generateFixStrategy(issue);
      if (strategy) {
        fixes.push({ issue, strategy });
        await this.applyFix(issue, strategy);
      }
    }

    console.log(`\n✅ Applied ${fixes.length} fix(es)\n`);

    return { issues, fixes };
  }
}

// CLI execution
if (require.main === module) {
  const dryRun = process.env.DRY_RUN !== 'false';

  console.log('='.repeat(60));
  console.log('01-core Auto-Remediation Engine');
  console.log('='.repeat(60));
  console.log(`Mode: ${dryRun ? 'DRY RUN' : 'LIVE'}`);
  console.log('='.repeat(60));
  console.log('');

  const engine = new AutoFixEngine({ dryRun });

  engine
    .run()
    .then(result => {
      console.log('\n' + '='.repeat(60));
      console.log('Summary:');
      console.log(`  Issues detected: ${result.issues.length}`);
      console.log(`  Fixes applied: ${result.fixes.length}`);
      console.log('='.repeat(60));
      process.exit(0);
    })
    .catch(err => {
      console.error('Error running auto-fix engine:', err);
      process.exit(1);
    });
}

module.exports = { AutoFixEngine };
