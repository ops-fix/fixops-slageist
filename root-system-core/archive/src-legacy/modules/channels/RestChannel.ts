/**
 * REST 通道实现
 * 基于 HTTP/REST 协议的治理通信通道
 */

import { 
  GovernanceChannel, 
  ChannelConfig, 
  ChannelState, 
  ChannelMetrics, 
  ChannelMessage, 
  ChannelResponse,
  ChannelEvent
} from '../GovernanceChannel';

export class RestChannel implements GovernanceChannel {
  public readonly id: string;
  public readonly name: string;
  public readonly type = 'rest';
  
  private config: ChannelConfig;
  private state: ChannelState;
  private metrics: ChannelMetrics;
  private eventListeners: Map<string, Set<(data?: any) => void>> = new Map();
  private abortController: AbortController | null = null;
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private reconnectAttempts = 0;

  constructor(config: ChannelConfig) {
    this.id = config.id;
    this.name = config.name;
    this.config = config;
    
    this.metrics = {
      messagesSent: 0,
      messagesReceived: 0,
      errors: 0,
      latency: 0,
      throughput: 0
    };
    
    this.state = {
      status: 'disconnected',
      lastActivity: 0,
      metrics: { ...this.metrics }
    };
  }

  async connect(): Promise<void> {
    if (this.state.status === 'connected') {
      return;
    }

    this.updateState({ status: 'connecting' });
    
    try {
      // REST 通道的连接测试
      await this.healthCheck();
      this.updateState({ status: 'connected' });
      this.reconnectAttempts = 0;
      
      this.emit('connect');
      // eslint-disable-next-line no-console$'
'      console.log(`REST 通道 ${this.id} 连接成功`);
    } catch (error) {
      this.updateState({ 
        status: 'error', 
        error: error instanceof Error ? error : new Error(String(error))
      });
      this.metrics.errors++;
      
      this.emit('error', error);
      
      // 自动重连
      if (this.config.reconnect?.enabled) {
        this.scheduleReconnect();
      }
      
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    this.cancelReconnect();
    
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    
    this.updateState({ status: 'disconnected' });
    this.emit('disconnect');
  }

  async reconnect(): Promise<void> {
    await this.disconnect();
    await this.connect();
  }

  async send(message: ChannelMessage): Promise<ChannelResponse> {
    if (!this.isConnected()) {
      throw new Error('通道未连接');
    }

    const startTime = Date.now();
    this.abortController = new AbortController();

    try {
      const response = await fetch(this.config.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...this.config.headers,
          ...this.getAuthHeaders()
        },
        body: JSON.stringify(message),
        signal: this.abortController.signal
      });

      const responseTime = Date.now() - startTime;
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      this.metrics.messagesSent++;
      this.metrics.latency = (this.metrics.latency * (this.metrics.messagesSent - 1) + responseTime) / this.metrics.messagesSent;
      this.updateState({ lastActivity: Date.now() });

      const channelResponse: ChannelResponse = {
        success: true,
        data,
        metadata: {
          responseTime,
          messageId: message.id,
          timestamp: Date.now()
        }
      };

      // 发布接收到的消息事件
      this.emit('message', {
        type: 'message.received',
        payload: channelResponse,
        timestamp: Date.now()
      });

      return channelResponse;

    } catch (error) {
      this.metrics.errors++;
      this.updateState({ 
        error: error instanceof Error ? error : new Error(String(error))
      });

      throw error;
    } finally {
      this.abortController = null;
    }
  }

  async request(message: ChannelMessage, timeout: number = this.config.timeout): Promise<ChannelResponse> {
    return Promise.race([
      this.send(message),
      new Promise<ChannelResponse>((_, reject) => 
        setTimeout(() => reject(new Error('请求超时')), timeout)
      )
    ]);
  }

  subscribe(eventType: string, callback: (event: ChannelEvent) => void): void {
    // REST 通道通常不支持服务端推送的订阅
    // 这里可以实现长轮询或 Webhook 机制
    // eslint-disable-next-line no-console$'
'    console.warn(`REST 通道不支持服务端事件订阅: ${eventType}`);
  }

  unsubscribe(eventType: string, callback: (event: ChannelEvent) => void): void {
    // REST 通道无服务端订阅需要取消
  }

  getState(): ChannelState {
    return { ...this.state, metrics: { ...this.metrics } };
  }

  isConnected(): boolean {
    return this.state.status === 'connected';
  }

  on(event: 'connect' | 'disconnect' | 'error' | 'message', callback: (data?: any) => void): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, new Set());
    }
    this.eventListeners.get(event)!.add(callback);
  }

  off(event: 'connect' | 'disconnect' | 'error' | 'message', callback: (data?: any) => void): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.delete(callback);
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      // 测试环境的健康检查端点
      const healthEndpoint = this.config.endpoint.includes('test') 
        ? `${this.config.endpoint}/test-health`
        : `${this.config.endpoint}/health`;
        
      const response = await fetch(healthEndpoint, {
        method: 'GET',
        headers: this.getAuthHeaders(),
        signal: AbortSignal.timeout(5000)
      });
      
      return response.ok;
    } catch (error) {
      return false;
    }
  }

  getMetrics(): ChannelMetrics {
    return { ...this.metrics };
  }

  resetMetrics(): void {
    this.metrics = {
      messagesSent: 0,
      messagesReceived: 0,
      errors: 0,
      latency: 0,
      throughput: 0
    };
  }

  private getAuthHeaders(): Record<string, string> {
    const auth = this.config.authentication;
    if (!auth) return {};

    switch (auth.type) {
      case 'bearer':
        return { 'Authorization': `Bearer ${auth.token}` };
      case 'api-key':
        return { 'X-API-Key': auth.apiKey || '' };
      case 'oauth2':
        return { 'Authorization': `Bearer ${auth.token}` };
      case 'custom':
        // 自定义认证需要在外部处理
        return {};
      default:
        return {};
    }
  }

  private updateState(updates: Partial<ChannelState>): void {
    this.state = {
      ...this.state,
      ...updates,
      metrics: { ...this.metrics }
    };
  }

  private emit(event: string, data?: any): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.forEach(listener => {
        try {
          listener(data);
        } catch (error) {
          // eslint-disable-next-line no-console$'
'          console.error(`事件监听器错误: ${event}`, error);
        }
      });
    }
  }

  private scheduleReconnect(): void {
    if (!this.config.reconnect?.enabled) return;
    if (this.reconnectAttempts >= this.config.reconnect.maxAttempts) return;

    this.cancelReconnect();

    const delay = Math.min(
      this.config.reconnect.initialDelay * Math.pow(this.config.reconnect.backoffMultiplier, this.reconnectAttempts),
      this.config.reconnect.maxDelay
    );

    this.reconnectTimeout = setTimeout(() => {
      this.reconnect().catch(console.error);
    }, delay);

    this.reconnectAttempts++;
    // eslint-disable-next-line no-console$'
'    console.log(`计划在 ${delay}ms 后重连 REST 通道 ${this.id}`);
  }

  private cancelReconnect(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
  }
}

// REST 通道工厂
export class RestChannelFactory {
  createChannel(config: ChannelConfig): GovernanceChannel {
    return new RestChannel(config);
  }

  supports(type: string): boolean {
    return type === 'rest';
  }
}

// 注册到全局通道注册表
import { ChannelRegistry } from '../GovernanceChannel';  // TODO: Check if this import is used
  // TODO: Check if this import is used
// 自动注册 REST 通道工厂
const registry = ChannelRegistry.getInstance();
registry.registerFactory('rest', new RestChannelFactory());