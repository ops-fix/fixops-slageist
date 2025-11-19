/**
 * 監控儀表板後端 API
 * 提供治理平台狀態、指標、事件的 REST API
 */

import { governanceLogger } from '../../observability/governanceLogger'; // TODO: Check if this import is used
import { systemMetrics } from '../../observability/metricsCollector'; // TODO: Check if this import is used
import { globalEventBus } from '../../governance/pipelines/eventBus'; // TODO: Check if this import is used
import { governanceTrigger } from '../../governance/triggers/governanceTrigger'; // TODO: Check if this import is used
import { githubWebhookListener } from './webhookListener';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * 儀表板數據摘要
 */
export interface DashboardSummary {
  status: 'healthy' | 'warning' | 'critical';
  timestamp: number;
  governance: {
    totalEvents: number;
    pendingEvents: number;
    executionHistory: number;
    lastExecutionTime?: number;
  };
  github: {
    totalWebhooks: number;
    processedWebhooks: number;
    failedWebhooks: number;
    governanceTriggered: number;
    averageDuration: number;
  };
  eventBus: {
    totalEventsProcessed: number;
    eventsInQueue: number;
    activeHandlers: number;
    errorRate: number;
    throughput: number;
  };
  metrics: {
    [key: string]: number;
  };
}

/**
 * 事件歷史記錄
 */
export interface EventHistoryItem {
  id: string;
  type: string;
  source: string;
  timestamp: number;
  status: 'success' | 'failure' | 'pending';
  duration?: number;
  details?: any;
}

/**
 * 治理執行詳情
 */
export interface GovernanceExecutionDetail {
  eventId: string;
  type: string;
  severity: string;
  status: string;
  startTime: number;
  endTime: number;
  duration: number;
  actions: Array<{
    action: string;
    status: string;
    message: string;
    timestamp: number;
    duration: number;
  }>;
  metrics: {
    conflictsDetected: number;
    conflictsResolved: number;
    transformationsApplied: number;
    validationsPassed: number;
    validationsFailed: number;
  };
}

/**
 * 實時統計數據
 */
export interface RealtimeStats {
  timestamp: number;
  activeProcesses: number;
  queuedEvents: number;
  processingRate: number; // 事件/秒
  errorRate: number; // 百分比
  averageLatency: number; // 毫秒
  systemHealth: 'healthy' | 'degraded' | 'down';
}

/**
 * 監控儀表板 API 類
 */
export class DashboardAPI {
  /**
   * 獲取儀表板摘要
   */
  async getSummary(): Promise<DashboardSummary> {
    governanceLogger.debug('獲取儀表板摘要');

    const governanceHistory = governanceTrigger.getExecutionHistory();
    const lastExecution = governanceHistory[governanceHistory.length - 1];

    const pendingEvents = governanceTrigger.getPendingEvents();
    const eventBusStats = globalEventBus.getStats();
    const githubStats = githubWebhookListener.getStats();

    const summary: DashboardSummary = {
      status: this.determineSystemStatus(eventBusStats, githubStats),
      timestamp: Date.now(),
      governance: {
        totalEvents: governanceHistory.length,
        pendingEvents: pendingEvents.length,
        executionHistory: governanceHistory.length,
        lastExecutionTime: lastExecution?.endTime,
      },
      github: {
        totalWebhooks: githubStats.totalEvents,
        processedWebhooks: githubStats.processedEvents,
        failedWebhooks: githubStats.failedEvents,
        governanceTriggered: githubStats.governanceTriggered,
        averageDuration: githubStats.averageDuration,
      },
      eventBus: eventBusStats,
      metrics: this.collectMetrics(),
    };

    return summary;
  }

  /**
   * 獲取事件歷史
   */
  async getEventHistory(limit: number = 50): Promise<EventHistoryItem[]> {
    governanceLogger.debug('獲取事件歷史', { limit });

    const governanceHistory = governanceTrigger.getExecutionHistory(limit);
    const eventTraces = globalEventBus.getAllEventTraces().slice(-limit);

    const history: EventHistoryItem[] = [];

    // 添加治理事件
    for (const execution of governanceHistory) {
      history.push({
        id: execution.eventId,
        type: 'governance',
        source: 'governance-trigger',
        timestamp: execution.startTime,
        status: execution.overallStatus === 'success' ? 'success' : 'failure',
        duration: execution.duration,
        details: {
          actions: execution.actions.length,
          metrics: execution.metrics,
        },
      });
    }

    // 添加事件總線事件
    for (const trace of eventTraces) {
      const hasFailures = trace.handlerResults.some(r => !r.success);
      history.push({
        id: trace.eventId,
        type: trace.eventType,
        source: trace.source,
        timestamp: trace.timestamp,
        status: hasFailures ? 'failure' : 'success',
        duration: trace.totalDuration,
        details: {
          handlers: trace.handlerResults.length,
          successCount: trace.handlerResults.filter(r => r.success).length,
        },
      });
    }

    // 按時間戳排序
    history.sort((a, b) => b.timestamp - a.timestamp);

    return history.slice(0, limit);
  }

  /**
   * 獲取治理執行詳情
   */
  async getGovernanceExecutionDetail(eventId: string): Promise<GovernanceExecutionDetail | null> {
    governanceLogger.debug('獲取治理執行詳情', { eventId });

    const history = governanceTrigger.getExecutionHistory();
    const execution = history.find(e => e.eventId === eventId);

    if (!execution) {
      return null;
    }

    return {
      eventId: execution.eventId,
      type: 'governance',
      severity: 'unknown',
      status: execution.overallStatus,
      startTime: execution.startTime,
      endTime: execution.endTime,
      duration: execution.duration,
      actions: execution.actions,
      metrics: execution.metrics,
    };
  }

  /**
   * 獲取實時統計
   */
  async getRealtimeStats(): Promise<RealtimeStats> {
    governanceLogger.debug('獲取實時統計');

    const eventBusStats = globalEventBus.getStats();
    const pendingEvents = governanceTrigger.getPendingEvents();

    const stats: RealtimeStats = {
      timestamp: Date.now(),
      activeProcesses: eventBusStats.activeHandlers,
      queuedEvents: eventBusStats.eventsInQueue + pendingEvents.length,
      processingRate: eventBusStats.throughput,
      errorRate: eventBusStats.errorRate * 100,
      averageLatency: eventBusStats.averageProcessingTime,
      systemHealth: this.calculateSystemHealth(eventBusStats),
    };

    return stats;
  }

  /**
   * 獲取 GitHub Webhook 統計
   */
  async getGitHubWebhookStats(): Promise<any> {
    governanceLogger.debug('獲取 GitHub Webhook 統計');

    const stats = githubWebhookListener.getStats();
    const history = githubWebhookListener.getEventHistory(100);

    return {
      ...stats,
      recentEvents: history.slice(0, 10).map(event => ({
        id: event.eventId,
        processed: event.processed,
        governanceTriggered: event.governanceTriggered,
        actions: event.actions,
        duration: event.duration,
        error: event.error,
      })),
    };
  }

  /**
   * 獲取系統健康狀態
   */
  async getSystemHealth(): Promise<{
    status: 'healthy' | 'degraded' | 'down';
    components: Array<{
      name: string;
      status: 'up' | 'down' | 'degraded';
      lastCheck: number;
      message?: string;
    }>;
  }> {
    governanceLogger.debug('獲取系統健康狀態');

    const eventBusStats = globalEventBus.getStats();

    const components = [
      {
        name: 'Event Bus',
        status: eventBusStats.errorRate < 0.1 ? 'up' : ('degraded' as const),
        lastCheck: Date.now(),
        message: `錯誤率: ${(eventBusStats.errorRate * 100).toFixed(2)}%`,
      },
      {
        name: 'Governance Trigger',
        status: 'up' as const,
        lastCheck: Date.now(),
        message: '運行正常',
      },
      {
        name: 'GitHub Integration',
        status: 'up' as const,
        lastCheck: Date.now(),
        message: '運行正常',
      },
    ];

    const overallStatus = components.some(c => c.status === 'down')
      ? 'down'
      : components.some(c => c.status === 'degraded')
        ? 'degraded'
        : 'healthy';

    return {
      status: overallStatus,
      components,
    };
  }

  /**
   * 獲取指標數據
   */
  async getMetrics(metricName?: string): Promise<any> {
    governanceLogger.debug('獲取指標數據', { metricName });

    const allMetrics = this.collectMetrics();

    if (metricName) {
      return {
        name: metricName,
        value: allMetrics[metricName] || 0,
        timestamp: Date.now(),
      };
    }

    return {
      metrics: Object.entries(allMetrics).map(([name, value]) => ({
        name,
        value,
        timestamp: Date.now(),
      })),
    };
  }

  /**
   * 觸發手動治理檢查
   */
  async triggerManualGovernanceCheck(params: {
    type: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    resource: string;
    autoRepair: boolean;
  }): Promise<{ eventId: string; status: string }> {
    governanceLogger.info('觸發手動治理檢查', params);

    try {
      const eventId = await governanceTrigger.triggerGovernanceEvent({
        type: params.type as any,
        severity: params.severity,
        source: 'manual-dashboard',
        resource: params.resource,
        details: {
          triggeredBy: 'dashboard-api',
          timestamp: Date.now(),
        },
        autoRepair: params.autoRepair,
      });

      return {
        eventId,
        status: 'triggered',
      };
    } catch (error) {
      governanceLogger.error('觸發手動治理檢查失敗', {
        error: (error as Error).message,
      });
      throw error;
    }
  }

  /**
   * 確定系統狀態
   */
  private determineSystemStatus(
    eventBusStats: any,
    githubStats: any
  ): 'healthy' | 'warning' | 'critical' {
    // 錯誤率超過 20% 視為關鍵
    if (eventBusStats.errorRate > 0.2) {
      return 'critical';
    }

    // 錯誤率超過 5% 視為警告
    if (eventBusStats.errorRate > 0.05) {
      return 'warning';
    }

    // GitHub webhook 失敗率超過 10% 視為警告
    if (githubStats.totalEvents > 0 && githubStats.failedEvents / githubStats.totalEvents > 0.1) {
      return 'warning';
    }

    return 'healthy';
  }

  /**
   * 計算系統健康度
   */
  private calculateSystemHealth(eventBusStats: any): 'healthy' | 'degraded' | 'down' {
    if (eventBusStats.errorRate > 0.5) {
      return 'down';
    }

    if (eventBusStats.errorRate > 0.1) {
      return 'degraded';
    }

    return 'healthy';
  }

  /**
   * 收集指標
   */
  private collectMetrics(): { [key: string]: number } {
    // 實際實現應該從 systemMetrics 收集
    // 這裡返回模擬數據
    return {
      governance_events_total: 0,
      github_webhooks_total: 0,
      event_bus_throughput: 0,
      error_rate: 0,
    };
  }
}

// 全局實例
export const dashboardAPI = new DashboardAPI();
