/**
 * Fix Strategy Engine - Intelligent fix generation for different issue types
 * Supports A/B/C automation levels
 */

import { DetectedIssue, FixAction, RemediationConfig } from '../types';
import { logger } from '../logger';

export interface StrategyConfig {
  automationLevel: 'A' | 'B' | 'C';
  confidenceThreshold: number;
}

export abstract class BaseFixStrategy {
  protected config: StrategyConfig;

  constructor(config: StrategyConfig) {
    this.config = config;
  }

  abstract canHandle(issue: DetectedIssue): boolean;
  abstract generateFix(issue: DetectedIssue): FixAction | null;
  abstract get name(): string;
  abstract get priority(): number; // Higher priority strategies run first
}

/**
 * Strategy for fixing lint/code style issues
 */
export class LintFixStrategy extends BaseFixStrategy {
  get name(): string {
    return 'LintFixStrategy';
  }

  get priority(): number {
    return 10; // High priority, safe to auto-fix
  }

  canHandle(issue: DetectedIssue): boolean {
    return issue.type === 'lint';
  }

  generateFix(issue: DetectedIssue): FixAction | null {
    logger.debug(`[${this.name}] Generating fix for lint issue`);

    const commands: string[] = [];

    // Try to install dependencies first
    commands.push('npm ci --prefer-offline --no-audit || npm install --prefer-offline --no-audit');

    // Run lint with auto-fix
    commands.push('npm run lint -- --fix || npx eslint . --fix --ext .ts,.tsx,.js,.jsx || true');

    // Run prettier
    commands.push('npx prettier --write . || true');

    // Stage changes
    commands.push('git add .');

    return {
      type: 'lint-fix',
      description: 'Auto-fix linting and formatting issues',
      commands,
      confidence: 0.95,
      requiresReview: this.config.automationLevel === 'A', // Level A requires review
    };
  }
}

/**
 * Strategy for fixing security vulnerabilities
 */
export class SecurityFixStrategy extends BaseFixStrategy {
  get name(): string {
    return 'SecurityFixStrategy';
  }

  get priority(): number {
    return 20; // Very high priority
  }

  canHandle(issue: DetectedIssue): boolean {
    return issue.type === 'security';
  }

  generateFix(issue: DetectedIssue): FixAction | null {
    logger.debug(`[${this.name}] Generating fix for security issue`);

    const commands: string[] = [];

    // Determine fix aggressiveness based on automation level
    if (this.config.automationLevel === 'C') {
      // Aggressive: auto-fix all vulnerabilities
      commands.push('npm audit fix --force || true');
    } else {
      // Conservative/Balanced: only fix non-breaking changes
      commands.push('npm audit fix || true');
    }

    // Install updated dependencies
    commands.push('npm install || true');

    // Stage changes
    commands.push('git add package*.json || git add package.json yarn.lock || true');

    return {
      type: 'security-fix',
      description: 'Update vulnerable dependencies',
      commands,
      confidence: this.config.automationLevel === 'C' ? 0.85 : 0.9,
      requiresReview: this.config.automationLevel !== 'C', // Level C auto-merges
    };
  }
}

/**
 * Strategy for updating outdated dependencies
 */
export class DependencyUpdateStrategy extends BaseFixStrategy {
  get name(): string {
    return 'DependencyUpdateStrategy';
  }

  get priority(): number {
    return 5; // Lower priority
  }

  canHandle(issue: DetectedIssue): boolean {
    return issue.type === 'dependency';
  }

  generateFix(issue: DetectedIssue): FixAction | null {
    logger.debug(`[${this.name}] Generating fix for dependency issue`);

    const commands: string[] = [];

    if (this.config.automationLevel === 'C') {
      // Aggressive: update all dependencies
      commands.push('npm update || true');
      commands.push('npm install || true');
    } else {
      // Conservative: only install existing versions
      commands.push('npm ci || npm install || true');
    }

    commands.push('git add package*.json || true');

    return {
      type: 'dependency-update',
      description: 'Update and fix dependencies',
      commands,
      confidence: 0.85,
      requiresReview: this.config.automationLevel === 'A',
    };
  }
}

/**
 * Strategy for fixing build failures
 */
export class BuildFixStrategy extends BaseFixStrategy {
  get name(): string {
    return 'BuildFixStrategy';
  }

  get priority(): number {
    return 15;
  }

  canHandle(issue: DetectedIssue): boolean {
    return issue.type === 'build';
  }

  generateFix(issue: DetectedIssue): FixAction | null {
    logger.debug(`[${this.name}] Generating fix for build issue`);

    const commands: string[] = [];

    // Clean and reinstall dependencies
    commands.push('rm -rf node_modules || true');
    commands.push('npm cache clean --force || true');
    commands.push('npm ci --prefer-offline || npm install --prefer-offline || true');

    // Try to fix lock files
    commands.push('npm install --package-lock-only || true');

    commands.push('git add package*.json || true');

    return {
      type: 'build-fix',
      description: 'Fix build issues by reinstalling dependencies',
      commands,
      confidence: 0.7,
      requiresReview: true, // Always require review for build fixes
    };
  }
}

/**
 * Strategy for fixing test failures
 */
export class TestFixStrategy extends BaseFixStrategy {
  get name(): string {
    return 'TestFixStrategy';
  }

  get priority(): number {
    return 1; // Lowest priority, hardest to auto-fix
  }

  canHandle(issue: DetectedIssue): boolean {
    return issue.type === 'test';
  }

  generateFix(issue: DetectedIssue): FixAction | null {
    // Test failures are generally not auto-fixable
    // We can only try to update snapshots in level C
    if (this.config.automationLevel !== 'C') {
      logger.debug(
        `[${this.name}] Skipping test fix (automation level ${this.config.automationLevel})`
      );
      return null;
    }

    logger.debug(`[${this.name}] Generating fix for test issue (snapshot update)`);

    const commands: string[] = [];

    // Try to update snapshots
    commands.push('npm test -- -u || npx jest -u || true');
    commands.push('git add . || true');

    return {
      type: 'test-fix',
      description: 'Update test snapshots',
      commands,
      confidence: 0.6,
      requiresReview: true, // Always require review for test changes
    };
  }
}

/**
 * Orchestrates all fix strategies
 */
export class FixStrategyOrchestrator {
  private strategies: BaseFixStrategy[] = [];
  private config: StrategyConfig;

  constructor(config: StrategyConfig) {
    this.config = config;

    // Register all strategies (in priority order)
    this.registerStrategy(new SecurityFixStrategy(config));
    this.registerStrategy(new BuildFixStrategy(config));
    this.registerStrategy(new LintFixStrategy(config));
    this.registerStrategy(new DependencyUpdateStrategy(config));
    this.registerStrategy(new TestFixStrategy(config));

    // Sort by priority
    this.strategies.sort((a, b) => b.priority - a.priority);
  }

  registerStrategy(strategy: BaseFixStrategy): void {
    this.strategies.push(strategy);
    logger.debug(`Registered strategy: ${strategy.name} (priority: ${strategy.priority})`);
  }

  generateFixes(issues: DetectedIssue[]): FixAction[] {
    logger.info(`Generating fixes for ${issues.length} issues`, {
      automationLevel: this.config.automationLevel,
      confidenceThreshold: this.config.confidenceThreshold,
    });

    const fixes: FixAction[] = [];

    for (const issue of issues) {
      // Check confidence threshold
      if (issue.confidence < this.config.confidenceThreshold) {
        logger.info(`Skipping low confidence issue: ${issue.message}`, {
          confidence: issue.confidence,
          threshold: this.config.confidenceThreshold,
        });
        continue;
      }

      // Find matching strategy
      const strategy = this.strategies.find(s => s.canHandle(issue));

      if (!strategy) {
        logger.warn(`No strategy found for issue type: ${issue.type}`);
        continue;
      }

      logger.debug(`Using strategy ${strategy.name} for ${issue.type}`);

      const fix = strategy.generateFix(issue);

      if (fix) {
        // Apply automation level overrides
        fix.requiresReview = this.applyAutomationLevelOverride(fix);
        fixes.push(fix);

        logger.info(`Generated fix: ${fix.description}`, {
          type: fix.type,
          confidence: fix.confidence,
          requiresReview: fix.requiresReview,
        });
      }
    }

    logger.info(`Generated ${fixes.length} fixes from ${issues.length} issues`);

    return fixes;
  }

  private applyAutomationLevelOverride(fix: FixAction): boolean {
    switch (this.config.automationLevel) {
      case 'A':
        // Conservative: Always require review
        return true;

      case 'B':
        // Balanced: Use strategy's recommendation
        return fix.requiresReview;

      case 'C':
        // Aggressive: Never require review for high confidence fixes
        return fix.confidence < 0.8;

      default:
        return fix.requiresReview;
    }
  }

  getStrategies(): BaseFixStrategy[] {
    return [...this.strategies];
  }

  getStrategyByName(name: string): BaseFixStrategy | undefined {
    return this.strategies.find(s => s.name === name);
  }
}
