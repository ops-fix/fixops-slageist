/**
 * Auto Optimizer
 *
 * Automatically optimizes system resources based on ML predictions
 * and real-time metrics
 */

import { MLPredictor, Prediction } from './ml-predictor';
import { AnomalyDetector } from './anomaly-detector';

export interface OptimizationAction {
  id: string;
  timestamp: Date;
  type: 'scale-up' | 'scale-down' | 'rebalance' | 'cache-adjust' | 'config-tune';
  component: string;
  reason: string;
  parameters: Record<string, any>;
  expectedImpact: {
    costSaving?: number;
    performanceGain?: number;
    resourceReduction?: number;
  };
  applied: boolean;
  result?: {
    success: boolean;
    actualImpact?: Record<string, number>;
    error?: string;
  };
}

export interface OptimizationPolicy {
  id: string;
  name: string;
  enabled: boolean;
  conditions: {
    minConfidence: number; // ML prediction confidence threshold
    minSavings: number; // Minimum cost savings in %
    cooldownMinutes: number;
  };
  autoApply: boolean; // If false, requires manual approval
}

export interface SystemMetrics {
  timestamp: Date;
  cpu: {
    usage: number;
    available: number;
    requested: number;
  };
  memory: {
    usage: number;
    available: number;
    requested: number;
  };
  replicas: {
    current: number;
    desired: number;
    min: number;
    max: number;
  };
  requests: {
    perSecond: number;
    avgLatency: number;
    errorRate: number;
  };
}

/**
 * AutoOptimizer
 *
 * Combines ML predictions and anomaly detection to automatically
 * optimize system resources
 */
export class AutoOptimizer {
  private mlPredictor: MLPredictor;
  private anomalyDetector: AnomalyDetector;
  private policies: Map<string, OptimizationPolicy>;
  private actions: OptimizationAction[];
  private lastOptimization: Map<string, Date>;
  private enabled: boolean = true;

  constructor(mlPredictor: MLPredictor, anomalyDetector: AnomalyDetector) {
    this.mlPredictor = mlPredictor;
    this.anomalyDetector = anomalyDetector;
    this.policies = new Map();
    this.actions = [];
    this.lastOptimization = new Map();
  }

  async initialize(): Promise<void> {
    // Register default policies
    this.registerDefaultPolicies();
    console.log('[AUTO-OPTIMIZER] Initialized');
  }

  /**
   * Analyze system and generate optimization recommendations
   */
  async analyze(metrics: SystemMetrics): Promise<OptimizationAction[]> {
    if (!this.enabled) {
      return [];
    }

    const recommendations: OptimizationAction[] = [];

    // Get ML predictions for next hour
    const predictions = await this.mlPredictor.predict({
      hour: new Date().getHours(),
      dayOfWeek: new Date().getDay(),
      requestCount: metrics.requests.perSecond * 3600,
      cpuUsage: metrics.cpu.usage,
      memoryUsage: metrics.memory.usage,
      activeConnections: metrics.replicas.current,
    });

    // Check if we should scale based on predictions
    const scaleRecommendation = this.analyzeScaling(metrics, predictions);
    if (scaleRecommendation) {
      recommendations.push(scaleRecommendation);
    }

    // Check for resource over-provisioning
    const rightsizeRecommendation = this.analyzeRightSizing(metrics);
    if (rightsizeRecommendation) {
      recommendations.push(rightsizeRecommendation);
    }

    // Check for cache optimization opportunities
    const cacheRecommendation = this.analyzeCaching(metrics);
    if (cacheRecommendation) {
      recommendations.push(cacheRecommendation);
    }

    return recommendations;
  }

  /**
   * Apply optimization action
   */
  async applyOptimization(actionId: string): Promise<boolean> {
    const action = this.actions.find(a => a.id === actionId);
    if (!action) {
      throw new Error(`Optimization action not found: ${actionId}`);
    }

    console.log(`[AUTO-OPTIMIZER] Applying optimization: ${action.type} on ${action.component}`);

    try {
      // Simulate applying the optimization
      // In real implementation, would call Kubernetes API, cloud APIs, etc.
      await this.sleep(1000);

      action.applied = true;
      action.result = {
        success: true,
        actualImpact: {
          costSaving: action.expectedImpact.costSaving || 0,
          performanceGain: action.expectedImpact.performanceGain || 0,
        },
      };

      this.lastOptimization.set(action.component, new Date());

      console.log(`[AUTO-OPTIMIZER] Optimization applied successfully`);
      return true;
    } catch (error) {
      action.applied = false;
      action.result = {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };

      console.error(`[AUTO-OPTIMIZER] Failed to apply optimization: ${error}`);
      return false;
    }
  }

  /**
   * Get optimization actions
   */
  getActions(limit: number = 50): OptimizationAction[] {
    return this.actions
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  /**
   * Get optimization statistics
   */
  getStats(): {
    totalOptimizations: number;
    applied: number;
    pending: number;
    totalSavings: number;
    averageImpact: number;
  } {
    const applied = this.actions.filter(a => a.applied);
    const totalSavings = applied.reduce((sum, a) => sum + (a.expectedImpact.costSaving || 0), 0);
    const averageImpact = applied.length > 0 ? totalSavings / applied.length : 0;

    return {
      totalOptimizations: this.actions.length,
      applied: applied.length,
      pending: this.actions.filter(a => !a.applied).length,
      totalSavings,
      averageImpact,
    };
  }

  /**
   * Enable/disable auto-optimization
   */
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    console.log(`[AUTO-OPTIMIZER] ${enabled ? 'Enabled' : 'Disabled'}`);
  }

  // Private analysis methods

  private analyzeScaling(
    metrics: SystemMetrics,
    prediction: Prediction
  ): OptimizationAction | null {
    // Check if we need to scale based on prediction
    const predictedLoad = prediction.requestCount / 3600; // requests per second
    const currentCapacity = metrics.replicas.current * 100; // simplified

    if (predictedLoad > currentCapacity * 0.8 && metrics.replicas.current < metrics.replicas.max) {
      // Need to scale up
      const newReplicas = Math.min(metrics.replicas.max, Math.ceil(metrics.replicas.current * 1.5));

      return this.createAction({
        type: 'scale-up',
        component: 'contracts-service',
        reason: `Predicted load increase to ${predictedLoad.toFixed(0)} req/s (confidence: ${(prediction.confidence * 100).toFixed(0)}%)`,
        parameters: {
          currentReplicas: metrics.replicas.current,
          newReplicas,
        },
        expectedImpact: {
          performanceGain: 30,
        },
      });
    } else if (
      predictedLoad < currentCapacity * 0.3 &&
      metrics.replicas.current > metrics.replicas.min
    ) {
      // Can scale down
      const newReplicas = Math.max(
        metrics.replicas.min,
        Math.floor(metrics.replicas.current * 0.7)
      );

      return this.createAction({
        type: 'scale-down',
        component: 'contracts-service',
        reason: `Predicted load decrease to ${predictedLoad.toFixed(0)} req/s`,
        parameters: {
          currentReplicas: metrics.replicas.current,
          newReplicas,
        },
        expectedImpact: {
          costSaving: (metrics.replicas.current - newReplicas) * 100, // $100 per replica
        },
      });
    }

    return null;
  }

  private analyzeRightSizing(metrics: SystemMetrics): OptimizationAction | null {
    // Check if resources are over-provisioned
    const cpuUtilization = metrics.cpu.usage / metrics.cpu.requested;
    const memUtilization = metrics.memory.usage / metrics.memory.requested;

    if (cpuUtilization < 0.3 && memUtilization < 0.3) {
      return this.createAction({
        type: 'config-tune',
        component: 'contracts-service',
        reason: `Low resource utilization (CPU: ${(cpuUtilization * 100).toFixed(0)}%, Memory: ${(memUtilization * 100).toFixed(0)}%)`,
        parameters: {
          currentCpu: metrics.cpu.requested,
          newCpu: Math.ceil(metrics.cpu.requested * 0.7),
          currentMemory: metrics.memory.requested,
          newMemory: Math.ceil(metrics.memory.requested * 0.7),
        },
        expectedImpact: {
          costSaving: 30,
        },
      });
    }

    return null;
  }

  private analyzeCaching(metrics: SystemMetrics): OptimizationAction | null {
    // Check if cache can be optimized
    const errorRate = metrics.requests.errorRate;
    const avgLatency = metrics.requests.avgLatency;

    if (avgLatency > 200 && errorRate < 0.01) {
      return this.createAction({
        type: 'cache-adjust',
        component: 'redis-cache',
        reason: `High latency detected (${avgLatency.toFixed(0)}ms), increasing cache TTL`,
        parameters: {
          currentTTL: 3600,
          newTTL: 7200,
        },
        expectedImpact: {
          performanceGain: 20,
        },
      });
    }

    return null;
  }

  private createAction(params: {
    type: OptimizationAction['type'];
    component: string;
    reason: string;
    parameters: Record<string, any>;
    expectedImpact: OptimizationAction['expectedImpact'];
  }): OptimizationAction {
    const action: OptimizationAction = {
      id: this.generateId(),
      timestamp: new Date(),
      ...params,
      applied: false,
    };

    this.actions.push(action);
    return action;
  }

  private registerDefaultPolicies(): void {
    this.policies.set('conservative', {
      id: 'conservative',
      name: 'Conservative Optimization',
      enabled: true,
      conditions: {
        minConfidence: 0.8,
        minSavings: 20,
        cooldownMinutes: 60,
      },
      autoApply: false,
    });

    this.policies.set('aggressive', {
      id: 'aggressive',
      name: 'Aggressive Optimization',
      enabled: false,
      conditions: {
        minConfidence: 0.6,
        minSavings: 10,
        cooldownMinutes: 30,
      },
      autoApply: true,
    });
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private generateId(): string {
    return `opt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
