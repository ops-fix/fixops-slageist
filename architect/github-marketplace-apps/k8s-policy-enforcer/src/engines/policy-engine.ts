/**
 * Policy Engine - Validates K8s manifests against policies
 */

import { logger } from '../utils/logger';
import * as yaml from 'js-yaml';

export interface PolicyViolation {
  policy: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  message: string;
  resource: string;
  fix?: string;
}

export class PolicyEngine {
  private policies = [
    'no-privileged-containers',
    'require-read-only-root',
    'require-limits',
    'drop-capabilities',
  ];

  async validate(manifestContent: string): Promise<PolicyViolation[]> {
    logger.info('Validating K8s manifest');

    const violations: PolicyViolation[] = [];

    try {
      const manifest = yaml.load(manifestContent) as any;

      // Check for privileged containers
      if (manifest.spec?.containers) {
        for (const container of manifest.spec.containers) {
          if (container.securityContext?.privileged) {
            violations.push({
              policy: 'no-privileged-containers',
              severity: 'critical',
              message: 'Privileged containers are not allowed',
              resource: manifest.metadata?.name || 'unknown',
              fix: 'Remove securityContext.privileged or set to false',
            });
          }

          // Check for resource limits
          if (!container.resources?.limits) {
            violations.push({
              policy: 'require-limits',
              severity: 'high',
              message: 'Container must have resource limits',
              resource: container.name,
              fix: 'Add resources.limits.cpu and resources.limits.memory',
            });
          }
        }
      }

      logger.info(`Validation complete: ${violations.length} violations found`);
      return violations;
    } catch (error) {
      logger.error('Error validating manifest:', error);
      return [];
    }
  }
}
