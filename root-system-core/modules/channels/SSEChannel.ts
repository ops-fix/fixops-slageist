/**
 * 治理平台服务器发送事件通道
 * 实时事件流传输与治理事件分发 - 架构者基座第五梯次
 */

import { governanceLogger } from '../logger'; // TODO: Check if this import is used
import { systemMetrics } from '../metrics'; // TODO: Check if this import is used
import { GovernanceEvent, GovernanceEventType } from '../events/governanceEvents';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * SSE客户端连接
 */
export interface SSEClient {
  id: string;
  response: any; // Express Response 对象
  lastActivity: number;
  subscriptions: GovernanceEventType[];
  metadata: Record<string, any>;
}

/**
 * SSE通道配置
 */
export interface SSEChannelConfig {
  heartbeatInterval: number;
  maxClients: number;
  eventRetention: number;
  enableCompression: boolean;
  allowedOrigins: string[];
}

/**
 * 服务器发送事件通道
 */
export class SSEChannel {
  private clients: Map<string, SSEClient> = new Map();
  private config: SSEChannelConfig;
  private heartbeatInterval?: NodeJS.Timeout;
  private eventHistory: GovernanceEvent[] = [];

  constructor(config: Partial<SSEClient> = {}) {
    this.config = {
      heartbeatInterval: 30000,
      maxClients: 1000,
      eventRetention: 1000,
      enableCompression: true,
      allowedOrigins: ['*'],
      ...config,
    };

    this.startHeartbeat();
    governanceLogger.info('SSE事件通道已启动');
  }

  /**
   * 注册客户端连接
   */
  registerClient(
    response: any,
    subscriptions: GovernanceEventType[] = [],
    metadata: Record<string, any> = {}
  ): string {
    const clientId = this.generateClientId();

    // 设置SSE响应头
    response.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      'Access-Control-Allow-Origin': this.config.allowedOrigins.join(', '),
      'Access-Control-Allow-Credentials': 'true',
    });

    const client: SSEClient = {
      id: clientId,
      response,
      lastActivity: Date.now(),
      subscriptions,
      metadata,
    };

    this.clients.set(clientId, client);

    // 发送连接确认事件
    this.sendToClient(clientId, {
      type: 'connection_established',
      data: {
        clientId,
        timestamp: Date.now(),
        subscriptions,
      },
    });

    governanceLogger.info('SSE客户端已注册', {
      clientId,
      subscriptionCount: subscriptions.length,
      metadata,
    });

    // 记录指标
    systemMetrics.recordValue('sse_clients_connected', 1, {
      clientId: clientId.substring(0, 8),
    });

    return clientId;
  }

  /**
   * 注销客户端连接
   */
  unregisterClient(clientId: string): boolean {
    const client = this.clients.get(clientId);

    if (client) {
      try {
        client.response.end();
      } catch (error) {
        // 忽略连接关闭错误
      }

      this.clients.delete(clientId);

      governanceLogger.info('SSE客户端已注销', { clientId });

      // 记录指标
      systemMetrics.recordValue('sse_clients_disconnected', 1, {
        clientId: clientId.substring(0, 8),
      });

      return true;
    }

    return false;
  }

  /**
   * 广播治理事件
   */
  broadcastEvent(event: GovernanceEvent): void {
    const eventData = this.formatEventData(event);

    // 添加到事件历史
    this.addToHistory(event);

    let deliveredCount = 0;

    for (const [clientId, client] of this.clients.entries()) {
      try {
        // 检查客户端订阅
        if (client.subscriptions.length === 0 || client.subscriptions.includes(event.type)) {
          this.sendToClient(clientId, eventData);
          deliveredCount++;
        }
      } catch (error) {
        governanceLogger.warn('事件广播失败', {
          clientId,
          eventId: event.id,
          error: (error as Error).message,
        });

        // 移除失效的客户端
        this.unregisterClient(clientId);
      }
    }

    governanceLogger.debug('治理事件已广播', {
      eventId: event.id,
      eventType: event.type,
      deliveredCount,
      totalClients: this.clients.size,
    });

    // 记录指标
    systemMetrics.recordValue('sse_events_broadcast', 1, {
      eventType: event.type,
      deliveredCount,
      totalClients: this.clients.size,
    });
  }

  /**
   * 发送事件到特定客户端
   */
  sendToClient(clientId: string, eventData: any): void {
    const client = this.clients.get(clientId);

    if (!client) {
      governanceLogger.warn('客户端不存在', { clientId });
      return;
    }

    try {
      client.response.write(`data: ${JSON.stringify(eventData)}\n\n`);
      client.lastActivity = Date.now();

      // 记录指标
      systemMetrics.recordValue('sse_events_sent', 1, {
        clientId: clientId.substring(0, 8),
        eventType: eventData.type,
      });
    } catch (error) {
      governanceLogger.error('事件发送失败', {
        clientId,
        error: (error as Error).message,
      });

      // 移除失效的客户端
      this.unregisterClient(clientId);
    }
  }

  /**
   * 更新客户端订阅
   */
  updateSubscriptions(clientId: string, subscriptions: GovernanceEventType[]): boolean {
    const client = this.clients.get(clientId);

    if (client) {
      client.subscriptions = subscriptions;
      client.lastActivity = Date.now();

      governanceLogger.info('客户端订阅已更新', {
        clientId,
        subscriptionCount: subscriptions.length,
      });

      return true;
    }

    return false;
  }

  /**
   * 获取客户端信息
   */
  getClientInfo(clientId: string): SSEClient | null {
    return this.clients.get(clientId) || null;
  }

  /**
   * 获取所有客户端统计
   */
  getClientStats(): {
    totalClients: number;
    activeClients: number;
    subscriptions: Record<string, number>;
  } {
    const subscriptionCount: Record<string, number> = {};
    let activeClients = 0;
    const now = Date.now();

    for (const client of this.clients.values()) {
      // 检查客户端活跃状态（5分钟内）
      if (now - client.lastActivity < 300000) {
        activeClients++;
      }

      // 统计订阅类型
      for (const subscription of client.subscriptions) {
        subscriptionCount[subscription] = (subscriptionCount[subscription] || 0) + 1;
      }
    }

    return {
      totalClients: this.clients.size,
      activeClients,
      subscriptions: subscriptionCount,
    };
  }

  /**
   * 获取事件历史
   */
  getEventHistory(limit: number = 100): GovernanceEvent[] {
    return this.eventHistory.slice(-limit);
  }

  /**
   * 格式化事件数据
   */
  private formatEventData(event: GovernanceEvent): any {
    return {
      id: event.id,
      type: event.type,
      timestamp: event.timestamp,
      source: event.source,
      priority: event.priority,
      data: event.metadata || {},
    };
  }

  /**
   * 添加到事件历史
   */
  private addToHistory(event: GovernanceEvent): void {
    this.eventHistory.push(event);

    // 限制历史记录数量
    if (this.eventHistory.length > this.config.eventRetention) {
      this.eventHistory = this.eventHistory.slice(-this.config.eventRetention);
    }
  }

  /**
   * 生成客户端ID
   */
  private generateClientId(): string {
    return `sse_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 启动心跳
   */
  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      this.sendHeartbeat();
      this.cleanupInactiveClients();
    }, this.config.heartbeatInterval);

    governanceLogger.info('SSE心跳监控已启动');
  }

  /**
   * 发送心跳
   */
  private sendHeartbeat(): void {
    const heartbeatEvent = {
      type: 'heartbeat',
      data: {
        timestamp: Date.now(),
        clientCount: this.clients.size,
      },
    };

    for (const [clientId, client] of this.clients.entries()) {
      try {
        client.response.write(`data: ${JSON.stringify(heartbeatEvent)}\n\n`);
      } catch (error) {
        governanceLogger.warn('心跳发送失败', {
          clientId,
          error: (error as Error).message,
        });

        // 移除失效的客户端
        this.unregisterClient(clientId);
      }
    }

    governanceLogger.debug('SSE心跳已发送', {
      clientCount: this.clients.size,
    });
  }

  /**
   * 清理非活跃客户端
   */
  private cleanupInactiveClients(): void {
    const now = Date.now();
    const inactiveThreshold = 5 * 60 * 1000; // 5分钟

    for (const [clientId, client] of this.clients.entries()) {
      if (now - client.lastActivity > inactiveThreshold) {
        governanceLogger.info('清理非活跃客户端', {
          clientId,
          lastActivity: new Date(client.lastActivity).toISOString(),
        });

        this.unregisterClient(clientId);
      }
    }
  }

  /**
   * 销毁SSE通道
   */
  destroy(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }

    // 关闭所有客户端连接
    for (const clientId of this.clients.keys()) {
      this.unregisterClient(clientId);
    }

    governanceLogger.info('SSE事件通道已关闭');
  }
}

// 全局SSE通道实例
export const sseChannel = new SSEChannel();
