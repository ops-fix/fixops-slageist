/**
 * 治理平台自动化日志系统
 * 自我修复日志记录与监控 - 架构者基座
 */

/**
 * 日志级别
 */
export enum LogLevel {
  ERROR = 0,
  WARN = 1,
  INFO = 2,
  DEBUG = 3,
  TRACE = 4
}

/**
 * 日志条目
 */
export interface LogEntry {
  timestamp: number;
  level: LogLevel;
  message: string;
  context: Record<string, any>;
  module: string;
  traceId?: string;
  error?: Error;
  sessionId?: string;
  userId?: string;
}

/**
 * 日志配置
 */
export interface LoggerConfig {
  level: LogLevel;
  enabled: boolean;
  maxBufferSize: number;
  flushInterval: number;
  destinations: LogDestination[];
  format: 'json' | 'text';
  context: Record<string, any>;
  enablePerformanceTracking: boolean;
  enableErrorTracking: boolean;
}

/**
 * 日志目的地
 */
export interface LogDestination {
  type: 'console' | 'file' | 'http' | 'websocket' | 'localStorage';
  enabled: boolean;
  config: any;
}

/**
 * 性能指标
 */
export interface PerformanceMetrics {
  logCount: number;
  errorCount: number;
  bufferSize: number;
  flushCount: number;
  averageFlushTime: number;
  lastFlushTime: number;
}

/**
 * 自动化日志系统
 */
export class GovernanceLogger {
  private config: LoggerConfig;
  private buffer: LogEntry[] = [];
  private flushTimer: NodeJS.Timeout | null = null;
  private isFlushing: boolean = false;
  private metrics: PerformanceMetrics;
  private sessionId: string;
  private currentTraceId: string | null = null;

  constructor(config: Partial<LoggerConfig> = {}) {
    this.config = {
      level: LogLevel.INFO,
      enabled: true,
      maxBufferSize: 1000,
      flushInterval: 5000,
      destinations: [
        {
          type: 'console',
          enabled: true,
          config: {}
        }
      ],
      format: 'json',
      context: {},
      enablePerformanceTracking: true,
      enableErrorTracking: true,
      ...config
    };

    this.metrics = {
      logCount: 0,
      errorCount: 0,
      bufferSize: 0,
      flushCount: 0,
      averageFlushTime: 0,
      lastFlushTime: 0
    };

    this.sessionId = this.generateSessionId();
    this.startAutoFlush();

    // 记录启动日志
    this.info('治理平台日志系统已启动', {
      config: {
        level: LogLevel[this.config.level],
        bufferSize: this.config.maxBufferSize,
        flushInterval: this.config.flushInterval
      }
    });
  }

  /**
   * 生成会话ID
   */
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 生成追踪ID
   */
  private generateTraceId(): string {
    return `trace_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 开始追踪
   */
  startTrace(operation: string): string {
    this.currentTraceId = this.generateTraceId();
    
    this.info(`开始追踪操作: ${operation}`, {
      operation,
      traceId: this.currentTraceId
    });

    return this.currentTraceId;
  }

  /**
   * 结束追踪
   */
  endTrace(operation: string, success: boolean = true): void {
    if (this.currentTraceId) {
      this.info(`结束追踪操作: ${operation}`, {
        operation,
        traceId: this.currentTraceId,
        success
      });
      this.currentTraceId = null;
    }
  }

  /**
   * 错误日志
   */
  error(message: string, context: Record<string, any> = {}, error?: Error): void {
    this.log(LogLevel.ERROR, message, context, error);
    this.metrics.errorCount++;
  }

  /**
   * 警告日志
   */
  warn(message: string, context: Record<string, any> = {}): void {
    this.log(LogLevel.WARN, message, context);
  }

  /**
   * 信息日志
   */
  info(message: string, context: Record<string, any> = {}): void {
    this.log(LogLevel.INFO, message, context);
  }

  /**
   * 调试日志
   */
  debug(message: string, context: Record<string, any> = {}): void {
    this.log(LogLevel.DEBUG, message, context);
  }

  /**
   * 跟踪日志
   */
  trace(message: string, context: Record<string, any> = {}): void {
    this.log(LogLevel.TRACE, message, context);
  }

  /**
   * 性能日志
   */
  performance(operation: string, duration: number, context: Record<string, any> = {}): void {
    this.info(`性能指标: ${operation}`, {
      ...context,
      operation,
      duration,
      performance: true
    });
  }

  /**
   * 核心日志方法
   */
  private log(level: LogLevel, message: string, context: Record<string, any> = {}, error?: Error): void {
    if (!this.config.enabled || level > this.config.level) {
      return;
    }

    const entry: LogEntry = {
      timestamp: Date.now(),
      level,
      message,
      context: { 
        ...this.config.context, 
        sessionId: this.sessionId,
        ...context 
      },
      module: this.getCallerModule(),
      traceId: this.currentTraceId,
      sessionId: this.sessionId,
      error
    };

    this.buffer.push(entry);
    this.metrics.logCount++;
    this.metrics.bufferSize = this.buffer.length;

    // 检查缓冲区大小
    if (this.buffer.length >= this.config.maxBufferSize) {
      this.flush().catch(console.error);
    }
  }

  /**
   * 获取调用者模块
   */
  private getCallerModule(): string {
    const error = new Error();
    const stack = error.stack?.split('\n') || [];
    
    // 查找调用日志的模块
    for (let i = 3; i < stack.length; i++) {
      const line = stack[i].trim();
      const match = line.match(/at (.+) \(?.+[\\/]([^\\/]+)\.(ts|tsx|js|jsx):/);
      if (match) {
        return match[2];
      }
    }
    
    return 'unknown';
  }

  /**
   * 启动自动刷新
   */
  private startAutoFlush(): void {
    if (this.config.flushInterval > 0) {
      this.flushTimer = setInterval(() => {
        this.flush().catch(console.error);
      }, this.config.flushInterval);
    }
  }

  /**
   * 刷新日志缓冲区
   */
  async flush(): Promise<void> {
    if (this.isFlushing || this.buffer.length === 0) {
      return;
    }

    this.isFlushing = true;
    const startTime = Date.now();

    try {
      const entries = [...this.buffer];
      this.buffer = [];

      // 并行发送到所有启用的目的地
      const flushPromises = this.config.destinations
        .filter(destination => destination.enabled)
        .map(destination => this.sendToDestination(entries, destination));

      await Promise.allSettled(flushPromises);

      const flushTime = Date.now() - startTime;
      this.metrics.flushCount++;
      this.metrics.lastFlushTime = flushTime;
      
      // 更新平均刷新时间
      this.metrics.averageFlushTime = 
        (this.metrics.averageFlushTime * (this.metrics.flushCount - 1) + flushTime) / this.metrics.flushCount;

      // 记录性能指标
      if (this.config.enablePerformanceTracking) {
        this.debug('日志刷新完成', {
          entriesCount: entries.length,
          flushTime,
          averageFlushTime: this.metrics.averageFlushTime
        });
      }

    } catch (error) {
      this.metrics.errorCount++;
      // eslint-disable-next-line no-console$'
'      console.error('Log flush failed:', error);
    } finally {
      this.isFlushing = false;
    }
  }

  /**
   * 发送到日志目的地
   */
  private async sendToDestination(entries: LogEntry[], destination: LogDestination): Promise<void> {
    try {
      switch (destination.type) {
        case 'console':
          this.sendToConsole(entries);
          break;
        case 'file':
          await this.sendToFile(entries, destination.config);
          break;
        case 'http':
          await this.sendToHttp(entries, destination.config);
          break;
        case 'websocket':
          await this.sendToWebSocket(entries, destination.config);
          break;
        case 'localStorage':
          await this.sendToLocalStorage(entries, destination.config);
          break;
      }
    } catch (error) {
      this.metrics.errorCount++;
      // eslint-disable-next-line no-console$'
'      console.error(`Log destination ${destination.type} failed:`, error);
    }
  }

  /**
   * 发送到控制台
   */
  private sendToConsole(entries: LogEntry[]): void {
    for (const entry of entries) {
      const formatted = this.formatEntry(entry);
      const consoleMethod = this.getConsoleMethod(entry.level);
      consoleMethod(formatted);
    }
  }

  /**
   * 发送到文件
   */
  private async sendToFile(entries: LogEntry[], config: any): Promise<void> {
    // 文件日志实现 - 在浏览器环境中使用下载方式
    const formattedEntries = entries.map(entry => this.formatEntry(entry)).join('\n');
    
    // 创建Blob并下载（仅用于调试目的）
    if (config.download) {
      const blob = new Blob([formattedEntries], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `logs_${Date.now()}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    }
  }

  /**
   * 发送到HTTP端点
   */
  private async sendToHttp(entries: LogEntry[], config: any): Promise<void> {
    try {
      await fetch(config.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...config.headers
        },
        body: JSON.stringify({ 
          entries,
          sessionId: this.sessionId,
          timestamp: Date.now()
        })
      });
    } catch (error) {
      throw new Error(`HTTP log destination failed: ${error}`);
    }
  }

  /**
   * 发送到WebSocket
   */
  private async sendToWebSocket(entries: LogEntry[], config: any): Promise<void> {
    // WebSocket日志实现
    // 这里可以实现WebSocket发送逻辑
    // eslint-disable-next-line no-console$'
'    console.log('WebSocket logging:', entries);
  }

  /**
   * 发送到本地存储
   */
  private async sendToLocalStorage(entries: LogEntry[], config: any): Promise<void> {
    const storageKey = config.key || 'governance-logs';
    const maxEntries = config.maxEntries || 1000;
    
    try {
      const existingLogs = JSON.parse(localStorage.getItem(storageKey) || '[]');
      const newLogs = entries.map(entry => this.formatEntry(entry));
      
      const allLogs = [...existingLogs, ...newLogs];
      
      // 限制日志数量
      if (allLogs.length > maxEntries) {
        allLogs.splice(0, allLogs.length - maxEntries);
      }
      
      localStorage.setItem(storageKey, JSON.stringify(allLogs));
    } catch (error) {
      throw new Error(`LocalStorage log destination failed: ${error}`);
    }
  }

  /**
   * 格式化日志条目
   */
  private formatEntry(entry: LogEntry): string {
    if (this.config.format === 'json') {
      return JSON.stringify(entry);
    } else {
      const levelName = LogLevel[entry.level];
      const timestamp = new Date(entry.timestamp).toISOString();
      const contextStr = Object.keys(entry.context).length > 0 
        ? ` ${JSON.stringify(entry.context)}` 
        : '';
      return `[${timestamp}] [${levelName}] [${entry.module}] ${entry.message}${contextStr}`;
    }
  }

  /**
   * 获取控制台方法
   */
  private getConsoleMethod(level: LogLevel): (...args: any[]) => void {
    switch (level) {
      case LogLevel.ERROR:
        return console.error;
      case LogLevel.WARN:
        return console.warn;
      case LogLevel.INFO:
        return console.info;
      case LogLevel.DEBUG:
      case LogLevel.TRACE:
        return console.debug;
      default:
        return console.log;
    }
  }

  /**
   * 获取性能指标
   */
  getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  /**
   * 获取会话ID
   */
  getSessionId(): string {
    return this.sessionId;
  }

  /**
   * 更新配置
   */
  updateConfig(newConfig: Partial<LoggerConfig>): void {
    this.config = { ...this.config, ...newConfig };
    
    // 重启自动刷新
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
    }
    this.startAutoFlush();

    this.info('日志配置已更新', {
      newConfig: {
        level: LogLevel[this.config.level],
        bufferSize: this.config.maxBufferSize,
        flushInterval: this.config.flushInterval
      }
    });
  }

  /**
   * 紧急日志（绕过缓冲区）
   */
  emergency(message: string, context: Record<string, any> = {}): void {
    const entry: LogEntry = {
      timestamp: Date.now(),
      level: LogLevel.ERROR,
      message: `[紧急] ${message}`,
      context: { 
        ...this.config.context, 
        sessionId: this.sessionId,
        emergency: true,
        ...context 
      },
      module: this.getCallerModule(),
      sessionId: this.sessionId
    };

    // 立即发送到所有目的地
    for (const destination of this.config.destinations) {
      if (destination.enabled) {
        this.sendToDestination([entry], destination).catch(console.error);
      }
    }
  }

  /**
   * 关闭日志系统
   */
  shutdown(): void {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }
    
    // 刷新剩余日志
    this.flush().catch(console.error);
    
    this.info('治理平台日志系统已关闭');
  }
}

// 全局日志实例
export const governanceLogger = new GovernanceLogger();

/**
 * 日志装饰器
 */
export function Logged(level: LogLevel = LogLevel.INFO, context: Record<string, any> = {}) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;
    
    descriptor.value = function (...args: any[]) {
      const className = target.constructor.name;
      
      governanceLogger.log(level, `调用方法: ${className}.${propertyName}`, {
        ...context,
        className,
        methodName: propertyName,
        arguments: args
      });

      try {
        const result = method.apply(this, args);
        
        // 处理Promise
        if (result instanceof Promise) {
          return result
            .then((value) => {
              governanceLogger.log(level, `方法完成: ${className}.${propertyName}`, {
                ...context,
                className,
                methodName: propertyName,
                result: value
              });
              return value;
            })
            .catch((error) => {
              governanceLogger.error(`方法失败: ${className}.${propertyName}`, {
                ...context,
                className,
                methodName: propertyName,
                error: error.message
              }, error);
              throw error;
            });
        }
        
        governanceLogger.log(level, `方法完成: ${className}.${propertyName}`, {
          ...context,
          className,
          methodName: propertyName,
          result
        });
        
        return result;
      } catch (error) {
        governanceLogger.error(`方法失败: ${className}.${propertyName}`, {
          ...context,
          className,
          methodName: propertyName,
          error: (error as Error).message
        }, error as Error);
        throw error;
      }
    };
    
    return descriptor;
  };
}

/**
 * 性能监控装饰器
 */
export function PerformanceMonitor(operationName?: string) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;
    
    descriptor.value = function (...args: any[]) {
      const startTime = Date.now();
      const operation = operationName || `${target.constructor.name}.${propertyName}`;
      const traceId = governanceLogger.startTrace(operation);
      
      try {
        const result = method.apply(this, args);
        
        if (result instanceof Promise) {
          return result
            .then((value) => {
              const duration = Date.now() - startTime;
              governanceLogger.endTrace(operation, true);
              governanceLogger.performance(operation, duration, {
                traceId,
                result: value
              });
              return value;
            })
            .catch((error) => {
              const duration = Date.now() - startTime;
              governanceLogger.endTrace(operation, false);
              governanceLogger.performance(operation, duration, {
                traceId,
                error: error.message
              });
              throw error;
            });
        }
        
        const duration = Date.now() - startTime;
        governanceLogger.endTrace(operation, true);
        governanceLogger.performance(operation, duration, {
          traceId,
          result
        });
        
        return result;
      } catch (error) {
        const duration = Date.now() - startTime;
        governanceLogger.endTrace(operation, false);
        governanceLogger.performance(operation, duration, {
          traceId,
          error: (error as Error).message
        });
        throw error;
      }
    };
    
    return descriptor;
  };
}