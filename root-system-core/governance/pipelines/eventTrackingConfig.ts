/**
 * 治理平台企业级事件追踪配置
 * 全自动化事件捕获与生命周期管理 - 架构者基座
 */

import { EventType, EventPriority } from '@/modules/eventTracker';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * 企业级事件类型配置
 */
export const enterpriseEventTypes: Record<string, EventType> = {
  // 治理事件
  GOVERNANCE_RULE_UPDATE: {
    id: 'governance_rule_update',
    name: '治理规则更新',
    category: 'governance',
    priority: 'high' as EventPriority,
    retentionDays: 365,
    requiresAck: true,
  },

  SUPPLY_CHAIN_VERIFICATION: {
    id: 'supply_chain_verification',
    name: '供应链验证',
    category: 'security',
    priority: 'critical' as EventPriority,
    retentionDays: 1095,
    requiresAck: true,
  },

  ATTESTATION_GENERATION: {
    id: 'attestation_generation',
    name: '证明生成',
    category: 'compliance',
    priority: 'high' as EventPriority,
    retentionDays: 1825,
    requiresAck: true,
  },

  // 系统事件
  SELF_EVOLUTION_TRIGGER: {
    id: 'self_evolution_trigger',
    name: '自我演化触发',
    category: 'system',
    priority: 'medium' as EventPriority,
    retentionDays: 730,
    requiresAck: false,
  },

  AUTO_HEALING_EXECUTION: {
    id: 'auto_healing_execution',
    name: '自动修复执行',
    category: 'system',
    priority: 'high' as EventPriority,
    retentionDays: 365,
    requiresAck: true,
  },

  // 性能事件
  PERFORMANCE_DEGRADATION: {
    id: 'performance_degradation',
    name: '性能下降',
    category: 'performance',
    priority: 'medium' as EventPriority,
    retentionDays: 90,
    requiresAck: false,
  },

  RESOURCE_EXHAUSTION: {
    id: 'resource_exhaustion',
    name: '资源耗尽',
    category: 'performance',
    priority: 'high' as EventPriority,
    retentionDays: 180,
    requiresAck: true,
  },
};

/**
 * 事件捕获配置
 */
export const eventCaptureConfig = {
  enabled: true,
  batchSize: 100,
  flushIntervalMs: 10000, // 10秒
  maxQueueSize: 10000,
  samplingRate: 1.0, // 100%采样率
  filters: {
    enabled: true,
    excludePatterns: ['debug.*', 'trace.*', 'health_check.*'],
  },
};

/**
 * 事件生命周期配置
 */
export const eventLifecycleConfig = {
  ttl: {
    critical: 604800000, // 7天
    high: 259200000, // 3天
    medium: 86400000, // 1天
    low: 3600000, // 1小时
  },
  archiving: {
    enabled: true,
    archiveAfterMs: 86400000, // 1天后归档
    deleteAfterMs: 2592000000, // 30天后删除
  },
  compression: {
    enabled: true,
    algorithm: 'gzip',
    level: 6,
  },
};

/**
 * 事件关联配置
 */
export const eventCorrelationConfig = {
  enabled: true,
  correlationWindowMs: 300000, // 5分钟关联窗口
  maxCorrelationDepth: 10,
  algorithms: [
    {
      name: 'causal_chain',
      enabled: true,
      confidenceThreshold: 0.8,
    },
    {
      name: 'temporal_proximity',
      enabled: true,
      confidenceThreshold: 0.6,
    },
    {
      name: 'semantic_similarity',
      enabled: true,
      confidenceThreshold: 0.7,
    },
  ],
};

/**
 * 事件分析配置
 */
export const eventAnalyticsConfig = {
  realTimeAnalysis: {
    enabled: true,
    windowSizeMs: 60000, // 1分钟窗口
    aggregationIntervalMs: 5000, // 5秒聚合间隔
  },
  batchAnalysis: {
    enabled: true,
    schedule: '0 2 * * *', // 每天凌晨2点
    retentionDays: 30,
  },
  anomalyDetection: {
    enabled: true,
    algorithms: ['statistical', 'machine_learning'],
    sensitivity: 'medium',
    trainingDataDays: 30,
  },
};

/**
 * 事件存储配置
 */
export const eventStorageConfig = {
  primary: {
    type: 'elasticsearch',
    config: {
      hosts: ['localhost:9200'],
      index: 'governance-events',
      shards: 5,
      replicas: 1,
    },
  },
  secondary: {
    type: 's3',
    config: {
      bucket: 'governance-events-archive',
      region: 'us-east-1',
      prefix: 'events/',
    },
  },
  cache: {
    type: 'redis',
    config: {
      host: 'localhost',
      port: 6379,
      ttl: 3600, // 1小时
    },
  },
};

/**
 * 事件监控配置
 */
export const eventMonitoringConfig = {
  metrics: {
    enabled: true,
    collectionIntervalMs: 30000, // 30秒
    retentionDays: 90,
  },
  alerts: {
    enabled: true,
    thresholds: {
      eventRate: {
        warning: 1000, // 事件/秒
        critical: 5000,
      },
      processingLatency: {
        warning: 100, // 毫秒
        critical: 500,
      },
      queueSize: {
        warning: 5000,
        critical: 10000,
      },
    },
  },
};

/**
 * 多环境事件配置
 */
export const environmentEventConfig = {
  development: {
    captureEnabled: true,
    storage: 'elasticsearch',
    retentionDays: 7,
    analyticsEnabled: false,
  },
  staging: {
    captureEnabled: true,
    storage: 'elasticsearch',
    retentionDays: 30,
    analyticsEnabled: true,
  },
  production: {
    captureEnabled: true,
    storage: 'hybrid',
    retentionDays: 365,
    analyticsEnabled: true,
  },
};

export default {
  eventTypes: enterpriseEventTypes,
  capture: eventCaptureConfig,
  lifecycle: eventLifecycleConfig,
  correlation: eventCorrelationConfig,
  analytics: eventAnalyticsConfig,
  storage: eventStorageConfig,
  monitoring: eventMonitoringConfig,
  environments: environmentEventConfig,
};
