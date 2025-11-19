/**
 * 治理平台企业级事件审计配置
 * 全自动化事件完整性验证与合规检查 - 架构者基座
 */

import { EventDispatchRule } from '@/modules/eventAudit';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * 企业级事件分发验证规则
 */
export const enterpriseEventDispatchRules: EventDispatchRule[] = [
  {
    id: 'critical-governance-events',
    name: '关键治理事件分发验证',
    eventTypes: ['security_incident', 'compliance_violation', 'supply_chain_breach'],
    requiredChannels: ['websocket', 'sse', 'audit-log', 'alert-system'],
    timeoutMs: 5000,
    retryAttempts: 5,
    healthThreshold: 95,
    autoHealing: true,
    escalationRules: [
      {
        condition: 'delivery_failure_rate > 10%',
        actions: ['escalate_to_security_team', 'enable_fallback_channels'],
        severity: 'high',
      },
      {
        condition: 'critical_channel_offline',
        actions: ['immediate_alert', 'manual_intervention'],
        severity: 'critical',
      },
    ],
    enabled: true,
  },
  {
    id: 'operational-events',
    name: '运营事件分发验证',
    eventTypes: ['performance_metrics', 'health_check', 'configuration_change'],
    requiredChannels: ['sse', 'metrics', 'operational-dashboard'],
    timeoutMs: 10000,
    retryAttempts: 3,
    healthThreshold: 90,
    autoHealing: true,
    escalationRules: [
      {
        condition: 'delivery_failure_rate > 20%',
        actions: ['retry_delivery', 'notify_operations'],
        severity: 'medium',
      },
    ],
    enabled: true,
  },
  {
    id: 'development-events',
    name: '开发事件分发验证',
    eventTypes: ['debug', 'trace', 'development'],
    requiredChannels: ['console', 'development-log'],
    timeoutMs: 15000,
    retryAttempts: 2,
    healthThreshold: 80,
    autoHealing: false,
    escalationRules: [],
    enabled: true,
  },
];

/**
 * 事件完整性验证配置
 */
export const eventIntegrityConfig = {
  signatureVerification: {
    enabled: true,
    algorithm: 'RS256',
    keyRotationDays: 90,
    requiredFor: ['critical', 'high'],
  },
  checksumValidation: {
    enabled: true,
    algorithm: 'sha256',
    validateOnReceive: true,
    validateOnProcess: true,
  },
  timestampValidation: {
    enabled: true,
    maxClockSkewMs: 30000, // 30秒时钟偏差
    futureToleranceMs: 5000, // 5秒未来容忍
  },
  schemaValidation: {
    enabled: true,
    strict: true,
    validateAll: true,
  },
};

/**
 * 事件合规检查配置
 */
export const eventComplianceConfig = {
  frameworks: {
    nist: {
      enabled: true,
      controls: ['AU-3', 'AU-6', 'AU-12'],
      reporting: {
        enabled: true,
        intervalDays: 30,
      },
    },
    iso27001: {
      enabled: true,
      controls: ['A.12.4', 'A.15.1'],
      reporting: {
        enabled: true,
        intervalDays: 90,
      },
    },
    gdpr: {
      enabled: true,
      controls: ['Article 30', 'Article 32'],
      reporting: {
        enabled: true,
        intervalDays: 90,
      },
    },
  },
  dataRetention: {
    enabled: true,
    policies: [
      {
        eventType: 'security_incident',
        retentionDays: 1095, // 3年
      },
      {
        eventType: 'compliance_violation',
        retentionDays: 1825, // 5年
      },
      {
        eventType: 'performance_metrics',
        retentionDays: 365, // 1年
      },
    ],
  },
};

/**
 * 事件证据链配置
 */
export const eventEvidenceChainConfig = {
  enabled: true,
  components: {
    cryptographic: {
      enabled: true,
      algorithms: ['sha256', 'rsa'],
      keyManagement: 'centralized',
    },
    temporal: {
      enabled: true,
      precision: 'millisecond',
      synchronization: 'ntp',
    },
    procedural: {
      enabled: true,
      workflowTracking: true,
      approvalChains: true,
    },
  },
  storage: {
    primary: 'blockchain',
    secondary: 'immutable_storage',
    backup: 'distributed_file_system',
  },
};

/**
 * 事件防篡改配置
 */
export const eventTamperProtectionConfig = {
  enabled: true,
  mechanisms: [
    {
      type: 'digital_signature',
      algorithm: 'RS256',
      keyStrength: 2048,
    },
    {
      type: 'hash_chain',
      algorithm: 'sha256',
      blockSize: 1000,
    },
    {
      type: 'timestamp_authority',
      provider: 'rfc3161',
      refreshInterval: 3600000, // 1小时
    },
  ],
  monitoring: {
    enabled: true,
    detectionAlgorithms: ['statistical_anomaly', 'pattern_matching'],
    alertThreshold: 0.95, // 95%置信度
  },
};

/**
 * 事件审计报告配置
 */
export const eventAuditReportConfig = {
  realTimeReports: {
    enabled: true,
    intervals: ['5m', '1h', '1d'],
    retention: 30, // 天
  },
  scheduledReports: {
    enabled: true,
    schedules: [
      {
        name: 'daily_compliance',
        cron: '0 6 * * *', // 每天6点
        recipients: ['compliance-team@company.com'],
      },
      {
        name: 'weekly_security',
        cron: '0 9 * * 1', // 每周一9点
        recipients: ['security-team@company.com'],
      },
      {
        name: 'monthly_governance',
        cron: '0 10 1 * *', // 每月1号10点
        recipients: ['governance-board@company.com'],
      },
    ],
  },
  adHocReports: {
    enabled: true,
    maxRetentionDays: 90,
    accessControl: {
      enabled: true,
      roles: ['admin', 'auditor', 'compliance-officer'],
    },
  },
};

/**
 * 事件审计性能配置
 */
export const eventAuditPerformanceConfig = {
  processing: {
    maxConcurrent: 100,
    batchSize: 500,
    timeoutMs: 30000,
  },
  storage: {
    compression: {
      enabled: true,
      algorithm: 'gzip',
      level: 6,
    },
    indexing: {
      enabled: true,
      fields: ['timestamp', 'eventType', 'severity', 'source'],
    },
  },
  caching: {
    enabled: true,
    ttl: 3600000, // 1小时
    maxSize: 10000,
  },
};

/**
 * 多环境事件审计配置
 */
export const environmentEventAuditConfig = {
  development: {
    integrityVerification: true,
    complianceChecks: false,
    evidenceChaining: false,
    tamperProtection: false,
  },
  staging: {
    integrityVerification: true,
    complianceChecks: true,
    evidenceChaining: true,
    tamperProtection: true,
  },
  production: {
    integrityVerification: true,
    complianceChecks: true,
    evidenceChaining: true,
    tamperProtection: true,
  },
};

export default {
  dispatchRules: enterpriseEventDispatchRules,
  integrity: eventIntegrityConfig,
  compliance: eventComplianceConfig,
  evidenceChain: eventEvidenceChainConfig,
  tamperProtection: eventTamperProtectionConfig,
  reporting: eventAuditReportConfig,
  performance: eventAuditPerformanceConfig,
  environments: environmentEventAuditConfig,
};
