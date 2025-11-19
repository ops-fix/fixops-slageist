/**
 * Anomaly Detection
 *
 * Detects unusual patterns in system metrics using statistical methods
 * and simple ML techniques
 */

export interface Metric {
  timestamp: Date;
  name: string;
  value: number;
  tags?: Record<string, string>;
}

export interface Anomaly {
  id: string;
  timestamp: Date;
  metricName: string;
  value: number;
  expectedRange: { min: number; max: number };
  severity: 'low' | 'medium' | 'high';
  score: number; // 0-100, higher = more anomalous
  description: string;
}

export interface Baseline {
  metricName: string;
  mean: number;
  stdDev: number;
  min: number;
  max: number;
  sampleSize: number;
  lastUpdated: Date;
}

/**
 * AnomalyDetector
 *
 * Statistical anomaly detection using:
 * - Z-score (standard deviation based)
 * - Moving average
 * - Threshold-based detection
 */
export class AnomalyDetector {
  private baselines: Map<string, Baseline>;
  private metricHistory: Map<string, Metric[]>;
  private anomalies: Anomaly[];
  private readonly historySize = 1000;
  private readonly baselineUpdateInterval = 3600000; // 1 hour
  private lastBaselineUpdate: Date;

  constructor() {
    this.baselines = new Map();
    this.metricHistory = new Map();
    this.anomalies = [];
    this.lastBaselineUpdate = new Date();
  }

  async initialize(): Promise<void> {
    console.log('[ANOMALY-DETECTOR] Initialized');
  }

  /**
   * Record a metric value
   */
  recordMetric(metric: Metric): void {
    const history = this.metricHistory.get(metric.name) || [];
    history.push(metric);

    // Keep only recent history
    if (history.length > this.historySize) {
      history.shift();
    }

    this.metricHistory.set(metric.name, history);

    // Update baseline periodically
    const timeSinceUpdate = Date.now() - this.lastBaselineUpdate.getTime();
    if (timeSinceUpdate > this.baselineUpdateInterval) {
      this.updateBaselines();
      this.lastBaselineUpdate = new Date();
    }

    // Check for anomalies
    this.checkAnomaly(metric);
  }

  /**
   * Detect if a metric value is anomalous
   */
  private checkAnomaly(metric: Metric): void {
    const baseline = this.baselines.get(metric.name);
    if (!baseline || baseline.sampleSize < 30) {
      // Need more data to establish baseline
      return;
    }

    // Calculate Z-score
    const zScore = Math.abs((metric.value - baseline.mean) / baseline.stdDev);

    // Detect anomaly if Z-score > 3 (99.7% confidence)
    if (zScore > 3) {
      const severity = this.calculateSeverity(zScore, metric.value, baseline);
      const anomaly: Anomaly = {
        id: this.generateId(),
        timestamp: metric.timestamp,
        metricName: metric.name,
        value: metric.value,
        expectedRange: {
          min: baseline.mean - 3 * baseline.stdDev,
          max: baseline.mean + 3 * baseline.stdDev,
        },
        severity,
        score: Math.min(100, zScore * 10),
        description: this.generateDescription(metric.name, metric.value, baseline, zScore),
      };

      this.anomalies.push(anomaly);
      console.log(`[ANOMALY-DETECTOR] Anomaly detected: ${anomaly.description}`);
    }
  }

  /**
   * Update statistical baselines for all metrics
   */
  private updateBaselines(): void {
    for (const [metricName, history] of this.metricHistory.entries()) {
      if (history.length < 30) continue;

      const values = history.map(m => m.value);

      // Calculate statistics
      const mean = this.calculateMean(values);
      const stdDev = this.calculateStdDev(values, mean);
      const min = Math.min(...values);
      const max = Math.max(...values);

      const baseline: Baseline = {
        metricName,
        mean,
        stdDev,
        min,
        max,
        sampleSize: values.length,
        lastUpdated: new Date(),
      };

      this.baselines.set(metricName, baseline);
    }

    console.log(`[ANOMALY-DETECTOR] Updated baselines for ${this.baselines.size} metrics`);
  }

  /**
   * Get recent anomalies
   */
  getAnomalies(limit: number = 100): Anomaly[] {
    return this.anomalies
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  /**
   * Get anomalies for a specific metric
   */
  getAnomaliesByMetric(metricName: string, limit: number = 50): Anomaly[] {
    return this.anomalies
      .filter(a => a.metricName === metricName)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  /**
   * Get baseline for a metric
   */
  getBaseline(metricName: string): Baseline | null {
    return this.baselines.get(metricName) || null;
  }

  /**
   * Get all baselines
   */
  getAllBaselines(): Baseline[] {
    return Array.from(this.baselines.values());
  }

  /**
   * Get anomaly statistics
   */
  getStats(): {
    totalAnomalies: number;
    bySeverity: { low: number; medium: number; high: number };
    byMetric: Record<string, number>;
    averageScore: number;
  } {
    const bySeverity = {
      low: this.anomalies.filter(a => a.severity === 'low').length,
      medium: this.anomalies.filter(a => a.severity === 'medium').length,
      high: this.anomalies.filter(a => a.severity === 'high').length,
    };

    const byMetric: Record<string, number> = {};
    for (const anomaly of this.anomalies) {
      byMetric[anomaly.metricName] = (byMetric[anomaly.metricName] || 0) + 1;
    }

    const averageScore =
      this.anomalies.length > 0
        ? this.anomalies.reduce((sum, a) => sum + a.score, 0) / this.anomalies.length
        : 0;

    return {
      totalAnomalies: this.anomalies.length,
      bySeverity,
      byMetric,
      averageScore,
    };
  }

  /**
   * Check if current value is anomalous
   */
  isAnomaly(metricName: string, value: number): boolean {
    const baseline = this.baselines.get(metricName);
    if (!baseline) return false;

    const zScore = Math.abs((value - baseline.mean) / baseline.stdDev);
    return zScore > 3;
  }

  // Private helper methods

  private calculateMean(values: number[]): number {
    return values.reduce((sum, v) => sum + v, 0) / values.length;
  }

  private calculateStdDev(values: number[], mean: number): number {
    const squaredDiffs = values.map(v => Math.pow(v - mean, 2));
    const variance = squaredDiffs.reduce((sum, v) => sum + v, 0) / values.length;
    return Math.sqrt(variance);
  }

  private calculateSeverity(
    zScore: number,
    value: number,
    baseline: Baseline
  ): 'low' | 'medium' | 'high' {
    if (zScore > 5) return 'high';
    if (zScore > 4) return 'medium';
    return 'low';
  }

  private generateDescription(
    metricName: string,
    value: number,
    baseline: Baseline,
    zScore: number
  ): string {
    const deviation = (((value - baseline.mean) / baseline.mean) * 100).toFixed(1);
    const direction = value > baseline.mean ? 'above' : 'below';

    return `${metricName} is ${Math.abs(parseFloat(deviation))}% ${direction} baseline (z-score: ${zScore.toFixed(2)})`;
  }

  private generateId(): string {
    return `anomaly_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
