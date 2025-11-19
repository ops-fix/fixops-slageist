/**
 * Policy Engine - Validates K8s manifests against security policies
 */

import { logger } from '../utils/logger'; // TODO: Check if this import is used
import * as yaml from 'js-yaml';  // TODO: Check if this import is used
// TODO: Check if this import is used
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
    'run-as-non-root',
    'no-host-path-volumes',
    'require-image-pull-policy',
    'no-host-network',
    'no-default-service-account',
    'require-security-context',
  ];

  async validate(manifestContent: string): Promise<PolicyViolation[]> {
    logger.info('Validating K8s manifest');

    const violations: PolicyViolation[] = [];

    try {
      // Support multiple YAML documents
      const documents = yaml.loadAll(manifestContent);

      for (const manifest of documents) {
        if (!manifest || typeof manifest !== 'object') continue;

        const doc = manifest as any;

        // Validate based on resource kind
        if (
          doc.kind === 'Pod' ||
          doc.kind === 'Deployment' ||
          doc.kind === 'StatefulSet' ||
          doc.kind === 'DaemonSet'
        ) {
          violations.push(...this.validatePodSpec(doc));
        }

        if (doc.kind === 'NetworkPolicy') {
          violations.push(...this.validateNetworkPolicy(doc));
        }
      }

      logger.info(`Validation complete: ${violations.length} violations found`);
      return violations;
    } catch (error) {
      logger.error('Error validating manifest:', error);
      return [];
    }
  }

  /**
   * Validate Pod specifications
   */
  private validatePodSpec(manifest: any): PolicyViolation[] {
    const violations: PolicyViolation[] = [];
    const resourceName = manifest.metadata?.name || 'unknown';

    // Get pod spec (different location for Deployment vs Pod)
    const podSpec = manifest.kind === 'Pod' ? manifest.spec : manifest.spec?.template?.spec;

    if (!podSpec) return violations;

    // Check containers
    if (podSpec.containers) {
      for (const container of podSpec.containers) {
        violations.push(...this.validateContainer(container, resourceName));
      }
    }

    // Check init containers
    if (podSpec.initContainers) {
      for (const container of podSpec.initContainers) {
        violations.push(...this.validateContainer(container, resourceName, true));
      }
    }

    // Check for host network
    if (podSpec.hostNetwork === true) {
      violations.push({
        policy: 'no-host-network',
        severity: 'critical',
        message: 'Host network access is not allowed',
        resource: resourceName,
        fix: 'Remove hostNetwork or set to false',
      });
    }

    // Check for host PID
    if (podSpec.hostPID === true) {
      violations.push({
        policy: 'no-host-pid',
        severity: 'critical',
        message: 'Host PID namespace access is not allowed',
        resource: resourceName,
        fix: 'Remove hostPID or set to false',
      });
    }

    // Check for host IPC
    if (podSpec.hostIPC === true) {
      violations.push({
        policy: 'no-host-ipc',
        severity: 'high',
        message: 'Host IPC namespace access is not allowed',
        resource: resourceName,
        fix: 'Remove hostIPC or set to false',
      });
    }

    // Check for default service account
    if (!podSpec.serviceAccountName || podSpec.serviceAccountName === 'default') {
      violations.push({
        policy: 'no-default-service-account',
        severity: 'medium',
        message: 'Using default service account is not recommended',
        resource: resourceName,
        fix: 'Specify a non-default serviceAccountName',
      });
    }

    // Check for hostPath volumes
    if (podSpec.volumes) {
      for (const volume of podSpec.volumes) {
        if (volume.hostPath) {
          violations.push({
            policy: 'no-host-path-volumes',
            severity: 'critical',
            message: `HostPath volume '${volume.name}' is not allowed`,
            resource: resourceName,
            fix: 'Use persistent volumes or config maps instead of hostPath',
          });
        }
      }
    }

    // Check pod security context
    if (!podSpec.securityContext || !podSpec.securityContext.runAsNonRoot) {
      violations.push({
        policy: 'run-as-non-root',
        severity: 'high',
        message: 'Pod must run as non-root user',
        resource: resourceName,
        fix: 'Set spec.securityContext.runAsNonRoot to true and specify runAsUser',
      });
    }

    return violations;
  }

  /**
   * Validate individual container
   */
  private validateContainer(
    container: any,
    resourceName: string,
    isInitContainer = false
  ): PolicyViolation[] {
    const violations: PolicyViolation[] = [];
    const containerName = container.name || 'unknown';
    const prefix = isInitContainer ? 'Init container' : 'Container';

    // Check for privileged containers
    if (container.securityContext?.privileged === true) {
      violations.push({
        policy: 'no-privileged-containers',
        severity: 'critical',
        message: `${prefix} '${containerName}' cannot run in privileged mode`,
        resource: resourceName,
        fix: 'Remove securityContext.privileged or set to false',
      });
    }

    // Check for resource limits
    if (!container.resources?.limits) {
      violations.push({
        policy: 'require-limits',
        severity: 'high',
        message: `${prefix} '${containerName}' must have resource limits`,
        resource: resourceName,
        fix: 'Add resources.limits.cpu and resources.limits.memory',
      });
    }

    // Check for read-only root filesystem
    if (container.securityContext?.readOnlyRootFilesystem !== true) {
      violations.push({
        policy: 'require-read-only-root',
        severity: 'medium',
        message: `${prefix} '${containerName}' should have read-only root filesystem`,
        resource: resourceName,
        fix: 'Set securityContext.readOnlyRootFilesystem to true',
      });
    }

    // Check for capability dropping
    const capabilities = container.securityContext?.capabilities;
    if (!capabilities?.drop || !capabilities.drop.includes('ALL')) {
      violations.push({
        policy: 'drop-capabilities',
        severity: 'high',
        message: `${prefix} '${containerName}' must drop all capabilities`,
        resource: resourceName,
        fix: 'Set securityContext.capabilities.drop: ["ALL"]',
      });
    }

    // Check for added capabilities
    if (capabilities?.add && capabilities.add.length > 0) {
      const dangerousCapabilities = ['SYS_ADMIN', 'NET_ADMIN', 'SYS_MODULE'];
      const addedDangerous = capabilities.add.filter((cap: string) =>
        dangerousCapabilities.includes(cap)
      );

      if (addedDangerous.length > 0) {
        violations.push({
          policy: 'no-dangerous-capabilities',
          severity: 'critical',
          message: `${prefix} '${containerName}' adds dangerous capabilities: ${addedDangerous.join(', ')}`,
          resource: resourceName,
          fix: 'Remove dangerous capabilities from securityContext.capabilities.add',
        });
      }
    }

    // Check for allowPrivilegeEscalation
    if (container.securityContext?.allowPrivilegeEscalation !== false) {
      violations.push({
        policy: 'no-privilege-escalation',
        severity: 'high',
        message: `${prefix} '${containerName}' must prevent privilege escalation`,
        resource: resourceName,
        fix: 'Set securityContext.allowPrivilegeEscalation to false',
      });
    }

    // Check image pull policy
    if (container.imagePullPolicy !== 'Always' && container.imagePullPolicy !== 'IfNotPresent') {
      violations.push({
        policy: 'require-image-pull-policy',
        severity: 'low',
        message: `${prefix} '${containerName}' should specify imagePullPolicy`,
        resource: resourceName,
        fix: 'Set imagePullPolicy to "Always" or "IfNotPresent"',
      });
    }

    // Check for latest tag
    if (
      container.image &&
      (container.image.endsWith(':latest') || !container.image.includes(':'))
    ) {
      violations.push({
        policy: 'no-latest-tag',
        severity: 'medium',
        message: `${prefix} '${containerName}' uses 'latest' tag or no tag`,
        resource: resourceName,
        fix: 'Use specific version tags instead of latest',
      });
    }

    // Check for security context
    if (!container.securityContext) {
      violations.push({
        policy: 'require-security-context',
        severity: 'high',
        message: `${prefix} '${containerName}' must define security context`,
        resource: resourceName,
        fix: 'Add securityContext with appropriate settings',
      });
    }

    return violations;
  }

  /**
   * Validate NetworkPolicy
   */
  private validateNetworkPolicy(manifest: any): PolicyViolation[] {
    const violations: PolicyViolation[] = [];
    const resourceName = manifest.metadata?.name || 'unknown';

    // Check if ingress/egress are defined
    if (!manifest.spec?.ingress && !manifest.spec?.egress) {
      violations.push({
        policy: 'network-policy-config',
        severity: 'medium',
        message: 'NetworkPolicy should define ingress or egress rules',
        resource: resourceName,
        fix: 'Add ingress and/or egress rules to the NetworkPolicy',
      });
    }

    return violations;
  }

  /**
   * Get list of all policies
   */
  getPolicies(): string[] {
    return this.policies;
  }

  /**
   * Get policy count
   */
  getPolicyCount(): number {
    return this.policies.length;
  }
}
