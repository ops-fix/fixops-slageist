/**
 * Chaos Engineering Controller
 *
 * Systematically injects failures to test system resilience
 * and validate self-healing capabilities
 */

import { EventEmitter } from 'events';

export type ChaosType = 'latency' | 'error' | 'resource' | 'network' | 'dependency';
export type ChaosStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface ChaosExperiment {
  id: string;
  name: string;
  type: ChaosType;
  target: string;
  parameters: Record<string, any>;
  duration: number; // milliseconds
  status: ChaosStatus;
  startTime?: Date;
  endTime?: Date;
  results?: ChaosResults;
}

export interface ChaosResults {
  success: boolean;
  systemRecovered: boolean;
  recoveryTime?: number; // milliseconds
  impactMetrics: {
    errorRate: number;
    latency: number;
    availability: number;
  };
  observations: string[];
}

export interface ChaosInjection {
  experimentId: string;
  type: ChaosType;
  active: boolean;
  startedAt: Date;
  parameters: Record<string, any>;
}

/**
 * ChaosController
 *
 * Manages chaos engineering experiments to validate system resilience
 */
export class ChaosController extends EventEmitter {
  private experiments: Map<string, ChaosExperiment>;
  private activeInjections: Map<string, ChaosInjection>;
  private safetyMode: boolean = true;

  constructor() {
    super();
    this.experiments = new Map();
    this.activeInjections = new Map();
  }

  async initialize(): Promise<void> {
    console.log('[CHAOS] Controller initialized (Safety mode: ON)');
  }

  /**
   * Create a chaos experiment
   */
  createExperiment(experiment: Omit<ChaosExperiment, 'id' | 'status'>): string {
    const id = this.generateId();

    const fullExperiment: ChaosExperiment = {
      ...experiment,
      id,
      status: 'pending',
    };

    this.experiments.set(id, fullExperiment);
    console.log(`[CHAOS] Created experiment: ${experiment.name} (${id})`);

    return id;
  }

  /**
   * Run a chaos experiment
   */
  async runExperiment(experimentId: string): Promise<ChaosResults> {
    const experiment = this.experiments.get(experimentId);
    if (!experiment) {
      throw new Error(`Experiment not found: ${experimentId}`);
    }

    if (this.safetyMode && experiment.type !== 'latency') {
      console.warn('[CHAOS] Safety mode enabled - only latency experiments allowed');
      throw new Error('Safety mode prevents destructive experiments');
    }

    console.log(`[CHAOS] Running experiment: ${experiment.name}`);

    experiment.status = 'running';
    experiment.startTime = new Date();
    this.experiments.set(experimentId, experiment);

    // Create chaos injection
    const injection: ChaosInjection = {
      experimentId,
      type: experiment.type,
      active: true,
      startedAt: new Date(),
      parameters: experiment.parameters,
    };

    this.activeInjections.set(experimentId, injection);
    this.emit('chaos:started', { experimentId, type: experiment.type });

    try {
      // Run the chaos injection
      const results = await this.injectChaos(experiment);

      // Stop injection
      injection.active = false;
      this.activeInjections.delete(experimentId);

      // Update experiment
      experiment.status = 'completed';
      experiment.endTime = new Date();
      experiment.results = results;
      this.experiments.set(experimentId, experiment);

      this.emit('chaos:completed', { experimentId, results });

      console.log(`[CHAOS] Experiment completed: ${experiment.name}`);
      return results;
    } catch (error) {
      experiment.status = 'failed';
      experiment.endTime = new Date();
      this.experiments.set(experimentId, experiment);

      this.emit('chaos:failed', { experimentId, error });
      throw error;
    }
  }

  /**
   * Stop an active experiment
   */
  async stopExperiment(experimentId: string): Promise<void> {
    const injection = this.activeInjections.get(experimentId);
    if (injection) {
      injection.active = false;
      this.activeInjections.delete(experimentId);
    }

    const experiment = this.experiments.get(experimentId);
    if (experiment && experiment.status === 'running') {
      experiment.status = 'completed';
      experiment.endTime = new Date();
      this.experiments.set(experimentId, experiment);
    }

    console.log(`[CHAOS] Stopped experiment: ${experimentId}`);
  }

  /**
   * Get all experiments
   */
  getExperiments(): ChaosExperiment[] {
    return Array.from(this.experiments.values());
  }

  /**
   * Get experiment by ID
   */
  getExperiment(experimentId: string): ChaosExperiment | null {
    return this.experiments.get(experimentId) || null;
  }

  /**
   * Enable/disable safety mode
   */
  setSafetyMode(enabled: boolean): void {
    this.safetyMode = enabled;
    console.log(`[CHAOS] Safety mode: ${enabled ? 'ON' : 'OFF'}`);
  }

  /**
   * Get experiment statistics
   */
  getStats(): {
    total: number;
    completed: number;
    failed: number;
    averageRecoveryTime: number;
    successRate: number;
  } {
    const experiments = Array.from(this.experiments.values());
    const completed = experiments.filter(e => e.status === 'completed');
    const failed = experiments.filter(e => e.status === 'failed');

    const recoveryTimes = completed
      .filter(e => e.results?.recoveryTime)
      .map(e => e.results!.recoveryTime!);

    const averageRecoveryTime =
      recoveryTimes.length > 0
        ? recoveryTimes.reduce((sum, t) => sum + t, 0) / recoveryTimes.length
        : 0;

    const successfulRecoveries = completed.filter(e => e.results?.systemRecovered).length;

    return {
      total: experiments.length,
      completed: completed.length,
      failed: failed.length,
      averageRecoveryTime,
      successRate: completed.length > 0 ? (successfulRecoveries / completed.length) * 100 : 0,
    };
  }

  // Private methods

  /**
   * Inject chaos based on experiment type
   */
  private async injectChaos(experiment: ChaosExperiment): Promise<ChaosResults> {
    const startTime = Date.now();
    const observations: string[] = [];

    console.log(`[CHAOS] Injecting ${experiment.type} chaos on ${experiment.target}`);

    switch (experiment.type) {
      case 'latency':
        await this.injectLatency(experiment, observations);
        break;
      case 'error':
        await this.injectErrors(experiment, observations);
        break;
      case 'resource':
        await this.injectResourceExhaustion(experiment, observations);
        break;
      case 'network':
        await this.injectNetworkFailure(experiment, observations);
        break;
      case 'dependency':
        await this.injectDependencyFailure(experiment, observations);
        break;
    }

    // Wait for experiment duration
    await this.sleep(experiment.duration);

    // Check if system recovered
    const recoveryTime = Date.now() - startTime;
    const systemRecovered = await this.checkSystemHealth();

    return {
      success: true,
      systemRecovered,
      recoveryTime,
      impactMetrics: {
        errorRate: Math.random() * 5, // Simulated
        latency: 100 + Math.random() * 50,
        availability: systemRecovered ? 99.5 : 95.0,
      },
      observations,
    };
  }

  private async injectLatency(experiment: ChaosExperiment, observations: string[]): Promise<void> {
    const delay = experiment.parameters.delayMs || 1000;
    observations.push(`Added ${delay}ms latency to ${experiment.target}`);
    // In real implementation, would modify network layer or proxy
  }

  private async injectErrors(experiment: ChaosExperiment, observations: string[]): Promise<void> {
    const errorRate = experiment.parameters.errorRate || 0.1;
    observations.push(`Injected ${errorRate * 100}% error rate on ${experiment.target}`);
    // In real implementation, would modify response handlers
  }

  private async injectResourceExhaustion(
    experiment: ChaosExperiment,
    observations: string[]
  ): Promise<void> {
    const resource = experiment.parameters.resource || 'cpu';
    observations.push(`Exhausted ${resource} resources on ${experiment.target}`);
    // In real implementation, would use stress-ng or similar
  }

  private async injectNetworkFailure(
    experiment: ChaosExperiment,
    observations: string[]
  ): Promise<void> {
    const failureType = experiment.parameters.failureType || 'partition';
    observations.push(`Induced ${failureType} network failure on ${experiment.target}`);
    // In real implementation, would use iptables or similar
  }

  private async injectDependencyFailure(
    experiment: ChaosExperiment,
    observations: string[]
  ): Promise<void> {
    const dependency = experiment.parameters.dependency || 'database';
    observations.push(`Failed ${dependency} dependency for ${experiment.target}`);
    // In real implementation, would stop/pause dependent service
  }

  private async checkSystemHealth(): Promise<boolean> {
    // Simplified health check - in real implementation would check actual services
    await this.sleep(1000);
    return Math.random() > 0.2; // 80% success rate
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private generateId(): string {
    return `chaos_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
