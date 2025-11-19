/**
 * 治理平台自动化演化日志系统
 * 全自动化演化过程记录与证据管理 - 架构者基座
 */

import { governanceLogger } from './logger'; // TODO: Check if this import is used
import { systemMetrics } from './metrics'; // TODO: Check if this import is used
import { governanceAuditSystem } from './auditLog';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * 演化日志类型
 */
export enum EvolutionLogType {
  TRIGGER = 'trigger',
  ANALYSIS = 'analysis',
  EXECUTION = 'execution',
  COMPLETION = 'completion',
  FAILURE = 'failure',
  ROLLBACK = 'rollback',
  EVIDENCE = 'evidence',
  METRICS = 'metrics',
}

/**
 * 演化日志级别
 */
export enum EvolutionLogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
  CRITICAL = 'critical',
}

/**
 * 演化日志条目
 */
export interface EvolutionLogEntry {
  id: string;
  evolutionId: string;
  type: EvolutionLogType;
  level: EvolutionLogLevel;
  timestamp: number;
  source: string;
  message: string;
  details: Record<string, any>;
  evidence?: EvolutionEvidence[];
  metrics?: EvolutionMetrics;
  correlationId?: string;
}

/**
 * 演化证据
 */
export interface EvolutionEvidence {
  type: 'configuration' | 'metrics' | 'logs' | 'security' | 'compliance' | 'performance';
  content: any;
  timestamp: number;
  source: string;
  validation: EvidenceValidation;
  integrity: EvidenceIntegrity;
}

/**
 * 证据验证
 */
export interface EvidenceValidation {
  status: 'valid' | 'invalid' | 'pending';
  method: string;
  timestamp: number;
  result: ValidationResult;
}

/**
 * 验证结果
 */
export interface ValidationResult {
  status: 'passed' | 'failed' | 'warning';
  details: string;
  confidence: number;
}

/**
 * 证据完整性
 */
export interface EvidenceIntegrity {
  hash: string;
  signature?: string;
  timestamp: number;
  verified: boolean;
}

/**
 * 演化指标
 */
export interface EvolutionMetrics {
  duration: number;
  successRate: number;
  resourceUsage: ResourceMetrics;
  performance: PerformanceMetrics;
  errors: ErrorMetrics;
  rollbacks: RollbackMetrics;
}

/**
 * 资源指标
 */
export interface ResourceMetrics {
  cpu: number;
  memory: number;
  storage: number;
  network: number;
}

/**
 * 性能指标
 */
export interface PerformanceMetrics {
  responseTime: number;
  throughput: number;
  availability: number;
  latency: number;
}

/**
 * 错误指标
 */
export interface ErrorMetrics {
  total: number;
  byType: Record<string, number>;
  rate: number;
  recoveryTime: number;
}

/**
 * 回滚指标
 */
export interface RollbackMetrics {
  count: number;
  successRate: number;
  duration: number;
  impact: number;
}

/**
 * 演化模式分析
 */
export interface EvolutionPattern {
  id: string;
  name: string;
  description: string;
  triggers: string[];
  outcomes: string[];
  successRate: number;
  averageDuration: number;
  riskLevel: 'low' | 'medium' | 'high';
  recommendations: string[];
}

/**
 * 演化趋势分析
 */
export interface EvolutionTrend {
  period: string;
  totalEvolutions: number;
  successfulEvolutions: number;
  failedEvolutions: number;
  rollbackRate: number;
  averageDuration: number;
  performanceImpact: number;
  securityImpact: number;
}

/**
 * 预测性维护建议
 */
export interface PredictiveMaintenance {
  component: string;
  issue: string;
  likelihood: number;
  impact: number;
  recommendation: string;
  timeframe: 'immediate' | 'short_term' | 'long_term';
}

/**
 * 自动化演化日志系统
 */
export class GovernanceEvolutionLogSystem {
  private logEntries: Map<string, EvolutionLogEntry> = new Map();
  private evolutionLogs: Map<string, EvolutionLogEntry[]> = new Map();
  private patterns: Map<string, EvolutionPattern> = new Map();
  private trends: EvolutionTrend[] = [];
  private maintenanceSuggestions: PredictiveMaintenance[] = [];
  private retentionPeriod: number = 30 * 24 * 60 * 60 * 1000; // 30天
  private cleanupInterval?: NodeJS.Timeout;

  constructor() {
    this.startCleanupProcess();
    governanceLogger.info('治理演化日志系统已初始化');
  }

  /**
   * 启动清理进程
   */
  private startCleanupProcess(): void {
    this.cleanupInterval = setInterval(
      () => {
        this.cleanupOldLogs().catch(error => {
          governanceLogger.error('演化日志清理失败', { error: error.message });
        });
      },
      24 * 60 * 60 * 1000
    ); // 每天清理一次

    governanceLogger.info('演化日志清理进程已启动');
  }

  /**
   * 清理旧日志
   */
  private async cleanupOldLogs(): Promise<void> {
    const cutoffTime = Date.now() - this.retentionPeriod;
    let deletedCount = 0;

    for (const [entryId, entry] of this.logEntries.entries()) {
      if (entry.timestamp < cutoffTime) {
        this.logEntries.delete(entryId);
        deletedCount++;
      }
    }

    // 清理演化日志
    for (const [evolutionId, entries] of this.evolutionLogs.entries()) {
      const filteredEntries = entries.filter(entry => entry.timestamp >= cutoffTime);
      if (filteredEntries.length === 0) {
        this.evolutionLogs.delete(evolutionId);
      } else {
        this.evolutionLogs.set(evolutionId, filteredEntries);
      }
    }

    if (deletedCount > 0) {
      governanceLogger.info('演化日志清理完成', {
        deletedEntries: deletedCount,
        remainingEntries: this.logEntries.size,
      });
    }
  }

  /**
   * 记录演化日志
   */
  logEvolution(
    evolutionId: string,
    type: EvolutionLogType,
    level: EvolutionLogLevel,
    source: string,
    message: string,
    details: Record<string, any> = {},
    evidence?: EvolutionEvidence[],
    metrics?: EvolutionMetrics,
    correlationId?: string
  ): string {
    const logEntry: EvolutionLogEntry = {
      id: this.generateLogId(),
      evolutionId,
      type,
      level,
      timestamp: Date.now(),
      source,
      message,
      details,
      evidence,
      metrics,
      correlationId,
    };

    this.logEntries.set(logEntry.id, logEntry);

    // 添加到演化日志集合
    if (!this.evolutionLogs.has(evolutionId)) {
      this.evolutionLogs.set(evolutionId, []);
    }
    this.evolutionLogs.get(evolutionId)!.push(logEntry);

    // 记录审计事件（仅关键日志）
    if (level === EvolutionLogLevel.ERROR || level === EvolutionLogLevel.CRITICAL) {
      governanceAuditSystem.recordEvent({
        type: governanceAuditSystem.AuditEventType.SYSTEM_EVOLUTION,
        severity: this.auditSeverityFromLogLevel(level),
        source: 'evolution-log-system',
        action: `evolution_${type}_logged`,
        resource: evolutionId,
        outcome:
          level === EvolutionLogLevel.ERROR || level === EvolutionLogLevel.CRITICAL
            ? 'failure'
            : 'success',
        details: {
          message,
          source,
          evolutionId,
          logLevel: level,
        },
      });
    }

    // 记录指标
    systemMetrics.recordValue('evolution_log_entries', 1, {
      type,
      level,
      source,
    });

    governanceLogger.debug('演化日志已记录', {
      logId: logEntry.id,
      evolutionId,
      type,
      level,
      source,
      message: message.substring(0, 100), // 截短消息用于日志
    });

    return logEntry.id;
  }

  /**
   * 记录演化触发
   */
  logTrigger(
    evolutionId: string,
    triggerType: string,
    triggerDetails: Record<string, any>,
    source: string
  ): string {
    return this.logEvolution(
      evolutionId,
      EvolutionLogType.TRIGGER,
      EvolutionLogLevel.INFO,
      source,
      `演化触发: ${triggerType}`,
      { triggerType, ...triggerDetails }
    );
  }

  /**
   * 记录演化分析
   */
  logAnalysis(
    evolutionId: string,
    analysisType: string,
    analysisResults: Record<string, any>,
    source: string
  ): string {
    return this.logEvolution(
      evolutionId,
      EvolutionLogType.ANALYSIS,
      EvolutionLogLevel.INFO,
      source,
      `演化分析: ${analysisType}`,
      { analysisType, ...analysisResults }
    );
  }

  /**
   * 记录演化执行
   */
  logExecution(
    evolutionId: string,
    executionStage: string,
    executionDetails: Record<string, any>,
    source: string
  ): string {
    return this.logEvolution(
      evolutionId,
      EvolutionLogType.EXECUTION,
      EvolutionLogLevel.INFO,
      source,
      `演化执行: ${executionStage}`,
      { executionStage, ...executionDetails }
    );
  }

  /**
   * 记录演化完成
   */
  logCompletion(
    evolutionId: string,
    completionStatus: string,
    completionDetails: Record<string, any>,
    metrics?: EvolutionMetrics,
    source: string = 'evolution-engine'
  ): string {
    return this.logEvolution(
      evolutionId,
      EvolutionLogType.COMPLETION,
      EvolutionLogLevel.INFO,
      source,
      `演化完成: ${completionStatus}`,
      { completionStatus, ...completionDetails },
      undefined,
      metrics
    );
  }

  /**
   * 记录演化失败
   */
  logFailure(
    evolutionId: string,
    failureReason: string,
    failureDetails: Record<string, any>,
    source: string = 'evolution-engine'
  ): string {
    return this.logEvolution(
      evolutionId,
      EvolutionLogType.FAILURE,
      EvolutionLogLevel.ERROR,
      source,
      `演化失败: ${failureReason}`,
      { failureReason, ...failureDetails }
    );
  }

  /**
   * 记录演化回滚
   */
  logRollback(
    evolutionId: string,
    rollbackReason: string,
    rollbackDetails: Record<string, any>,
    source: string = 'evolution-engine'
  ): string {
    return this.logEvolution(
      evolutionId,
      EvolutionLogType.ROLLBACK,
      EvolutionLogLevel.WARN,
      source,
      `演化回滚: ${rollbackReason}`,
      { rollbackReason, ...rollbackDetails }
    );
  }

  /**
   * 记录演化证据
   */
  logEvidence(
    evolutionId: string,
    evidenceType: string,
    evidence: EvolutionEvidence,
    source: string
  ): string {
    return this.logEvolution(
      evolutionId,
      EvolutionLogType.EVIDENCE,
      EvolutionLogLevel.INFO,
      source,
      `演化证据: ${evidenceType}`,
      { evidenceType },
      [evidence]
    );
  }

  /**
   * 记录演化指标
   */
  logMetrics(
    evolutionId: string,
    metrics: EvolutionMetrics,
    source: string = 'metrics-collector'
  ): string {
    return this.logEvolution(
      evolutionId,
      EvolutionLogType.METRICS,
      EvolutionLogLevel.INFO,
      source,
      '演化指标更新',
      {},
      undefined,
      metrics
    );
  }

  /**
   * 生成日志ID
   */
  private generateLogId(): string {
    return `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 审计严重性转换
   */
  private auditSeverityFromLogLevel(level: EvolutionLogLevel): governanceAuditSystem.AuditSeverity {
    const levelMap = {
      [EvolutionLogLevel.DEBUG]: governanceAuditSystem.AuditSeverity.LOW,
      [EvolutionLogLevel.INFO]: governanceAuditSystem.AuditSeverity.LOW,
      [EvolutionLogLevel.WARN]: governanceAuditSystem.AuditSeverity.MEDIUM,
      [EvolutionLogLevel.ERROR]: governanceAuditSystem.AuditSeverity.HIGH,
      [EvolutionLogLevel.CRITICAL]: governanceAuditSystem.AuditSeverity.CRITICAL,
    };
    return levelMap[level];
  }

  /**
   * 分析演化模式
   */
  async analyzeEvolutionPatterns(): Promise<EvolutionPattern[]> {
    const patterns: EvolutionPattern[] = [];
    const evolutionGroups = this.groupEvolutionsByType();

    for (const [type, evolutions] of evolutionGroups.entries()) {
      const pattern = await this.analyzeSinglePattern(type, evolutions);
      if (pattern) {
        patterns.push(pattern);
        this.patterns.set(pattern.id, pattern);
      }
    }

    governanceLogger.info('演化模式分析完成', {
      patternCount: patterns.length,
    });

    return patterns;
  }

  /**
   * 按类型分组演化
   */
  private groupEvolutionsByType(): Map<string, EvolutionLogEntry[]> {
    const groups = new Map<string, EvolutionLogEntry[]>();

    for (const entries of this.evolutionLogs.values()) {
      for (const entry of entries) {
        if (entry.type === EvolutionLogType.TRIGGER) {
          const triggerType = entry.details.triggerType as string;
          if (!groups.has(triggerType)) {
            groups.set(triggerType, []);
          }
          groups.get(triggerType)!.push(entry);
        }
      }
    }

    return groups;
  }

  /**
   * 分析单个模式
   */
  private async analyzeSinglePattern(
    type: string,
    evolutions: EvolutionLogEntry[]
  ): Promise<EvolutionPattern | null> {
    if (evolutions.length < 5) {
      return null; // 需要足够的数据点
    }

    const evolutionIds = [...new Set(evolutions.map(e => e.evolutionId))];
    const patternEvolutions = evolutionIds.map(id => this.evolutionLogs.get(id) || []);

    const successRate = this.calculateSuccessRate(patternEvolutions);
    const averageDuration = this.calculateAverageDuration(patternEvolutions);
    const riskLevel = this.assessRiskLevel(successRate, averageDuration);
    const triggers = this.extractCommonTriggers(evolutions);
    const outcomes = this.extractCommonOutcomes(patternEvolutions);
    const recommendations = this.generatePatternRecommendations(successRate, riskLevel);

    const pattern: EvolutionPattern = {
      id: `pattern_${type}_${Date.now()}`,
      name: `${type}演化模式`,
      description: `基于${evolutions.length}次演化的${type}模式分析`,
      triggers,
      outcomes,
      successRate,
      averageDuration,
      riskLevel,
      recommendations,
    };

    return pattern;
  }

  /**
   * 计算成功率
   */
  private calculateSuccessRate(evolutions: EvolutionLogEntry[][]): number {
    let successful = 0;
    let total = 0;

    for (const evolution of evolutions) {
      const completionEntry = evolution.find(e => e.type === EvolutionLogType.COMPLETION);
      const failureEntry = evolution.find(e => e.type === EvolutionLogType.FAILURE);

      if (completionEntry && !failureEntry) {
        successful++;
      }
      total++;
    }

    return total > 0 ? (successful / total) * 100 : 0;
  }

  /**
   * 计算平均持续时间
   */
  private calculateAverageDuration(evolutions: EvolutionLogEntry[][]): number {
    let totalDuration = 0;
    let count = 0;

    for (const evolution of evolutions) {
      const triggerEntry = evolution.find(e => e.type === EvolutionLogType.TRIGGER);
      const completionEntry = evolution.find(e => e.type === EvolutionLogType.COMPLETION);

      if (triggerEntry && completionEntry) {
        totalDuration += completionEntry.timestamp - triggerEntry.timestamp;
        count++;
      }
    }

    return count > 0 ? totalDuration / count : 0;
  }

  /**
   * 评估风险级别
   */
  private assessRiskLevel(successRate: number, averageDuration: number): 'low' | 'medium' | 'high' {
    if (successRate < 70 || averageDuration > 3600000) {
      // 1小时
      return 'high';
    } else if (successRate < 85 || averageDuration > 1800000) {
      // 30分钟
      return 'medium';
    } else {
      return 'low';
    }
  }

  /**
   * 提取常见触发条件
   */
  private extractCommonTriggers(evolutions: EvolutionLogEntry[]): string[] {
    const triggers = new Map<string, number>();

    evolutions.forEach(entry => {
      if (entry.type === EvolutionLogType.TRIGGER) {
        const triggerType = entry.details.triggerType as string;
        triggers.set(triggerType, (triggers.get(triggerType) || 0) + 1);
      }
    });

    return Array.from(triggers.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([trigger]) => trigger);
  }

  /**
   * 提取常见结果
   */
  private extractCommonOutcomes(evolutions: EvolutionLogEntry[][]): string[] {
    const outcomes = new Map<string, number>();

    evolutions.forEach(evolution => {
      const completionEntry = evolution.find(e => e.type === EvolutionLogType.COMPLETION);
      const failureEntry = evolution.find(e => e.type === EvolutionLogType.FAILURE);
      const rollbackEntry = evolution.find(e => e.type === EvolutionLogType.ROLLBACK);

      if (rollbackEntry) {
        outcomes.set('rollback', (outcomes.get('rollback') || 0) + 1);
      } else if (failureEntry) {
        outcomes.set('failure', (outcomes.get('failure') || 0) + 1);
      } else if (completionEntry) {
        outcomes.set('success', (outcomes.get('success') || 0) + 1);
      }
    });

    return Array.from(outcomes.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([outcome]) => outcome);
  }

  /**
   * 生成模式推荐
   */
  private generatePatternRecommendations(
    successRate: number,
    riskLevel: 'low' | 'medium' | 'high'
  ): string[] {
    const recommendations: string[] = [];

    if (successRate < 80) {
      recommendations.push('优化演化策略和验证流程');
    }

    if (riskLevel === 'high') {
      recommendations.push('加强监控和自动回滚机制');
      recommendations.push('进行更全面的风险评估');
    }

    if (riskLevel === 'medium' || riskLevel === 'high') {
      recommendations.push('建立演化演练和测试环境');
    }

    return recommendations;
  }

  /**
   * 分析演化趋势
   */
  async analyzeEvolutionTrends(
    period: 'daily' | 'weekly' | 'monthly' = 'weekly'
  ): Promise<EvolutionTrend[]> {
    const trends: EvolutionTrend[] = [];
    const now = Date.now();
    let periodMs: number;

    switch (period) {
      case 'daily':
        periodMs = 24 * 60 * 60 * 1000;
        break;
      case 'weekly':
        periodMs = 7 * 24 * 60 * 60 * 1000;
        break;
      case 'monthly':
        periodMs = 30 * 24 * 60 * 60 * 1000;
        break;
      default:
        periodMs = 7 * 24 * 60 * 60 * 1000;
    }

    // 分析过去12个周期的趋势
    for (let i = 11; i >= 0; i--) {
      const periodStart = now - (i + 1) * periodMs;
      const periodEnd = now - i * periodMs;

      const trend = await this.analyzeSingleTrend(periodStart, periodEnd, period);
      if (trend) {
        trends.push(trend);
      }
    }

    this.trends = trends;

    governanceLogger.info('演化趋势分析完成', {
      period,
      trendCount: trends.length,
    });

    return trends;
  }

  /**
   * 分析单个趋势
   */
  private async analyzeSingleTrend(
    startTime: number,
    endTime: number,
    period: string
  ): Promise<EvolutionTrend | null> {
    const periodEvolutions = this.getEvolutionsInPeriod(startTime, endTime);

    if (periodEvolutions.length === 0) {
      return null;
    }

    const totalEvolutions = periodEvolutions.length;
    const successfulEvolutions = periodEvolutions.filter(
      evolution =>
        evolution.some(entry => entry.type === EvolutionLogType.COMPLETION) &&
        !evolution.some(entry => entry.type === EvolutionLogType.FAILURE)
    ).length;

    const failedEvolutions = periodEvolutions.filter(evolution =>
      evolution.some(entry => entry.type === EvolutionLogType.FAILURE)
    ).length;

    const rollbackCount = periodEvolutions.filter(evolution =>
      evolution.some(entry => entry.type === EvolutionLogType.ROLLBACK)
    ).length;

    const rollbackRate = totalEvolutions > 0 ? (rollbackCount / totalEvolutions) * 100 : 0;
    const averageDuration = this.calculateAverageDuration(periodEvolutions);
    const performanceImpact = this.calculateAveragePerformanceImpact(periodEvolutions);
    const securityImpact = this.calculateAverageSecurityImpact(periodEvolutions);

    const trend: EvolutionTrend = {
      period: this.formatPeriod(startTime, endTime, period),
      totalEvolutions,
      successfulEvolutions,
      failedEvolutions,
      rollbackRate,
      averageDuration,
      performanceImpact,
      securityImpact,
    };

    return trend;
  }

  /**
   * 获取时间段内的演化
   */
  private getEvolutionsInPeriod(startTime: number, endTime: number): EvolutionLogEntry[][] {
    const periodEvolutions: EvolutionLogEntry[][] = [];

    for (const [evolutionId, entries] of this.evolutionLogs.entries()) {
      const triggerEntry = entries.find(entry => entry.type === EvolutionLogType.TRIGGER);
      if (triggerEntry && triggerEntry.timestamp >= startTime && triggerEntry.timestamp < endTime) {
        periodEvolutions.push(entries);
      }
    }

    return periodEvolutions;
  }

  /**
   * 计算平均性能影响
   */
  private calculateAveragePerformanceImpact(evolutions: EvolutionLogEntry[][]): number {
    let totalImpact = 0;
    let count = 0;

    for (const evolution of evolutions) {
      const metricsEntry = evolution.find(entry => entry.type === EvolutionLogType.METRICS);
      if (metricsEntry && metricsEntry.metrics) {
        totalImpact += metricsEntry.metrics.performance.responseTime;
        count++;
      }
    }

    return count > 0 ? totalImpact / count : 0;
  }

  /**
   * 计算平均安全影响
   */
  private calculateAverageSecurityImpact(evolutions: EvolutionLogEntry[][]): number {
    // 实现安全影响计算逻辑
    // 这里可以基于安全扫描结果、漏洞数量等计算
    return 0;
  }

  /**
   * 格式化时间段
   */
  private formatPeriod(startTime: number, endTime: number, period: string): string {
    const startDate = new Date(startTime);
    const endDate = new Date(endTime);

    switch (period) {
      case 'daily':
        return startDate.toISOString().split('T')[0];
      case 'weekly':
        return `Week ${this.getWeekNumber(startDate)}`;
      case 'monthly':
        return `${startDate.getFullYear()}-${(startDate.getMonth() + 1).toString().padStart(2, '0')}`;
      default:
        return `${startDate.toISOString()} - ${endDate.toISOString()}`;
    }
  }

  /**
   * 获取周数
   */
  private getWeekNumber(date: Date): number {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
  }

  /**
   * 生成预测性维护建议
   */
  async generatePredictiveMaintenance(): Promise<PredictiveMaintenance[]> {
    const suggestions: PredictiveMaintenance[] = [];

    // 分析组件故障模式
    const componentIssues = this.analyzeComponentIssues();
    suggestions.push(...componentIssues);

    // 分析性能退化模式
    const performanceIssues = this.analyzePerformanceIssues();
    suggestions.push(...performanceIssues);

    // 分析安全风险模式
    const securityIssues = this.analyzeSecurityIssues();
    suggestions.push(...securityIssues);

    this.maintenanceSuggestions = suggestions;

    governanceLogger.info('预测性维护建议生成完成', {
      suggestionCount: suggestions.length,
    });

    return suggestions;
  }

  /**
   * 分析组件问题
   */
  private analyzeComponentIssues(): PredictiveMaintenance[] {
    const issues: PredictiveMaintenance[] = [];

    // 实现组件问题分析逻辑
    // 这里可以基于演化失败、回滚等分析组件稳定性

    return issues;
  }

  /**
   * 分析性能问题
   */
  private analyzePerformanceIssues(): PredictiveMaintenance[] {
    const issues: PredictiveMaintenance[] = [];

    // 实现性能问题分析逻辑
    // 这里可以基于性能指标趋势分析

    return issues;
  }

  /**
   * 分析安全问题
   */
  private analyzeSecurityIssues(): PredictiveMaintenance[] {
    const issues: PredictiveMaintenance[] = [];

    // 实现安全问题分析逻辑
    // 这里可以基于安全扫描结果、漏洞趋势等分析

    return issues;
  }

  /**
   * 获取演化日志
   */
  getEvolutionLog(evolutionId: string): EvolutionLogEntry[] {
    return this.evolutionLogs.get(evolutionId) || [];
  }

  /**
   * 获取所有演化日志
   */
  getAllEvolutionLogs(): Map<string, EvolutionLogEntry[]> {
    return new Map(this.evolutionLogs);
  }

  /**
   * 获取演化模式
   */
  getEvolutionPatterns(): EvolutionPattern[] {
    return Array.from(this.patterns.values());
  }

  /**
   * 获取演化趋势
   */
  getEvolutionTrends(): EvolutionTrend[] {
    return [...this.trends];
  }

  /**
   * 获取预测性维护建议
   */
  getPredictiveMaintenance(): PredictiveMaintenance[] {
    return [...this.maintenanceSuggestions];
  }

  /**
   * 搜索演化日志
   */
  searchEvolutionLogs(criteria: {
    evolutionId?: string;
    type?: EvolutionLogType;
    level?: EvolutionLogLevel;
    source?: string;
    startTime?: number;
    endTime?: number;
    message?: string;
  }): EvolutionLogEntry[] {
    let results: EvolutionLogEntry[] = Array.from(this.logEntries.values());

    if (criteria.evolutionId) {
      results = results.filter(entry => entry.evolutionId === criteria.evolutionId);
    }

    if (criteria.type) {
      results = results.filter(entry => entry.type === criteria.type);
    }

    if (criteria.level) {
      results = results.filter(entry => entry.level === criteria.level);
    }

    if (criteria.source) {
      results = results.filter(entry => entry.source === criteria.source);
    }

    if (criteria.startTime) {
      results = results.filter(entry => entry.timestamp >= criteria.startTime);
    }

    if (criteria.endTime) {
      results = results.filter(entry => entry.timestamp <= criteria.endTime);
    }

    if (criteria.message) {
      results = results.filter(entry =>
        entry.message.toLowerCase().includes(criteria.message!.toLowerCase())
      );
    }

    return results.sort((a, b) => b.timestamp - a.timestamp);
  }

  /**
   * 获取系统状态
   */
  getSystemStatus(): {
    totalLogEntries: number;
    totalEvolutions: number;
    patternsCount: number;
    trendsCount: number;
    maintenanceSuggestions: number;
    storageUsage: number;
  } {
    return {
      totalLogEntries: this.logEntries.size,
      totalEvolutions: this.evolutionLogs.size,
      patternsCount: this.patterns.size,
      trendsCount: this.trends.length,
      maintenanceSuggestions: this.maintenanceSuggestions.length,
      storageUsage: this.calculateStorageUsage(),
    };
  }

  /**
   * 计算存储使用量
   */
  private calculateStorageUsage(): number {
    // 简单估算存储使用量（字节）
    let totalSize = 0;

    for (const entry of this.logEntries.values()) {
      totalSize += JSON.stringify(entry).length;
    }

    return totalSize;
  }

  /**
   * 导出演化日志
   */
  exportEvolutionLogs(evolutionId?: string): string {
    const logs = evolutionId
      ? this.getEvolutionLog(evolutionId)
      : Array.from(this.logEntries.values());
    return JSON.stringify(logs, null, 2);
  }

  /**
   * 销毁日志系统
   */
  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }

    governanceLogger.info('治理演化日志系统已销毁');
  }
}

// 全局演化日志系统实例
export const governanceEvolutionLogSystem = new GovernanceEvolutionLogSystem();
