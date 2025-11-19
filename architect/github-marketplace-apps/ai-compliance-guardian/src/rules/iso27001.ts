/**
 * ISO 27001 Compliance Rules
 */

import { ComplianceViolation } from '../types';

export class ISO27001Rules {
  async scan(octokit: any, owner: string, repo: string, repository: any, contents: any): Promise<ComplianceViolation[]> {
    return [];
  }

  async scanFile(octokit: any, owner: string, repo: string, file: any): Promise<ComplianceViolation[]> {
    return [];
  }

  getTotalRules(): number {
    return 0;
  }
}
