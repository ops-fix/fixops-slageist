/**
 * 治理平台企业级审计配置
 * 全自动化审计系统配置管理 - 架构者基座
 */

import { AuditStorageConfig, AuditPolicy } from '@/modules/auditLog';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * 企业级审计存储配置
 */
export const enterpriseAuditStorageConfig: AuditStorageConfig = {
  type: 'hybrid',
  retentionPolicy: {
    days: 730, // 2年保留期
    autoDelete: true,
    archive: true,
  },
  encryption: {
    enabled: true,
    algorithm: 'AES-256-GCM',
    keyRotationDays: 90,
  },
  compression: {
    enabled: true,
    algorithm: 'gzip',
  },
};

/**
 * 企业级审计策略配置
 */
export const enterpriseAuditPolicies: AuditPolicy[] = [
  {
    id: 'security-governance-audit',
    name: '安全治理审计策略',
    description: '监控所有安全治理相关事件',
    eventTypes: ['security_event', 'access_control'],
    severityThreshold: 'medium',
    retentionDays: 1095, // 3年
    alertOnFailure: true,
    complianceRequirements: ['NIST', 'ISO27001', 'SOC2', 'GDPR'],
    enabled: true,
  },
  {
    id: 'supply-chain-audit',
    name: '供应链完整性审计策略',
    description: '监控供应链验证和证明事件',
    eventTypes: ['data_operation', 'compliance_check'],
    severityThreshold: 'high',
    retentionDays: 1825, // 5年
    alertOnFailure: true,
    complianceRequirements: ['SLSA', 'SPDX', 'ISO27001'],
    enabled: true,
  },
  {
    id: 'evolution-audit',
    name: '系统演化审计策略',
    description: '监控架构演化和自我修复事件',
    eventTypes: ['system_evolution'],
    severityThreshold: 'medium',
    retentionDays: 730,
    alertOnFailure: true,
    complianceRequirements: ['ISO27001'],
    enabled: true,
  },
  {
    id: 'performance-audit',
    name: '性能治理审计策略',
    description: '监控系统性能和资源使用事件',
    eventTypes: ['performance_event'],
    severityThreshold: 'medium',
    retentionDays: 365,
    alertOnFailure: false,
    complianceRequirements: ['SLA'],
    enabled: true,
  },
];

/**
 * 审计系统性能配置
 */
export const auditPerformanceConfig = {
  bufferSize: 5000, // 缓冲区大小
  flushIntervalMs: 30000, // 30秒刷新间隔
  maxBatchSize: 1000, // 最大批处理大小
  retryAttempts: 3, // 重试次数
  retryDelayMs: 5000, // 重试延迟
};

/**
 * 审计告警配置
 */
export const auditAlertConfig = {
  enabled: true,
  channels: ['slack', 'email', 'pagerduty'],
  thresholds: {
    critical: {
      severity: 'critical',
      immediateAlert: true,
      escalationDelay: 0,
    },
    high: {
      severity: 'high',
      immediateAlert: true,
      escalationDelay: 300000, // 5分钟
    },
    medium: {
      severity: 'medium',
      immediateAlert: false,
      escalationDelay: 1800000, // 30分钟
    },
  },
};

/**
 * 多环境审计配置
 */
export const environmentAuditConfig = {
  development: {
    storageType: 'file' as const,
    retentionDays: 30,
    alertOnFailure: false,
    encryptionEnabled: false,
  },
  staging: {
    storageType: 'database' as const,
    retentionDays: 90,
    alertOnFailure: true,
    encryptionEnabled: true,
  },
  production: {
    storageType: 'hybrid' as const,
    retentionDays: 730,
    alertOnFailure: true,
    encryptionEnabled: true,
  },
};

/**
 * 审计合规框架配置
 */
export const complianceFrameworkConfig = {
  nist: {
    enabled: true,
    controls: ['AC-2', 'AU-2', 'AU-3', 'AU-6', 'AU-12'],
    reportingInterval: 30, // 天
  },
  iso27001: {
    enabled: true,
    controls: ['A.12.4', 'A.15.1', 'A.15.2'],
    reportingInterval: 90,
  },
  soc2: {
    enabled: true,
    controls: ['CC6.1', 'CC7.1'],
    reportingInterval: 365,
  },
  gdpr: {
    enabled: true,
    controls: ['Article 30', 'Article 32'],
    reportingInterval: 90,
  },
};

/**
 * 审计系统健康检查配置
 */
export const auditHealthCheckConfig = {
  enabled: true,
  intervalMs: 60000, // 1分钟
  timeoutMs: 30000, // 30秒超时
  checks: {
    storage: {
      enabled: true,
      threshold: 95, // 存储可用性阈值
    },
    performance: {
      enabled: true,
      threshold: 1000, // 事件处理延迟阈值(ms)
    },
    integrity: {
      enabled: true,
      threshold: 99.9, // 数据完整性阈值
    },
  },
};

export default {
  storage: enterpriseAuditStorageConfig,
  policies: enterpriseAuditPolicies,
  performance: auditPerformanceConfig,
  alerts: auditAlertConfig,
  environments: environmentAuditConfig,
  compliance: complianceFrameworkConfig,
  healthChecks: auditHealthCheckConfig,
};
