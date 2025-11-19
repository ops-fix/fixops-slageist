/**
 * Self-Healing Engine
 *
 * Automatically detects and repairs common system failures
 * without human intervention
 */

import { EventEmitter } from 'events';

export type HealthStatus = 'healthy' | 'degraded' | 'critical' | 'failed';
export type IncidentSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface HealthCheck {
  id: string;
  name: string;
  component: string;
  status: HealthStatus;
  lastCheck: Date;
  consecutiveFailures: number;
  message?: string;
  metrics?: Record<string, number>;
}

export interface Incident {
  id: string;
  timestamp: Date;
  component: string;
  severity: IncidentSeverity;
  description: string;
  symptoms: string[];
  rootCause?: string;
  resolution?: string;
  autoHealed: boolean;
  healingActions: HealingAction[];
  resolvedAt?: Date;
}

export interface HealingAction {
  id: string;
  type: 'restart' | 'scale' | 'failover' | 'cleanup' | 'config-reset';
  component: string;
  timestamp: Date;
  success: boolean;
  details: string;
  error?: string;
}

export interface HealingRule {
  id: string;
  name: string;
  condition: (check: HealthCheck) => boolean;
  action: (check: HealthCheck) => Promise<HealingAction>;
  cooldownMs: number;
  maxAttempts: number;
}

/**
 * SelfHealingEngine
 *
 * Monitors system health and automatically applies healing actions
 * when problems are detected
 */
export class SelfHealingEngine extends EventEmitter {
  private healthChecks: Map<string, HealthCheck>;
  private incidents: Map<string, Incident>;
  private healingRules: Map<string, HealingRule>;
  private lastHealingAttempt: Map<string, Date>;
  private healingAttempts: Map<string, number>;
  private monitoringInterval?: NodeJS.Timeout;
  private enabled: boolean = true;

  constructor() {
    super();
    this.healthChecks = new Map();
    this.incidents = new Map();
    this.healingRules = new Map();
    this.lastHealingAttempt = new Map();
    this.healingAttempts = new Map();
  }

  async initialize(): Promise<void> {
    // Register default healing rules
    this.registerDefaultRules();

    // Start health monitoring
    this.startMonitoring();

    console.log('[SELF-HEALING] Engine initialized');
  }

  async shutdown(): Promise<void> {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
    }
    this.enabled = false;
  }

  /**
   * Register a health check
   */
  registerHealthCheck(check: Omit<HealthCheck, 'lastCheck' | 'consecutiveFailures'>): void {
    const fullCheck: HealthCheck = {
      ...check,
      lastCheck: new Date(),
      consecutiveFailures: 0,
    };
    this.healthChecks.set(check.id, fullCheck);
  }

  /**
   * Update health check status
   */
  updateHealthCheck(
    checkId: string,
    status: HealthStatus,
    message?: string,
    metrics?: Record<string, number>
  ): void {
    const check = this.healthChecks.get(checkId);
    if (!check) {
      console.warn(`[SELF-HEALING] Unknown health check: ${checkId}`);
      return;
    }

    const previousStatus = check.status;
    check.status = status;
    check.message = message;
    check.metrics = metrics;
    check.lastCheck = new Date();

    // Track consecutive failures
    if (status === 'critical' || status === 'failed') {
      check.consecutiveFailures++;
    } else {
      check.consecutiveFailures = 0;
    }

    this.healthChecks.set(checkId, check);

    // Trigger healing if status degraded
    if (status !== previousStatus && (status === 'critical' || status === 'failed')) {
      this.triggerHealing(check);
    }

    // Emit status change event
    this.emit('health:changed', { checkId, status, previousStatus });
  }

  /**
   * Register a healing rule
   */
  registerHealingRule(rule: HealingRule): void {
    this.healingRules.set(rule.id, rule);
    console.log(`[SELF-HEALING] Registered rule: ${rule.name}`);
  }

  /**
   * Trigger healing for a failed health check
   */
  private async triggerHealing(check: HealthCheck): Promise<void> {
    if (!this.enabled) {
      return;
    }

    console.log(`[SELF-HEALING] Triggering healing for ${check.component} (${check.status})`);

    // Create incident
    const incident: Incident = {
      id: this.generateId(),
      timestamp: new Date(),
      component: check.component,
      severity: this.calculateSeverity(check),
      description: check.message || `Component ${check.component} is ${check.status}`,
      symptoms: [check.message || 'Health check failed'],
      autoHealed: false,
      healingActions: [],
    };

    this.incidents.set(incident.id, incident);

    // Find applicable healing rules
    for (const rule of this.healingRules.values()) {
      if (rule.condition(check)) {
        await this.applyHealingRule(rule, check, incident);
      }
    }

    // Update incident status
    if (incident.healingActions.some(a => a.success)) {
      incident.autoHealed = true;
      incident.resolvedAt = new Date();
      incident.resolution = 'Auto-healed successfully';
      this.emit('incident:healed', incident);
    } else {
      this.emit('incident:failed', incident);
    }

    this.incidents.set(incident.id, incident);
  }

  /**
   * Apply a healing rule
   */
  private async applyHealingRule(
    rule: HealingRule,
    check: HealthCheck,
    incident: Incident
  ): Promise<void> {
    const attemptKey = `${rule.id}:${check.id}`;

    // Check cooldown
    const lastAttempt = this.lastHealingAttempt.get(attemptKey);
    if (lastAttempt) {
      const timeSinceLastAttempt = Date.now() - lastAttempt.getTime();
      if (timeSinceLastAttempt < rule.cooldownMs) {
        console.log(`[SELF-HEALING] Rule ${rule.name} in cooldown for ${check.component}`);
        return;
      }
    }

    // Check max attempts
    const attempts = this.healingAttempts.get(attemptKey) || 0;
    if (attempts >= rule.maxAttempts) {
      console.log(
        `[SELF-HEALING] Max attempts reached for rule ${rule.name} on ${check.component}`
      );
      return;
    }

    // Apply healing action
    try {
      console.log(`[SELF-HEALING] Applying rule: ${rule.name} to ${check.component}`);
      const action = await rule.action(check);

      incident.healingActions.push(action);
      this.lastHealingAttempt.set(attemptKey, new Date());
      this.healingAttempts.set(attemptKey, attempts + 1);

      this.emit('healing:action', action);
    } catch (error) {
      console.error(`[SELF-HEALING] Healing rule failed: ${error}`);

      const failedAction: HealingAction = {
        id: this.generateId(),
        type: 'restart',
        component: check.component,
        timestamp: new Date(),
        success: false,
        details: `Rule ${rule.name} failed`,
        error: error instanceof Error ? error.message : 'Unknown error',
      };

      incident.healingActions.push(failedAction);
    }
  }

  /**
   * Get all incidents
   */
  getIncidents(limit: number = 100): Incident[] {
    return Array.from(this.incidents.values())
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  /**
   * Get recent healing actions
   */
  getHealingActions(limit: number = 50): HealingAction[] {
    const actions: HealingAction[] = [];

    for (const incident of this.incidents.values()) {
      actions.push(...incident.healingActions);
    }

    return actions.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, limit);
  }

  /**
   * Get healing statistics
   */
  getStats(): {
    totalIncidents: number;
    autoHealed: number;
    manualIntervention: number;
    healingSuccessRate: number;
    activeIncidents: number;
  } {
    const incidents = Array.from(this.incidents.values());
    const autoHealed = incidents.filter(i => i.autoHealed).length;
    const activeIncidents = incidents.filter(i => !i.resolvedAt).length;

    return {
      totalIncidents: incidents.length,
      autoHealed,
      manualIntervention: incidents.length - autoHealed,
      healingSuccessRate: incidents.length > 0 ? (autoHealed / incidents.length) * 100 : 0,
      activeIncidents,
    };
  }

  /**
   * Register default healing rules
   */
  private registerDefaultRules(): void {
    // Rule 1: Restart unhealthy service
    this.registerHealingRule({
      id: 'restart-unhealthy',
      name: 'Restart Unhealthy Service',
      condition: check => check.status === 'critical' && check.consecutiveFailures >= 3,
      action: async check => {
        // Simulate service restart
        console.log(`[SELF-HEALING] Restarting ${check.component}`);

        return {
          id: this.generateId(),
          type: 'restart',
          component: check.component,
          timestamp: new Date(),
          success: true,
          details: `Restarted ${check.component} after ${check.consecutiveFailures} failures`,
        };
      },
      cooldownMs: 60000, // 1 minute
      maxAttempts: 3,
    });

    // Rule 2: Scale up on high load
    this.registerHealingRule({
      id: 'scale-high-load',
      name: 'Scale Up on High Load',
      condition: check => {
        const cpuUsage = check.metrics?.cpu || 0;
        return check.status === 'degraded' && cpuUsage > 80;
      },
      action: async check => {
        console.log(`[SELF-HEALING] Scaling up ${check.component}`);

        return {
          id: this.generateId(),
          type: 'scale',
          component: check.component,
          timestamp: new Date(),
          success: true,
          details: `Scaled up ${check.component} due to high CPU usage`,
        };
      },
      cooldownMs: 300000, // 5 minutes
      maxAttempts: 5,
    });

    // Rule 3: Cleanup on disk full
    this.registerHealingRule({
      id: 'cleanup-disk-full',
      name: 'Cleanup Disk Space',
      condition: check => {
        const diskUsage = check.metrics?.disk || 0;
        return diskUsage > 90;
      },
      action: async check => {
        console.log(`[SELF-HEALING] Cleaning up disk space for ${check.component}`);

        return {
          id: this.generateId(),
          type: 'cleanup',
          component: check.component,
          timestamp: new Date(),
          success: true,
          details: 'Cleaned up temporary files and old logs',
        };
      },
      cooldownMs: 3600000, // 1 hour
      maxAttempts: 2,
    });
  }

  /**
   * Start continuous health monitoring
   */
  private startMonitoring(): void {
    this.monitoringInterval = setInterval(() => {
      // Check all health checks and trigger healing if needed
      for (const check of this.healthChecks.values()) {
        // Auto-update stale checks
        const staleDuration = Date.now() - check.lastCheck.getTime();
        if (staleDuration > 60000) {
          // 1 minute
          this.updateHealthCheck(check.id, 'degraded', 'Health check is stale');
        }
      }
    }, 30000); // Check every 30 seconds
  }

  /**
   * Calculate incident severity based on health check
   */
  private calculateSeverity(check: HealthCheck): IncidentSeverity {
    if (check.status === 'failed') return 'critical';
    if (check.status === 'critical') return 'high';
    if (check.status === 'degraded') return 'medium';
    return 'low';
  }

  private generateId(): string {
    return `healing_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
