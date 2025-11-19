/**
 * 治理平台配置回退系统
 * 自动配置恢复与回退管理 - 架构者基座
 */

import { governanceLogger } from './logger'; // TODO: Check if this import is used
import { systemMetrics } from './metrics';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * 回退配置接口
 */
export interface FallbackConfig {
  id: string;
  moduleName: string;
  configType: 'primary' | 'fallback' | 'emergency';
  configData: Record<string, any>;
  version: string;
  checksum: string;
  createdAt: number;
  updatedAt: number;
  priority: number;
  conditions: {
    maxAge?: number;
    healthCheck?: boolean;
    dependencyCheck?: string[];
  };
}

/**
 * 配置状态
 */
export interface ConfigState {
  isActive: boolean;
  lastVerified: number;
  healthStatus: 'healthy' | 'degraded' | 'failed';
  errorCount: number;
  fallbackTriggered: boolean;
}

/**
 * 配置回退管理器
 */
export class FallbackConfigManager {
  private configs: Map<string, FallbackConfig[]> = new Map();
  private configStates: Map<string, ConfigState> = new Map();
  private healthCheckInterval?: NodeJS.Timeout;
  private readonly defaultConfigs: Record<string, FallbackConfig> = {};

  constructor() {
    this.initializeDefaultConfigs();
    this.startHealthMonitoring();
  }

  /**
   * 初始化默认配置
   */
  private initializeDefaultConfigs(): void {
    // 治理通道默认配置
    this.defaultConfigs['governance-channel'] = {
      id: 'gov-channel-default',
      moduleName: 'governance-channel',
      configType: 'emergency',
      configData: {
        endpoints: ['http://localhost:8080/api/v1'],
        timeout: 30000,
        retryAttempts: 3,
        circuitBreaker: {
          enabled: true,
          failureThreshold: 5,
          resetTimeout: 60000,
        },
      },
      version: '1.0.0',
      checksum: this.generateChecksum('governance-channel-default'),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      priority: 1,
      conditions: {
        maxAge: 86400000, // 24小时
        healthCheck: true,
        dependencyCheck: ['network', 'authentication'],
      },
    };

    // 认证模块默认配置
    this.defaultConfigs['auth-module'] = {
      id: 'auth-module-default',
      moduleName: 'auth-module',
      configType: 'emergency',
      configData: {
        providers: ['local', 'jwt'],
        sessionTimeout: 3600000,
        tokenRefresh: true,
        fallbackAuth: true,
      },
      version: '1.0.0',
      checksum: this.generateChecksum('auth-module-default'),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      priority: 1,
      conditions: {
        maxAge: 86400000,
        healthCheck: true,
      },
    };

    // 数据存储默认配置
    this.defaultConfigs['data-storage'] = {
      id: 'storage-default',
      moduleName: 'data-storage',
      configType: 'emergency',
      configData: {
        storageType: 'localStorage',
        backupInterval: 300000,
        encryption: true,
        compression: false,
      },
      version: '1.0.0',
      checksum: this.generateChecksum('storage-default'),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      priority: 2,
      conditions: {
        maxAge: 86400000,
        healthCheck: true,
      },
    };

    governanceLogger.info('默认回退配置初始化完成', {
      configCount: Object.keys(this.defaultConfigs).length,
    });
  }

  /**
   * 生成配置校验和
   */
  private generateChecksum(configId: string): string {
    return Buffer.from(configId + Date.now().toString())
      .toString('base64')
      .slice(0, 32);
  }

  /**
   * 注册配置
   */
  registerConfig(config: FallbackConfig): void {
    const { moduleName } = config;

    if (!this.configs.has(moduleName)) {
      this.configs.set(moduleName, []);
    }

    const moduleConfigs = this.configs.get(moduleName)!;

    // 检查是否已存在相同ID的配置
    const existingIndex = moduleConfigs.findIndex(c => c.id === config.id);
    if (existingIndex >= 0) {
      moduleConfigs[existingIndex] = config;
    } else {
      moduleConfigs.push(config);
    }

    // 按优先级排序
    moduleConfigs.sort((a, b) => a.priority - b.priority);

    // 初始化配置状态
    if (!this.configStates.has(moduleName)) {
      this.configStates.set(moduleName, {
        isActive: true,
        lastVerified: Date.now(),
        healthStatus: 'healthy',
        errorCount: 0,
        fallbackTriggered: false,
      });
    }

    governanceLogger.info(`配置已注册: ${moduleName} - ${config.id}`, {
      module: moduleName,
      configId: config.id,
      configType: config.configType,
      priority: config.priority,
    });
  }

  /**
   * 获取回退配置
   */
  getFallbackConfig(moduleName: string): FallbackConfig | null {
    const moduleConfigs = this.configs.get(moduleName);

    if (!moduleConfigs || moduleConfigs.length === 0) {
      // 返回默认配置
      const defaultConfig = this.defaultConfigs[moduleName];
      if (defaultConfig) {
        governanceLogger.info(`使用默认回退配置: ${moduleName}`, {
          module: moduleName,
          configId: defaultConfig.id,
        });
        return defaultConfig;
      }
      return null;
    }

    // 获取最高优先级的可用配置
    for (const config of moduleConfigs) {
      if (this.isConfigValid(config)) {
        governanceLogger.debug(`使用回退配置: ${moduleName} - ${config.id}`, {
          module: moduleName,
          configId: config.id,
          configType: config.configType,
        });
        return config;
      }
    }

    governanceLogger.warn(`没有可用的有效配置: ${moduleName}`, {
      module: moduleName,
      availableConfigs: moduleConfigs.length,
    });

    return null;
  }

  /**
   * 检查配置有效性
   */
  private isConfigValid(config: FallbackConfig): boolean {
    const { conditions, createdAt } = config;
    const now = Date.now();

    // 检查配置年龄
    if (conditions.maxAge && now - createdAt > conditions.maxAge) {
      governanceLogger.debug(`配置已过期: ${config.id}`, {
        configId: config.id,
        age: now - createdAt,
        maxAge: conditions.maxAge,
      });
      return false;
    }

    // 检查健康状态
    const configState = this.configStates.get(config.moduleName);
    if (conditions.healthCheck && configState && configState.healthStatus === 'failed') {
      governanceLogger.debug(`配置健康检查失败: ${config.id}`, {
        configId: config.id,
        healthStatus: configState.healthStatus,
      });
      return false;
    }

    return true;
  }

  /**
   * 触发配置回退
   */
  triggerFallback(moduleName: string, reason: string): FallbackConfig | null {
    const configState = this.configStates.get(moduleName);

    if (configState) {
      configState.fallbackTriggered = true;
      configState.errorCount++;

      // 记录回退指标
      systemMetrics.recordConfigFallback(moduleName, reason);
    }

    governanceLogger.warn(`触发配置回退: ${moduleName}`, {
      module: moduleName,
      reason: reason,
      errorCount: configState?.errorCount || 0,
    });

    return this.getFallbackConfig(moduleName);
  }

  /**
   * 恢复主配置
   */
  restorePrimaryConfig(moduleName: string): boolean {
    const configState = this.configStates.get(moduleName);

    if (configState) {
      configState.fallbackTriggered = false;
      configState.healthStatus = 'healthy';
      configState.lastVerified = Date.now();

      governanceLogger.info(`恢复主配置: ${moduleName}`, {
        module: moduleName,
      });

      // 记录恢复指标
      systemMetrics.recordConfigRestore(moduleName);

      return true;
    }

    return false;
  }

  /**
   * 更新配置健康状态
   */
  updateConfigHealth(moduleName: string, healthStatus: 'healthy' | 'degraded' | 'failed'): void {
    const configState = this.configStates.get(moduleName);

    if (configState) {
      const previousStatus = configState.healthStatus;
      configState.healthStatus = healthStatus;
      configState.lastVerified = Date.now();

      if (previousStatus !== healthStatus) {
        governanceLogger.info(`配置健康状态更新: ${moduleName}`, {
          module: moduleName,
          previousStatus,
          newStatus: healthStatus,
        });

        // 记录健康状态变更指标
        systemMetrics.recordConfigHealthChange(moduleName, healthStatus);
      }
    }
  }

  /**
   * 启动健康监控
   */
  private startHealthMonitoring(): void {
    this.healthCheckInterval = setInterval(() => {
      this.performHealthChecks();
    }, 30000); // 每30秒检查一次

    governanceLogger.info('配置健康监控已启动');
  }

  /**
   * 执行健康检查
   */
  private performHealthChecks(): void {
    for (const [moduleName, configs] of this.configs.entries()) {
      let healthyConfigs = 0;

      for (const config of configs) {
        if (this.isConfigValid(config)) {
          healthyConfigs++;
        }
      }

      const healthStatus = healthyConfigs > 0 ? 'healthy' : 'degraded';
      this.updateConfigHealth(moduleName, healthStatus);
    }
  }

  /**
   * 获取配置状态
   */
  getConfigState(moduleName: string): ConfigState | null {
    return this.configStates.get(moduleName) || null;
  }

  /**
   * 获取所有配置状态
   */
  getAllConfigStates(): Record<string, ConfigState> {
    const states: Record<string, ConfigState> = {};

    for (const [moduleName, state] of this.configStates.entries()) {
      states[moduleName] = state;
    }

    return states;
  }

  /**
   * 清理过期配置
   */
  cleanupExpiredConfigs(): number {
    let cleanedCount = 0;
    const now = Date.now();

    for (const [moduleName, configs] of this.configs.entries()) {
      const validConfigs = configs.filter(config => this.isConfigValid(config));

      if (validConfigs.length < configs.length) {
        cleanedCount += configs.length - validConfigs.length;
        this.configs.set(moduleName, validConfigs);
      }
    }

    if (cleanedCount > 0) {
      governanceLogger.info(`清理过期配置完成`, {
        cleanedCount: cleanedCount,
      });
    }

    return cleanedCount;
  }

  /**
   * 销毁管理器
   */
  destroy(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }

    governanceLogger.info('配置回退管理器已销毁');
  }
}

/**
 * 全局配置回退管理器实例
 */
export const fallbackConfigManager = new FallbackConfigManager();

/**
 * 配置回退钩子
 */
export function useFallbackConfig(moduleName: string) {
  const [currentConfig, setCurrentConfig] = React.useState<FallbackConfig | null>(null);
  const [configState, setConfigState] = React.useState<ConfigState | null>(null);

  React.useEffect(() => {
    const config = fallbackConfigManager.getFallbackConfig(moduleName);
    const state = fallbackConfigManager.getConfigState(moduleName);

    setCurrentConfig(config);
    setConfigState(state);
  }, [moduleName]);

  const triggerFallback = React.useCallback(
    (reason: string) => {
      const config = fallbackConfigManager.triggerFallback(moduleName, reason);
      setCurrentConfig(config);
    },
    [moduleName]
  );

  const restorePrimary = React.useCallback(() => {
    const success = fallbackConfigManager.restorePrimaryConfig(moduleName);
    if (success) {
      const config = fallbackConfigManager.getFallbackConfig(moduleName);
      setCurrentConfig(config);
    }
    return success;
  }, [moduleName]);

  return {
    currentConfig,
    configState,
    triggerFallback,
    restorePrimary,
  };
}
