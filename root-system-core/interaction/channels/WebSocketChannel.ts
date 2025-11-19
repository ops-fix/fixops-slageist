/**
 * 治理平台WebSocket实时通道
 * 双向实时通信与治理事件分发 - 架构者基座第五梯次
 */

import { governanceLogger } from '../logger'; // TODO: Check if this import is used
import { systemMetrics } from '../metrics'; // TODO: Check if this import is used
import { GovernanceEvent, GovernanceEventType } from '../events/governanceEvents';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * WebSocket客户端连接
 */
export interface WebSocketClient {
  id: string;
  socket: any; // WebSocket 实例
  lastActivity: number;
  subscriptions: GovernanceEventType[];
  metadata: Record<string, any>;
  isAlive: boolean;
}

/**
 * WebSocket消息
 */
export interface WebSocketMessage {
  type: string;
  data: any;
  timestamp: number;
  clientId?: string;
}

/**
 * WebSocket通道配置
 */
export interface WebSocketChannelConfig {
  heartbeatInterval: number;
  maxClients: number;
  enableCompression: boolean;
  allowedOrigins: string[];
  messageSizeLimit: number;
}

/**
 * WebSocket实时通道
 */
export class WebSocketChannel {
  private clients: Map<string, WebSocketClient> = new Map();
  private config: WebSocketChannelConfig;
  private heartbeatInterval?: NodeJS.Timeout;

  constructor(config: Partial<WebSocketChannelConfig> = {}) {
    this.config = {
      heartbeatInterval: 30000,
      maxClients: 1000,
      enableCompression: true,
      allowedOrigins: ['*'],
      messageSizeLimit: 1024 * 1024, // 1MB
      ...config,
    };

    this.startHeartbeat();
    governanceLogger.info('WebSocket实时通道已启动');
  }

  /**
   * 注册客户端连接
   */
  registerClient(
    socket: any,
    subscriptions: GovernanceEventType[] = [],
    metadata: Record<string, any> = {}
  ): string {
    const clientId = this.generateClientId();

    const client: WebSocketClient = {
      id: clientId,
      socket,
      lastActivity: Date.now(),
      subscriptions,
      metadata,
      isAlive: true,
    };

    this.clients.set(clientId, client);

    // 设置消息处理器
    this.setupMessageHandlers(client);

    // 发送连接确认消息
    this.sendToClient(clientId, {
      type: 'connection_established',
      data: {
        clientId,
        timestamp: Date.now(),
        subscriptions,
      },
    });

    governanceLogger.info('WebSocket客户端已注册', {
      clientId,
      subscriptionCount: subscriptions.length,
      metadata,
    });

    // 记录指标
    systemMetrics.recordValue('websocket_clients_connected', 1, {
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
        client.socket.close();
      } catch (error) {
        // 忽略连接关闭错误
      }

      this.clients.delete(clientId);

      governanceLogger.info('WebSocket客户端已注销', { clientId });

      // 记录指标
      systemMetrics.recordValue('websocket_clients_disconnected', 1, {
        clientId: clientId.substring(0, 8),
      });

      return true;
    }

    return false;
  }

  /**
   * 设置消息处理器
   */
  private setupMessageHandlers(client: WebSocketClient): void {
    const { socket, id: clientId } = client;

    // 消息处理器
    socket.on('message', (data: any) => {
      try {
        this.handleMessage(clientId, data);
      } catch (error) {
        governanceLogger.error('消息处理失败', {
          clientId,
          error: (error as Error).message,
        });
      }
    });

    // 关闭处理器
    socket.on('close', () => {
      this.unregisterClient(clientId);
    });

    // 错误处理器
    socket.on('error', (error: Error) => {
      governanceLogger.error('WebSocket连接错误', {
        clientId,
        error: error.message,
      });

      this.unregisterClient(clientId);
    });

    // Ping处理器
    socket.on('pong', () => {
      client.isAlive = true;
      client.lastActivity = Date.now();
    });
  }

  /**
   * 处理客户端消息
   */
  private handleMessage(clientId: string, data: any): void {
    const client = this.clients.get(clientId);
    if (!client) return;

    try {
      const message = this.parseMessage(data);
      if (!message) return;

      client.lastActivity = Date.now();

      // 处理不同类型的消息
      switch (message.type) {
        case 'subscribe':
          this.handleSubscribe(clientId, message.data);
          break;
        case 'unsubscribe':
          this.handleUnsubscribe(clientId, message.data);
          break;
        case 'ping':
          this.handlePing(clientId);
          break;
        case 'request_history':
          this.handleRequestHistory(clientId, message.data);
          break;
        default:
          governanceLogger.warn('未知的消息类型', {
            clientId,
            messageType: message.type,
          });
      }

      // 记录指标
      systemMetrics.recordValue('websocket_messages_received', 1, {
        clientId: clientId.substring(0, 8),
        messageType: message.type,
      });
    } catch (error) {
      governanceLogger.error('消息解析失败', {
        clientId,
        error: (error as Error).message,
      });

      // 发送错误响应
      this.sendToClient(clientId, {
        type: 'error',
        data: {
          message: '消息解析失败',
          timestamp: Date.now(),
        },
      });
    }
  }

  /**
   * 处理订阅请求
   */
  private handleSubscribe(clientId: string, data: any): void {
    const client = this.clients.get(clientId);
    if (!client) return;

    const { eventTypes } = data;

    if (Array.isArray(eventTypes)) {
      // 添加新的订阅类型
      for (const eventType of eventTypes) {
        if (!client.subscriptions.includes(eventType)) {
          client.subscriptions.push(eventType);
        }
      }

      governanceLogger.info('客户端订阅已更新', {
        clientId,
        newSubscriptions: eventTypes,
        totalSubscriptions: client.subscriptions.length,
      });

      // 发送确认消息
      this.sendToClient(clientId, {
        type: 'subscribe_ack',
        data: {
          subscribed: eventTypes,
          timestamp: Date.now(),
        },
      });
    }
  }

  /**
   * 处理取消订阅请求
   */
  private handleUnsubscribe(clientId: string, data: any): void {
    const client = this.clients.get(clientId);
    if (!client) return;

    const { eventTypes } = data;

    if (Array.isArray(eventTypes)) {
      // 移除订阅类型
      client.subscriptions = client.subscriptions.filter(
        subscription => !eventTypes.includes(subscription)
      );

      governanceLogger.info('客户端取消订阅', {
        clientId,
        unsubscribed: eventTypes,
        remainingSubscriptions: client.subscriptions.length,
      });

      // 发送确认消息
      this.sendToClient(clientId, {
        type: 'unsubscribe_ack',
        data: {
          unsubscribed: eventTypes,
          timestamp: Date.now(),
        },
      });
    }
  }

  /**
   * 处理Ping请求
   */
  private handlePing(clientId: string): void {
    this.sendToClient(clientId, {
      type: 'pong',
      data: {
        timestamp: Date.now(),
      },
    });
  }

  /**
   * 处理历史请求
   */
  private handleRequestHistory(clientId: string, data: any): void {
    const { limit = 100, eventTypes } = data;

    // 这里可以集成事件历史服务
    // 目前发送空的占位响应
    this.sendToClient(clientId, {
      type: 'history_response',
      data: {
        events: [],
        limit,
        eventTypes,
        timestamp: Date.now(),
      },
    });
  }

  /**
   * 广播治理事件
   */
  broadcastEvent(event: GovernanceEvent): void {
    const message = this.formatEventMessage(event);

    let deliveredCount = 0;

    for (const [clientId, client] of this.clients.entries()) {
      try {
        // 检查客户端订阅
        if (client.subscriptions.length === 0 || client.subscriptions.includes(event.type)) {
          this.sendToClient(clientId, message);
          deliveredCount++;
        }
      } catch (error) {
        governanceLogger.warn('事件广播失败', {
          clientId,
          eventId: event.id,
          error: (error as Error).message,
        });

        // 标记客户端为不活跃
        client.isAlive = false;
      }
    }

    governanceLogger.debug('治理事件已广播', {
      eventId: event.id,
      eventType: event.type,
      deliveredCount,
      totalClients: this.clients.size,
    });

    // 记录指标
    systemMetrics.recordValue('websocket_events_broadcast', 1, {
      eventType: event.type,
      deliveredCount,
      totalClients: this.clients.size,
    });
  }

  /**
   * 发送消息到特定客户端
   */
  sendToClient(clientId: string, message: WebSocketMessage): void {
    const client = this.clients.get(clientId);

    if (!client || !client.isAlive) {
      governanceLogger.warn('客户端不存在或非活跃', { clientId });
      return;
    }

    try {
      client.socket.send(JSON.stringify(message));
      client.lastActivity = Date.now();

      // 记录指标
      systemMetrics.recordValue('websocket_messages_sent', 1, {
        clientId: clientId.substring(0, 8),
        messageType: message.type,
      });
    } catch (error) {
      governanceLogger.error('消息发送失败', {
        clientId,
        error: (error as Error).message,
      });

      // 标记客户端为不活跃
      client.isAlive = false;
    }
  }

  /**
   * 解析消息数据
   */
  private parseMessage(data: any): WebSocketMessage | null {
    try {
      const message = JSON.parse(data.toString());

      if (typeof message === 'object' && message.type && message.timestamp) {
        return message as WebSocketMessage;
      }

      return null;
    } catch (error) {
      throw new Error('消息格式无效');
    }
  }

  /**
   * 格式化事件消息
   */
  private formatEventMessage(event: GovernanceEvent): WebSocketMessage {
    return {
      type: 'governance_event',
      data: {
        id: event.id,
        type: event.type,
        timestamp: event.timestamp,
        source: event.source,
        priority: event.priority,
        metadata: event.metadata || {},
      },
      timestamp: Date.now(),
    };
  }

  /**
   * 生成客户端ID
   */
  private generateClientId(): string {
    return `ws_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 启动心跳
   */
  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      this.sendHeartbeat();
      this.cleanupInactiveClients();
    }, this.config.heartbeatInterval);

    governanceLogger.info('WebSocket心跳监控已启动');
  }

  /**
   * 发送心跳
   */
  private sendHeartbeat(): void {
    const pingMessage = {
      type: 'ping',
      data: {
        timestamp: Date.now(),
        clientCount: this.clients.size,
      },
      timestamp: Date.now(),
    };

    for (const [clientId, client] of this.clients.entries()) {
      if (client.isAlive) {
        try {
          client.socket.ping();
          this.sendToClient(clientId, pingMessage);
        } catch (error) {
          governanceLogger.warn('心跳发送失败', {
            clientId,
            error: (error as Error).message,
          });

          client.isAlive = false;
        }
      }
    }

    governanceLogger.debug('WebSocket心跳已发送', {
      clientCount: this.clients.size,
    });
  }

  /**
   * 清理非活跃客户端
   */
  private cleanupInactiveClients(): void {
    for (const [clientId, client] of this.clients.entries()) {
      if (!client.isAlive) {
        governanceLogger.info('清理非活跃WebSocket客户端', {
          clientId,
          lastActivity: new Date(client.lastActivity).toISOString(),
        });

        this.unregisterClient(clientId);
      }
    }
  }

  /**
   * 获取客户端信息
   */
  getClientInfo(clientId: string): WebSocketClient | null {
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

    for (const client of this.clients.values()) {
      if (client.isAlive) {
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
   * 销毁WebSocket通道
   */
  destroy(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }

    // 关闭所有客户端连接
    for (const clientId of this.clients.keys()) {
      this.unregisterClient(clientId);
    }

    governanceLogger.info('WebSocket实时通道已关闭');
  }
}

// 全局WebSocket通道实例
export const webSocketChannel = new WebSocketChannel();
