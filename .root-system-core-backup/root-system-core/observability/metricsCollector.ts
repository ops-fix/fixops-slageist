/**
 * 治理平台自动化指标监控系统
 * 实时性能监控与健康度追踪 - 架构者基座
 */

import { governanceLogger } from './governanceLogger';  // TODO: Check if this import is used
  // TODO: Check if this import is used
/**
 * 指标类型
 */
export enum MetricType {
  COUNTER = 'counter',
  GAUGE = 'gauge',
  HISTOGRAM = 'histogram',
  SUMMARY = 'summary'
}

/**
 * 指标数据点
 */
export interface MetricDataPoint {
  timestamp: number;
  value: number;
  labels?: Record<string, string>;
}

/**
 * 指标定义
 */
export interface MetricDefinition {
  name: string;
  type: MetricType;
  description: string;
  labels?: string[];
  unit?: string;
  aggregation?: 'sum' | 'average' | 'min' | 'max';
  retention?: number;
}

/**
 * 指标实例
 */
export interface MetricInstance {
  definition: MetricDefinition;
  data: MetricDataPoint[];
  lastValue: number;
  lastUpdated: number;
  statistics: {
    count: number;
    sum: number;
    average: number;
    min: number;
    max: number;
    p95?: number;
    p99?: number;
  };
}

/**
 * 系统健康状态
 */
export interface SystemHealth {
  status: 'healthy' | 'degraded' | 'unhealthy';
  score: number;
  lastCheck: number;
  components: Record<string, ComponentHealth>;
  recommendations: string[];
}

/**
 * 组件健康状态
 */
export interface ComponentHealth {
  status: 'healthy' | 'degraded' | 'unhealthy';
  score: number;
  lastCheck: number;
  metrics: Record<string, number>;
  thresholds: Record<string, { min: number; max: number }>;
}

/**
 * 预警规则
 */
export interface AlertRule {
  id: string;
  name: string;
  metric: string;
  condition: 'gt' | 'lt' | 'eq' | 'neq';
  threshold: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  enabled: boolean;
  cooldown: number;
  lastTriggered?: number;
  actions: string[];
}

/**
 * 预警事件
 */
export interface AlertEvent {
  id: string;
  ruleId: string;
  metric: string;
  value: number;
  threshold: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: number;
  message: string;
  acknowledged: boolean;
  resolved: boolean;
}

/**
 * 性能指标监控系统
 */
export class SystemMetrics {
  private metrics: Map<string, MetricInstance> = new Map();
  private alertRules: Map<string, AlertRule> = new Map();
  private activeAlerts: Map<string, AlertEvent> = new Map();
  private healthCheckInterval?: NodeJS.Timeout;
  private dataRetentionInterval?: NodeJS.Timeout;
  private readonly defaultMetrics: MetricDefinition[] = [];

  constructor() {
    this.initializeDefaultMetrics();
    this.startMonitoring();
    governanceLogger.info('系统指标监控已启动');
  }

  /**
   * 初始化默认指标
   */
  private initializeDefaultMetrics(): void {
    this.defaultMetrics = [
      {
        name: 'system_errors_total',
        type: MetricType.COUNTER,
        description: '系统错误总数',
        unit: 'errors',
        aggregation: 'sum'
      },
      {
        name: 'system_requests_total',
        type: MetricType.COUNTER,
        description: '系统请求总数',
        unit: 'requests',
        aggregation: 'sum'
      },
      {
        name: 'system_response_time_ms',
        type: MetricType.HISTOGRAM,
        description: '系统响应时间',
        unit: 'milliseconds',
        aggregation: 'average'
      },
      {
        name: 'system_memory_usage_bytes',
        type: MetricType.GAUGE,
        description: '系统内存使用量',
        unit: 'bytes',
        aggregation: 'average'
      },
      {
        name: 'system_cpu_usage_percent',
        type: MetricType.GAUGE,
        description: '系统CPU使用率',
        unit: 'percent',
        aggregation: 'average'
      },
      {
        name: 'module_recovery_attempts_total',
        type: MetricType.COUNTER,
        description: '模块恢复尝试总数',
        unit: 'attempts',
        aggregation: 'sum'
      },
      {
        name: 'config_fallback_total',
        type: MetricType.COUNTER,
        description: '配置回退总数',
        unit: 'fallbacks',
        aggregation: 'sum'
      },
      {
        name: 'log_entries_total',
        type: MetricType.COUNTER,
        description: '日志条目总数',
        unit: 'entries',
        aggregation: 'sum'
      }
    ];

    // 注册默认指标
    this.defaultMetrics.forEach(metric => {
      this.registerMetric(metric);
    });

    // 初始化默认预警规则
    this.initializeDefaultAlertRules();
  }

  /**
   * 初始化默认预警规则
   */
  private initializeDefaultAlertRules(): void {
    const defaultRules: AlertRule[] = [
      {
        id: 'high-error-rate',
        name: '高错误率预警',
        metric: 'system_errors_total',
        condition: 'gt',
        threshold: 10,
        severity: 'high',
        enabled: true,
        cooldown: 300000, // 5分钟
        actions: ['log', 'notify']
      },
      {
        id: 'high-response-time',
        name: '高响应时间预警',
        metric: 'system_response_time_ms',
        condition: 'gt',
        threshold: 1000,
        severity: 'medium',
        enabled: true,
        cooldown: 60000, // 1分钟
        actions: ['log']
      },
      {
        id: 'high-cpu-usage',
        name: '高CPU使用率预警',
        metric: 'system_cpu_usage_percent',
        condition: 'gt',
        threshold: 80,
        severity: 'high',
        enabled: true,
        cooldown: 300000,
        actions: ['log', 'notify']
      }
    ];

    defaultRules.forEach(rule => {
      this.alertRules.set(rule.id, rule);
    });
  }

  /**
   * 注册指标
   */
  registerMetric(definition: MetricDefinition): void {
    const instance: MetricInstance = {
      definition,
      data: [],
      lastValue: 0,
      lastUpdated: Date.now(),
      statistics: {
        count: 0,
        sum: 0,
        average: 0,
        min: Infinity,
        max: -Infinity
      }
    };

    this.metrics.set(definition.name, instance);
    
    governanceLogger.debug(`指标已注册: ${definition.name}`, {
      metric: definition.name,
      type: definition.type,
      description: definition.description
    });
  }

  /**
   * 记录指标值
   */
  recordValue(metricName: string, value: number, labels?: Record<string, string>): void {
    const metric = this.metrics.get(metricName);
    
    if (!metric) {
      governanceLogger.warn(`未找到指标: ${metricName}`, {
        metric: metricName,
        value
      });
      return;
    }

    const timestamp = Date.now();
    const dataPoint: MetricDataPoint = {
      timestamp,
      value,
      labels
    };

    // 添加数据点
    metric.data.push(dataPoint);
    metric.lastValue = value;
    metric.lastUpdated = timestamp;

    // 更新统计信息
    this.updateStatistics(metric, value);

    // 检查预警规则
    this.checkAlertRules(metricName, value, labels);

    // 清理旧数据
    this.cleanupOldData(metric);

    governanceLogger.debug(`指标值已记录: ${metricName}`, {
      metric: metricName,
      value,
      labels
    });
  }

  /**
   * 更新统计信息
   */
  private updateStatistics(metric: MetricInstance, value: number): void {
    const stats = metric.statistics;
    
    stats.count++;
    stats.sum += value;
    stats.average = stats.sum / stats.count;
    stats.min = Math.min(stats.min, value);
    stats.max = Math.max(stats.max, value);

    // 计算百分位数（简化版本）
    if (metric.data.length >= 10) {
      const sortedValues = [...metric.data].map(d => d.value).sort((a, b) => a - b);
      const p95Index = Math.floor(sortedValues.length * 0.95);
      const p99Index = Math.floor(sortedValues.length * 0.99);
      
      stats.p95 = sortedValues[p95Index];
      stats.p99 = sortedValues[p99Index];
    }
  }

  /**
   * 检查预警规则
   */
  private checkAlertRules(metricName: string, value: number, labels?: Record<string, string>): void {
    for (const rule of this.alertRules.values()) {
      if (rule.metric === metricName && rule.enabled) {
        const shouldAlert = this.evaluateRule(rule, value);
        
        if (shouldAlert) {
          this.triggerAlert(rule, value, labels);
        }
      }
    }
  }

  /**
   * 评估预警规则
   */
  private evaluateRule(rule: AlertRule, value: number): boolean {
    const now = Date.now();
    const lastTriggered = rule.lastTriggered || 0;
    
    // 检查冷却时间
    if (now - lastTriggered < rule.cooldown) {
      return false;
    }

    // 评估条件
    switch (rule.condition) {
      case 'gt':
        return value > rule.threshold;
      case 'lt':
        return value < rule.threshold;
      case 'eq':
        return value === rule.threshold;
      case 'neq':
        return value !== rule.threshold;
      default:
        return false;
    }
  }

  /**
   * 触发预警
   */
  private triggerAlert(rule: AlertRule, value: number, labels?: Record<string, string>): void {
    const alertId = `${rule.id}_${Date.now()}`;
    const alert: AlertEvent = {
      id: alertId,
      ruleId: rule.id,
      metric: rule.metric,
      value,
      threshold: rule.threshold,
      severity: rule.severity,
      timestamp: Date.now(),
      message: `预警: ${rule.name} - 当前值: ${value}, 阈值: ${rule.threshold}`,
      acknowledged: false,
      resolved: false
    };

    // 更新规则最后触发时间
    rule.lastTriggered = Date.now();
    this.alertRules.set(rule.id, rule);

    // 存储预警
    this.activeAlerts.set(alertId, alert);

    // 执行预警动作
    this.executeAlertActions(alert, rule);

    governanceLogger.warn(`预警已触发: ${rule.name}`, {
      rule: rule.id,
      metric: rule.metric,
      value,
      threshold: rule.threshold,
      severity: rule.severity
    });
  }

  /**
   * 执行预警动作
   */
  private executeAlertActions(alert: AlertEvent, rule: AlertRule): void {
    for (const action of rule.actions) {
      switch (action) {
        case 'log':
          // 日志记录已在triggerAlert中处理
          break;
        case 'notify':
          this.sendNotification(alert);
          break;
        case 'escalate':
          this.escalateAlert(alert);
          break;
      }
    }
  }

  /**
   * 发送通知
   */
  private sendNotification(alert: AlertEvent): void {
    // 在实际实现中，这里可以集成邮件、Slack、短信等通知方式
    // eslint-disable-next-line no-console$'
'    console.warn(`[${alert.severity.toUpperCase()}] ${alert.message}`);
  }

  /**
   * 升级预警
   */
  private escalateAlert(alert: AlertEvent): void {
    // 在实际实现中，这里可以升级预警级别或通知更高级别的人员
    governanceLogger.error(`预警已升级: ${alert.message}`, {
      alertId: alert.id,
      severity: alert.severity
    });
  }

  /**
   * 记录错误指标
   */
  recordError(moduleName: string, error: Error): void {
    this.recordValue('system_errors_total', 1, { module: moduleName, type: error.name });
    
    governanceLogger.debug(`错误指标已记录: ${moduleName}`, {
      module: moduleName,
      error: error.message
    });
  }

  /**
   * 记录恢复指标
   */
  recordRecovery(moduleName: string, attempt: number): void {
    this.recordValue('module_recovery_attempts_total', 1, { module: moduleName, attempt: attempt.toString() });
    
    governanceLogger.debug(`恢复指标已记录: ${moduleName}`, {
      module: moduleName,
      attempt
    });
  }

  /**
   * 记录配置回退指标
   */
  recordConfigFallback(moduleName: string, reason: string): void {
    this.recordValue('config_fallback_total', 1, { module: moduleName, reason });
    
    governanceLogger.debug(`配置回退指标已记录: ${moduleName}`, {
      module: moduleName,
      reason
    });
  }

  /**
   * 记录配置恢复指标
   */
  recordConfigRestore(moduleName: string): void {
    this.recordValue('config_fallback_total', -1, { module: moduleName, action: 'restore' });
    
    governanceLogger.debug(`配置恢复指标已记录: ${moduleName}`, {
      module: moduleName
    });
  }

  /**
   * 记录配置健康状态变更
   */
  recordConfigHealthChange(moduleName: string, healthStatus: string): void {
    this.recordValue('system_health_status', this.healthStatusToNumber(healthStatus), { 
      module: moduleName, 
      status: healthStatus 
    });
    
    governanceLogger.debug(`配置健康状态指标已记录: ${moduleName}`, {
      module: moduleName,
      healthStatus
    });
  }

  /**
   * 健康状态转换为数字
   */
  private healthStatusToNumber(status: string): number {
    switch (status) {
      case 'healthy': return 1;
      case 'degraded': return 0.5;
      case 'failed': return 0;
      default: return 0;
    }
  }

  /**
   * 清理旧数据
   */
  private cleanupOldData(metric: MetricInstance): void {
    const retention = metric.definition.retention || 3600000; // 默认1小时
    const cutoff = Date.now() - retention;
    
    metric.data = metric.data.filter(point => point.timestamp > cutoff);
  }

  /**
   * 获取系统健康状态
   */
  getSystemHealth(): SystemHealth {
    const components: Record<string, ComponentHealth> = {};
    let overallScore = 0;
    let componentCount = 0;

    // 计算各组件健康状态
    for (const [metricName, metric] of this.metrics.entries()) {
      const componentName = this.extractComponentName(metricName);
      
      if (!components[componentName]) {
        components[componentName] = {
          status: 'healthy',
          score: 100,
          lastCheck: Date.now(),
          metrics: {},
          thresholds: {}
        };
      }

      const score = this.calculateMetricHealth(metric);
      components[componentName].metrics[metricName] = score;
      components[componentName].score = Math.min(components[componentName].score, score);
      
      overallScore += score;
      componentCount++;
    }

    // 计算总体健康状态
    const averageScore = componentCount > 0 ? overallScore / componentCount : 100;
    const status = this.scoreToStatus(averageScore);

    return {
      status,
      score: averageScore,
      lastCheck: Date.now(),
      components,
      recommendations: this.generateRecommendations(components)
    };
  }

  /**
   * 提取组件名称
   */
  private extractComponentName(metricName: string): string {
    const parts = metricName.split('_');
    return parts.length > 1 ? parts[0] : 'system';
  }

  /**
   * 计算指标健康分数
   */
  private calculateMetricHealth(metric: MetricInstance): number {
    // 简化版本：基于最近值的健康计算
    // 在实际实现中，可以根据指标类型和阈值进行更复杂的计算
    
    if (metric.data.length === 0) return 100;
    
    const recentValue = metric.lastValue;
    
    // 错误类指标：值越低越健康
    if (metric.definition.name.includes('error') || metric.definition.name.includes('failure')) {
      return Math.max(0, 100 - recentValue * 10);
    }
    
    // 性能类指标：基于阈值计算
    if (metric.definition.name.includes('time') || metric.definition.name.includes('usage')) {
      return Math.max(0, 100 - (recentValue / 10));
    }
    
    return 100;
  }

  /**
   * 分数转换为状态
   */
  private scoreToStatus(score: number): 'healthy' | 'degraded' | 'unhealthy' {
    if (score >= 80) return 'healthy';
    if (score >= 60) return 'degraded';
    return 'unhealthy';
  }

  /**
   * 生成建议
   */
  private generateRecommendations(components: Record<string, ComponentHealth>): string[] {
    const recommendations: string[] = [];
    
    for (const [component, health] of Object.entries(components)) {
      if (health.status === 'unhealthy') {
        recommendations.push(`组件 ${component} 需要立即关注，当前健康分数: ${health.score.toFixed(1)}`);
      } else if (health.status === 'degraded') {
        recommendations.push(`组件 ${component} 性能下降，建议优化，当前健康分数: ${health.score.toFixed(1)}`);
      }
    }
    
    return recommendations;
  }

  /**
   * 获取指标数据
   */
  getMetricData(metricName: string, startTime?: number, endTime?: number): MetricDataPoint[] {
    const metric = this.metrics.get(metricName);
    
    if (!metric) {
      return [];
    }

    const start = startTime || Date.now() - 3600000; // 默认1小时
    const end = endTime || Date.now();

    return metric.data.filter(point => 
      point.timestamp >= start && point.timestamp <= end
    );
  }

  /**
   * 获取活跃预警
   */
  getActiveAlerts(): AlertEvent[] {
    return Array.from(this.activeAlerts.values()).filter(alert => !alert.resolved);
  }

  /**
   * 确认预警
   */
  acknowledgeAlert(alertId: string): boolean {
    const alert = this.activeAlerts.get(alertId);
    
    if (alert) {
      alert.acknowledged = true;
      this.activeAlerts.set(alertId, alert);
      
      governanceLogger.info(`预警已确认: ${alertId}`, {
        alertId,
        message: alert.message
      });
      
      return true;
    }
    
    return false;
  }

  /**
   * 解决预警
   */
  resolveAlert(alertId: string): boolean {
    const alert = this.activeAlerts.get(alertId);
    
    if (alert) {
      alert.resolved = true;
      this.activeAlerts.set(alertId, alert);
      
      governanceLogger.info(`预警已解决: ${alertId}`, {
        alertId,
        message: alert.message
      });
      
      return true;
    }
    
    return false;
  }

  /**
   * 启动监控
   */
  private startMonitoring(): void {
    // 健康检查间隔
    this.healthCheckInterval = setInterval(() => {
      this.performHealthChecks();
    }, 30000); // 每30秒

    // 数据保留清理间隔
    this.dataRetentionInterval = setInterval(() => {
      this.cleanupAllOldData();
    }, 600000); // 每10分钟
  }

  /**
   * 执行健康检查
   */
  private performHealthChecks(): void {
    const health = this.getSystemHealth();
    
    if (health.status !== 'healthy') {
      governanceLogger.warn(`系统健康状态: ${health.status}`, {
        score: health.score,
        components: Object.keys(health.components).length,
        recommendations: health.recommendations
      });
    }
  }

  /**
   * 清理所有旧数据
   */
  private cleanupAllOldData(): void {
    for (const metric of this.metrics.values()) {
      this.cleanupOldData(metric);
    }
  }

  /**
   * 销毁监控系统
   */
  destroy(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }
    if (this.dataRetentionInterval) {
      clearInterval(this.dataRetentionInterval);
    }

    governanceLogger.info('系统指标监控已关闭');
  }
}

// 全局指标监控实例
export const systemMetrics = new SystemMetrics();

/**
 * 指标监控装饰器
 */
export function TrackMetrics(metricName: string, labels?: Record<string, string>) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;
    
    descriptor.value = function (...args: any[]) {
      const startTime = Date.now();
      
      try {
        const result = method.apply(this, args);
        
        if (result instanceof Promise) {
          return result
            .then((value) => {
              const duration = Date.now() - startTime;
              systemMetrics.recordValue(`${metricName}_duration_ms`, duration, labels);
              systemMetrics.recordValue(`${metricName}_success_total`, 1, labels);
              return value;
            })
            .catch((error) => {
              const duration = Date.now() - startTime;
              systemMetrics.recordValue(`${metricName}_duration_ms`, duration, labels);
              systemMetrics.recordValue(`${metricName}_error_total`, 1, { 
                ...labels, 
                error: error.message 
              });
              throw error;
            });
        }
        
        const duration = Date.now() - startTime;
        systemMetrics.recordValue(`${metricName}_duration_ms`, duration, labels);
        systemMetrics.recordValue(`${metricName}_success_total`, 1, labels);
        
        return result;
      } catch (error) {
        const duration = Date.now() - startTime;
        systemMetrics.recordValue(`${metricName}_duration_ms`, duration, labels);
        systemMetrics.recordValue(`${metricName}_error_total`, 1, { 
          ...labels, 
          error: (error as Error).message 
        });
        throw error;
      }
    };
    
    return descriptor;
  };
}