/**
 * 治理提示系统配置
 * 全自动化提示触发、验证与执行配置 - 架构者基座
 */

/**
 * 提示系统配置
 */
export interface PromptSystemConfig {
  enabled: boolean;
  autoTracking: boolean;
  validation: PromptValidationConfig;
  execution: PromptExecutionConfig;
  monitoring: PromptMonitoringConfig;
  retention: PromptRetentionConfig;
}

/**
 * 提示验证配置
 */
export interface PromptValidationConfig {
  enabled: boolean;
  validateConditions: boolean;
  validateContext: boolean;
  validateActions: boolean;
  timeout: number;
  retryAttempts: number;
}

/**
 * 提示执行配置
 */
export interface PromptExecutionConfig {
  enabled: boolean;
  maxConcurrent: number;
  timeout: number;
  retryStrategy: RetryStrategy;
  fallbackActions: FallbackAction[];
}

/**
 * 重试策略
 */
export interface RetryStrategy {
  enabled: boolean;
  maxAttempts: number;
  backoffMultiplier: number;
  maxDelay: number;
}

/**
 * 备用动作
 */
export interface FallbackAction {
  condition: string;
  action: string;
  parameters?: Record<string, any>;
}

/**
 * 提示监控配置
 */
export interface PromptMonitoringConfig {
  enabled: boolean;
  metricsCollection: boolean;
  performanceTracking: boolean;
  userEngagement: boolean;
  alertThresholds: AlertThreshold[];
}

/**
 * 警报阈值
 */
export interface AlertThreshold {
  metric: string;
  threshold: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  actions: string[];
}

/**
 * 提示保留配置
 */
export interface PromptRetentionConfig {
  executionResults: number;
  validationLogs: number;
  performanceMetrics: number;
  userInteractions: number;
  autoCleanup: boolean;
}

/**
 * 默认提示系统配置
 */
export const defaultPromptSystemConfig: PromptSystemConfig = {
  enabled: true,
  autoTracking: true,
  validation: {
    enabled: true,
    validateConditions: true,
    validateContext: true,
    validateActions: true,
    timeout: 30000,
    retryAttempts: 3
  },
  execution: {
    enabled: true,
    maxConcurrent: 10,
    timeout: 60000,
    retryStrategy: {
      enabled: true,
      maxAttempts: 3,
      backoffMultiplier: 2,
      maxDelay: 30000
    },
    fallbackActions: [
      {
        condition: 'navigation_failed',
        action: 'notify',
        parameters: { channel: 'support-team', message: '导航动作执行失败' }
      },
      {
        condition: 'configuration_failed',
        action: 'escalate',
        parameters: { level: 'admin', reason: '配置应用失败' }
      }
    ]
  },
  monitoring: {
    enabled: true,
    metricsCollection: true,
    performanceTracking: true,
    userEngagement: true,
    alertThresholds: [
      {
        metric: 'success_rate',
        threshold: 80,
        severity: 'medium',
        actions: ['notify_team', 'log_issue']
      },
      {
        metric: 'execution_time',
        threshold: 10000,
        severity: 'high',
        actions: ['auto_escalate', 'trigger_review']
      },
      {
        metric: 'user_engagement',
        threshold: 30,
        severity: 'low',
        actions: ['optimize_prompts']
      }
    ]
  },
  retention: {
    executionResults: 90 * 24 * 60 * 60 * 1000, // 90天
    validationLogs: 30 * 24 * 60 * 60 * 1000, // 30天
    performanceMetrics: 180 * 24 * 60 * 60 * 1000, // 180天
    userInteractions: 365 * 24 * 60 * 60 * 1000, // 1年
    autoCleanup: true
  }
};

/**
 * 提示性能基准
 */
export const promptPerformanceBenchmarks = {
  executionTime: {
    excellent: 1000,    // 1秒
    good: 3000,         // 3秒
    acceptable: 5000,   // 5秒
    poor: 10000         // 10秒
  },
  successRate: {
    excellent: 95,      // 95%
    good: 85,           // 85%
    acceptable: 75,     // 75%
    poor: 60            // 60%
  },
  userEngagement: {
    excellent: 80,      // 80%
    good: 60,           // 60%
    acceptable: 40,     // 40%
    poor: 20            // 20%
  }
};

/**
 * 提示类型配置
 */
export const promptTypeConfig = {
  info: {
    priority: 1,
    autoDismiss: 10000, // 10秒
    maxDisplay: 3
  },
  warning: {
    priority: 2,
    autoDismiss: 15000, // 15秒
    maxDisplay: 2
  },
  error: {
    priority: 3,
    autoDismiss: 0,     // 不自动关闭
    maxDisplay: 1
  },
  success: {
    priority: 1,
    autoDismiss: 5000,  // 5秒
    maxDisplay: 3
  },
  tip: {
    priority: 1,
    autoDismiss: 8000,  // 8秒
    maxDisplay: 4
  }
};

/**
 * 动作执行配置
 */
export const actionExecutionConfig = {
  navigate: {
    timeout: 5000,
    retryable: false,
    fallback: 'notify'
  },
  configure: {
    timeout: 10000,
    retryable: true,
    fallback: 'escalate'
  },
  execute: {
    timeout: 15000,
    retryable: true,
    fallback: 'log_and_notify'
  },
  notify: {
    timeout: 3000,
    retryable: true,
    fallback: 'log_only'
  },
  dismiss: {
    timeout: 1000,
    retryable: false,
    fallback: 'force_dismiss'
  }
};

/**
 * 上下文验证规则
 */
export const contextValidationRules = {
  required: ['userId', 'timestamp', 'environment'],
  optional: ['userRole', 'sessionId', 'deviceInfo'],
  validation: {
    userId: /^[a-zA-Z0-9_-]+$/,
    timestamp: (value: any) => !isNaN(new Date(value).getTime()),
    environment: ['development', 'staging', 'production']
  }
};
