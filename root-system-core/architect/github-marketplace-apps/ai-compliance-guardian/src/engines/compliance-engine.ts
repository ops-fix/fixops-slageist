/**
 * Compliance Engine
 *
 * Scans repositories for compliance violations across multiple frameworks
 */

import { Octokit } from 'octokit'; // TODO: Check if this import is used
import { logger } from '../utils/logger'; // TODO: Check if this import is used
import { ComplianceFramework, ComplianceViolation, ScanResult } from '../types'; // TODO: Check if this import is used
import { SOC2Rules } from '../rules/soc2'; // TODO: Check if this import is used
import { PCIDSSRules } from '../rules/pci-dss'; // TODO: Check if this import is used
import { HIPAARules } from '../rules/hipaa'; // TODO: Check if this import is used
import { GDPRRules } from '../rules/gdpr'; // TODO: Check if this import is used
import { ISO27001Rules } from '../rules/iso27001';  // TODO: Check if this import is used
// TODO: Check if this import is used
export class ComplianceEngine {
  private scanCount = 0;
  private violationCount = 0;

  private rulesets = {
    soc2: new SOC2Rules(),
    'pci-dss': new PCIDSSRules(),
    hipaa: new HIPAARules(),
    gdpr: new GDPRRules(),
    iso27001: new ISO27001Rules(),
  };

  /**
   * Scan a repository for compliance violations
   */
  async scanRepository(
    octokit: Octokit,
    owner: string,
    repo: string,
    frameworks: ComplianceFramework[] = ['soc2', 'pci-dss', 'hipaa', 'gdpr', 'iso27001']
  ): Promise<ScanResult> {
    logger.info(`Starting compliance scan for ${owner}/${repo}`);
    this.scanCount++;

    const startTime = Date.now();
    const violations: ComplianceViolation[] = [];

    try {
      // Fetch repository metadata
      const { data: repository } = await octokit.rest.repos.get({ owner, repo });

      // Fetch repository contents
      const { data: contents } = await octokit.rest.repos.getContent({
        owner,
        repo,
        path: '',
      });

      // Scan for violations in each framework
      for (const framework of frameworks) {
        const ruleset = this.rulesets[framework];
        if (!ruleset) {
          logger.warn(`Unknown compliance framework: ${framework}`);
          continue;
        }

        logger.debug(`Scanning with ${framework} ruleset`);
        const frameworkViolations = await ruleset.scan(octokit, owner, repo, repository, contents);
        violations.push(...frameworkViolations);
      }

      this.violationCount += violations.length;

      const scanDuration = Date.now() - startTime;

      const result: ScanResult = {
        owner,
        repo,
        frameworks,
        violations,
        summary: {
          total: violations.length,
          critical: violations.filter(v => v.severity === 'critical').length,
          high: violations.filter(v => v.severity === 'high').length,
          medium: violations.filter(v => v.severity === 'medium').length,
          low: violations.filter(v => v.severity === 'low').length,
        },
        scanDuration,
        timestamp: new Date().toISOString(),
      };

      logger.info(
        `Scan completed for ${owner}/${repo}: ${violations.length} violations found in ${scanDuration}ms`
      );

      return result;
    } catch (error) {
      logger.error(`Error scanning repository ${owner}/${repo}:`, error);
      throw error;
    }
  }

  /**
   * Scan a specific file for compliance violations
   */
  async scanFile(
    octokit: Octokit,
    owner: string,
    repo: string,
    path: string,
    frameworks: ComplianceFramework[] = ['soc2', 'pci-dss', 'hipaa', 'gdpr', 'iso27001']
  ): Promise<ComplianceViolation[]> {
    logger.debug(`Scanning file: ${path}`);

    try {
      const { data: file } = await octokit.rest.repos.getContent({
        owner,
        repo,
        path,
      });

      if (Array.isArray(file) || file.type !== 'file') {
        return [];
      }

      const violations: ComplianceViolation[] = [];

      for (const framework of frameworks) {
        const ruleset = this.rulesets[framework];
        if (!ruleset) continue;

        const fileViolations = await ruleset.scanFile(octokit, owner, repo, file);
        violations.push(...fileViolations);
      }

      return violations;
    } catch (error) {
      logger.error(`Error scanning file ${path}:`, error);
      return [];
    }
  }

  /**
   * Scan a pull request for compliance violations
   */
  async scanPullRequest(
    octokit: Octokit,
    owner: string,
    repo: string,
    pullNumber: number,
    frameworks: ComplianceFramework[] = ['soc2', 'pci-dss', 'hipaa', 'gdpr', 'iso27001']
  ): Promise<ScanResult> {
    logger.info(`Scanning pull request #${pullNumber} in ${owner}/${repo}`);
    this.scanCount++;

    const startTime = Date.now();
    const violations: ComplianceViolation[] = [];

    try {
      // Get PR files
      const { data: files } = await octokit.rest.pulls.listFiles({
        owner,
        repo,
        pull_number: pullNumber,
      });

      // Scan each modified file
      for (const file of files) {
        if (file.status === 'removed') continue;

        const fileViolations = await this.scanFile(octokit, owner, repo, file.filename, frameworks);
        violations.push(...fileViolations);
      }

      this.violationCount += violations.length;

      const scanDuration = Date.now() - startTime;

      const result: ScanResult = {
        owner,
        repo,
        pullNumber,
        frameworks,
        violations,
        summary: {
          total: violations.length,
          critical: violations.filter(v => v.severity === 'critical').length,
          high: violations.filter(v => v.severity === 'high').length,
          medium: violations.filter(v => v.severity === 'medium').length,
          low: violations.filter(v => v.severity === 'low').length,
        },
        scanDuration,
        timestamp: new Date().toISOString(),
      };

      logger.info(`PR scan completed: ${violations.length} violations found in ${scanDuration}ms`);

      return result;
    } catch (error) {
      logger.error(`Error scanning pull request #${pullNumber}:`, error);
      throw error;
    }
  }

  /**
   * Get total scans performed
   */
  async getTotalScans(): Promise<number> {
    return this.scanCount;
  }

  /**
   * Get total violations found
   */
  async getTotalViolations(): Promise<number> {
    return this.violationCount;
  }

  /**
   * Get compliance status for a repository
   */
  async getComplianceStatus(
    octokit: Octokit,
    owner: string,
    repo: string,
    framework: ComplianceFramework
  ): Promise<{
    compliant: boolean;
    score: number;
    violations: number;
    passedChecks: number;
    totalChecks: number;
  }> {
    const result = await this.scanRepository(octokit, owner, repo, [framework]);

    const totalChecks = this.rulesets[framework].getTotalRules();
    const violations = result.violations.length;
    const passedChecks = totalChecks - violations;
    const score = (passedChecks / totalChecks) * 100;

    return {
      compliant: violations === 0,
      score: Math.round(score),
      violations,
      passedChecks,
      totalChecks,
    };
  }
}
