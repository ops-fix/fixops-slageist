/**
 * 平台级治理通道接口定义
 * 抽象化的治理通信通道，支持多种协议和传输方式
 */

// 通道事件类型
export interface ChannelEvent {
  type: string;
  payload: any;
  timestamp: number;
  metadata?: Record<string, any>;
}

// 通道配置接口
export interface ChannelConfig {
  id: string;
  name: string;
  type: 'rest' | 'websocket' | 'sse' | 'grpc' | 'message-queue';
  endpoint: string;
  timeout: number;
  retryAttempts: number;
  headers?: Record<string, string>;
  authentication?: AuthenticationConfig;
  reconnect?: ReconnectConfig;
  qualityOfService?: QualityOfService;
}

export interface AuthenticationConfig {
  type: 'none' | 'bearer' | 'api-key' | 'oauth2' | 'custom';
  token?: string;
  apiKey?: string;
  clientId?: string;
  clientSecret?: string;
  customAuth?: () => Promise<string>;
}

export interface ReconnectConfig {
  enabled: boolean;
  maxAttempts: number;
  initialDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
}

export interface QualityOfService {
  priority: 'low' | 'normal' | 'high' | 'critical';
  delivery: 'at-most-once' | 'at-least-once' | 'exactly-once';
  persistence: boolean;
}

// 通道状态
export interface ChannelState {
  status: 'connecting' | 'connected' | 'disconnected' | 'error' | 'reconnecting';
  lastActivity: number;
  error?: Error;
  metrics: ChannelMetrics;
}

export interface ChannelMetrics {
  messagesSent: number;
  messagesReceived: number;
  errors: number;
  latency: number;
  throughput: number;
}

// 消息接口
export interface ChannelMessage {
  id: string;
  type: string;
  payload: any;
  metadata: {
    timestamp: number;
    correlationId?: string;
    replyTo?: string;
    ttl?: number;
    priority?: number;
  };
}

// 响应接口
export interface ChannelResponse {
  success: boolean;
  data?: any;
  error?: string;
  metadata: {
    responseTime: number;
    messageId: string;
    timestamp: number;
  };
}

// 抽象治理通道接口
export interface GovernanceChannel {
  // 通道标识
  readonly id: string;
  readonly name: string;
  readonly type: string;
  
  // 生命周期管理
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  reconnect(): Promise<void>;
  
  // 消息传输
  send(message: ChannelMessage): Promise<ChannelResponse>;
  request(message: ChannelMessage, timeout?: number): Promise<ChannelResponse>;
  subscribe(eventType: string, callback: (event: ChannelEvent) => void): void;
  unsubscribe(eventType: string, callback: (event: ChannelEvent) => void): void;
  
  // 状态管理
  getState(): ChannelState;
  isConnected(): boolean;
  
  // 事件监听
  on(event: 'connect' | 'disconnect' | 'error' | 'message', callback: (data?: any) => void): void;
  off(event: 'connect' | 'disconnect' | 'error' | 'message', callback: (data?: any) => void): void;
  
  // 健康检查
  healthCheck(): Promise<boolean>;
  
  // 指标收集
  getMetrics(): ChannelMetrics;
  resetMetrics(): void;
}

// 通道工厂接口
export interface ChannelFactory {
  createChannel(config: ChannelConfig): GovernanceChannel;
  supports(type: string): boolean;
}

// 通道注册表
export class ChannelRegistry {
  private static instance: ChannelRegistry;
  private factories: Map<string, ChannelFactory> = new Map();
  private channels: Map<string, GovernanceChannel> = new Map();

  private constructor() {}

  static getInstance(): ChannelRegistry {
    if (!ChannelRegistry.instance) {
      ChannelRegistry.instance = new ChannelRegistry();
    }
    return ChannelRegistry.instance;
  }

  // 注册通道工厂
  registerFactory(type: string, factory: ChannelFactory): void {
    this.factories.set(type, factory);
  }

  // 创建通道
  createChannel(config: ChannelConfig): GovernanceChannel {
    const factory = this.factories.get(config.type);
    if (!factory) {
      throw new Error(`不支持的通道类型: ${config.type}`);
    }

    const channel = factory.createChannel(config);
    this.channels.set(config.id, channel);
    return channel;
  }

  // 获取通道
  getChannel(id: string): GovernanceChannel | undefined {
    return this.channels.get(id);
  }

  // 移除通道
  removeChannel(id: string): boolean {
    const channel = this.channels.get(id);
    if (channel) {
      channel.disconnect().catch(console.error);
      return this.channels.delete(id);
    }
    return false;
  }

  // 获取所有通道
  getAllChannels(): GovernanceChannel[] {
    return Array.from(this.channels.values());
  }

  // 按类型获取通道
  getChannelsByType(type: string): GovernanceChannel[] {
    return this.getAllChannels().filter(channel => channel.type === type);
  }

  // 健康检查所有通道
  async healthCheckAll(): Promise<Map<string, boolean>> {
    const results = new Map<string, boolean>();
    
    for (const [id, channel] of this.channels) {
      try {
        const healthy = await channel.healthCheck();
        results.set(id, healthy);
      } catch (error) {
        results.set(id, false);
      }
    }
    
    return results;
  }
}

// 通道事件总线
export class ChannelEventBus {
  private static instance: ChannelEventBus;
  private listeners: Map<string, Set<(event: ChannelEvent) => void>> = new Map();

  private constructor() {}

  static getInstance(): ChannelEventBus {
    if (!ChannelEventBus.instance) {
      ChannelEventBus.instance = new ChannelEventBus();
    }
    return ChannelEventBus.instance;
  }

  // 发布事件
  publish(event: ChannelEvent): void {
    const listeners = this.listeners.get(event.type);
    if (listeners) {
      listeners.forEach(listener => {
        try {
          listener(event);
        } catch (error) {
          // eslint-disable-next-line no-console$'
'          console.error(`事件监听器执行错误: ${event.type}`, error);
        }
      });
    }
  }

  // 订阅事件
  subscribe(eventType: string, callback: (event: ChannelEvent) => void): void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    this.listeners.get(eventType)!.add(callback);
  }

  // 取消订阅
  unsubscribe(eventType: string, callback: (event: ChannelEvent) => void): void {
    const listeners = this.listeners.get(eventType);
    if (listeners) {
      listeners.delete(callback);
      if (listeners.size === 0) {
        this.listeners.delete(eventType);
      }
    }
  }

  // 清除所有监听器
  clear(): void {
    this.listeners.clear();
  }
}

// 通道管理器
export class ChannelManager {
  private registry: ChannelRegistry;
  private eventBus: ChannelEventBus;

  constructor() {
    this.registry = ChannelRegistry.getInstance();
    this.eventBus = ChannelEventBus.getInstance();
  }

  // 初始化通道
  async initializeChannel(config: ChannelConfig): Promise<GovernanceChannel> {
    const channel = this.registry.createChannel(config);
    
    // 设置事件转发
    channel.on('message', (event: ChannelEvent) => {
      this.eventBus.publish(event);
    });

    channel.on('error', (error: Error) => {
      this.eventBus.publish({
        type: 'channel.error',
        payload: { channelId: config.id, error },
        timestamp: Date.now()
      });
    });

    // 连接通道
    await channel.connect();
    
    return channel;
  }

  // 发送消息到特定通道
  async sendToChannel(channelId: string, message: ChannelMessage): Promise<ChannelResponse> {
    const channel = this.registry.getChannel(channelId);
    if (!channel) {
      throw new Error(`通道不存在: ${channelId}`);
    }
    return await channel.send(message);
  }

  // 广播消息到所有通道
  async broadcast(message: ChannelMessage): Promise<Map<string, ChannelResponse>> {
    const results = new Map<string, ChannelResponse>();
    const channels = this.registry.getAllChannels();

    for (const channel of channels) {
      if (channel.isConnected()) {
        try {
          const response = await channel.send(message);
          results.set(channel.id, response);
        } catch (error) {
          results.set(channel.id, {
            success: false,
            error: error instanceof Error ? error.message : String(error),
            metadata: {
              responseTime: 0,
              messageId: message.id,
              timestamp: Date.now()
            }
          });
        }
      }
    }

    return results;
  }

  // 获取通道状态报告
  getChannelStatusReport(): Array<{ id: string; state: ChannelState }> {
    return this.registry.getAllChannels().map(channel => ({
      id: channel.id,
      state: channel.getState()
    }));
  }

  // 关闭所有通道
  async shutdown(): Promise<void> {
    const channels = this.registry.getAllChannels();
    await Promise.allSettled(
      channels.map(channel => channel.disconnect())
    );
  }
}

// 全局通道管理器实例
export const channelManager = new ChannelManager();

// React Hook for using channels
import { useEffect, useRef, useState } from 'react';  // TODO: Check if this import is used
  // TODO: Check if this import is used
export const useChannel = (channelId: string) => {
  const [channel, setChannel] = useState<GovernanceChannel | null>(null);
  const [state, setState] = useState<ChannelState | null>(null);

  useEffect(() => {
    const foundChannel = ChannelRegistry.getInstance().getChannel(channelId);
    setChannel(foundChannel || null);
    setState(foundChannel ? foundChannel.getState() : null);
  }, [channelId]);

  useEffect(() => {
    if (!channel) return;

    const handleStateChange = () => {
      setState(channel.getState());
    };

    channel.on('connect', handleStateChange);
    channel.on('disconnect', handleStateChange);
    channel.on('error', handleStateChange);

    return () => {
      channel.off('connect', handleStateChange);
      channel.off('disconnect', handleStateChange);
      channel.off('error', handleStateChange);
    };
  }, [channel]);

  return { channel, state };
};

export const useChannelEvent = (eventType: string, callback: (event: ChannelEvent) => void) => {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    const eventBus = ChannelEventBus.getInstance();
    const wrappedCallback = (event: ChannelEvent) => callbackRef.current(event);
    
    eventBus.subscribe(eventType, wrappedCallback);
    
    return () => {
      eventBus.unsubscribe(eventType, wrappedCallback);
    };
  }, [eventType]);
};