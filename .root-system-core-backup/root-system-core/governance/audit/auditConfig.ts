/**
 * 治理平台企业级治理审计集成配置
 * 全自动化治理系统集成与监控 - 架构者基座
 */

/**
 * 治理系统集成配置
 */
export const governanceSystemIntegrationConfig = {
  modules: {
    audit: {
      enabled: true,
      endpoint: '/api/v1/audit',
      timeout: 30000,
      retryAttempts: 3,
    },
    eventTracking: {
      enabled: true,
      endpoint: '/api/v1/events',
      batchSize: 100,
      flushInterval: 10000,
    },
    versionDiff: {
      enabled: true,
      endpoint: '/api/v1/version-diff',
      analysisDepth: 'comprehensive',
    },
    policyOverride: {
      enabled: true,
      endpoint: '/api/v1/policy-override',
      approvalRequired: true,
    },
    evolutionLog: {
      enabled: true,
      endpoint: '/api/v1/evolution',
      retention: 730,
    },
  },
  dependencies: {
    database: {
      type: 'postgresql',
      connection: {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432'),
        database: 'governance_audit',
        username: process.env.DB_USERNAME,
        password: process.env.DB_PASSWORD,
      },
      pool: {
        min: 2,
        max: 20,
        acquireTimeout: 60000,
        idleTimeout: 300000,
      },
    },
    cache: {
      type: 'redis',
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
        password: process.env.REDIS_PASSWORD,
      },
      ttl: 3600,
    },
    messageQueue: {
      type: 'rabbitmq',
      connection: {
        host: process.env.MQ_HOST || 'localhost',
        port: parseInt(process.env.MQ_PORT || '5672'),
        username: process.env.MQ_USERNAME,
        password: process.env.MQ_PASSWORD,
      },
      queues: ['audit_events', 'version_changes', 'policy_violations', 'system_alerts'],
    },
  },
};

/**
 * 治理审计健康检查配置
 */
export const governanceHealthCheckConfig = {
  system: {
    enabled: true,
    interval: 60000, // 1分钟
    timeout: 30000,
    checks: [
      {
        name: 'database_connectivity',
        type: 'connectivity',
        endpoint: 'database',
        threshold: 1000, // 1秒响应时间
      },
      {
        name: 'cache_availability',
        type: 'availability',
        endpoint: 'cache',
        threshold: 0.99, // 99%可用性
      },
      {
        name: 'message_queue_health',
        type: 'throughput',
        endpoint: 'message_queue',
        threshold: 1000, // 1000消息/秒
      },
    ],
  },
  modules: {
    enabled: true,
    interval: 30000, // 30秒
    checks: [
      {
        module: 'audit',
        metrics: ['throughput', 'latency', 'error_rate'],
        thresholds: {
          throughput: 1000, // 事件/秒
          latency: 100, // 毫秒
          error_rate: 0.01, // 1%
        },
      },
      {
        module: 'event_tracking',
        metrics: ['capture_rate', 'processing_latency', 'queue_size'],
        thresholds: {
          capture_rate: 0.99, // 99%
          processing_latency: 50, // 毫秒
          queue_size: 5000,
        },
      },
      {
        module: 'version_diff',
        metrics: ['analysis_time', 'accuracy', 'coverage'],
        thresholds: {
          analysis_time: 30000, // 30秒
          accuracy: 0.95, // 95%
          coverage: 0.98, // 98%
        },
      },
    ],
  },
};

/**
 * 治理审计性能配置
 */
export const governancePerformanceConfig = {
  optimization: {
    enabled: true,
    strategies: [
      {
        type: 'caching',
        enabled: true,
        ttl: 3600,
        maxSize: 10000,
      },
      {
        type: 'batching',
        enabled: true,
        batchSize: 100,
        flushInterval: 10000,
      },
      {
        type: 'compression',
        enabled: true,
        algorithm: 'gzip',
        level: 6,
      },
    ],
  },
  monitoring: {
    enabled: true,
    metrics: [
      {
        name: 'request_throughput',
        type: 'counter',
        aggregation: 'sum',
        interval: 60000,
      },
      {
        name: 'processing_latency',
        type: 'histogram',
        aggregation: 'percentile',
        percentiles: [50, 95, 99],
      },
      {
        name: 'error_rate',
        type: 'gauge',
        aggregation: 'average',
        interval: 30000,
      },
    ],
    alerts: {
      enabled: true,
      thresholds: {
        critical: {
          error_rate: 0.05, // 5%
          latency: 5000, // 5秒
          throughput: 0.5, // 50%下降
        },
        warning: {
          error_rate: 0.01, // 1%
          latency: 1000, // 1秒
          throughput: 0.8, // 20%下降
        },
      },
    },
  },
};

/**
 * 治理审计安全配置
 */
export const governanceSecurityConfig = {
  authentication: {
    enabled: true,
    providers: [
      {
        type: 'jwt',
        issuer: 'governance-platform',
        audience: 'audit-system',
        algorithm: 'RS256',
      },
      {
        type: 'api_key',
        rotation: 90, // 天
        prefix: 'gov_audit_',
      },
    ],
  },
  authorization: {
    enabled: true,
    rbac: {
      roles: [
        {
          name: 'audit_admin',
          permissions: ['read', 'write', 'delete', 'export'],
        },
        {
          name: 'audit_analyst',
          permissions: ['read', 'export'],
        },
        {
          name: 'audit_viewer',
          permissions: ['read'],
        },
      ],
    },
    abac: {
      enabled: true,
      policies: [
        {
          effect: 'allow',
          action: 'read',
          resource: 'audit_logs',
          condition: {
            department: ['security', 'compliance', 'audit'],
          },
        },
      ],
    },
  },
  encryption: {
    enabled: true,
    atRest: {
      algorithm: 'AES-256-GCM',
      keyRotation: 90, // 天
    },
    inTransit: {
      protocol: 'TLS 1.3',
      ciphers: ['ECDHE-RSA-AES128-GCM-SHA256'],
    },
  },
};

/**
 * 治理审计合规配置
 */
export const governanceComplianceConfig = {
  frameworks: {
    soc2: {
      enabled: true,
      controls: [
        {
          id: 'CC6.1',
          name: '逻辑访问安全',
          requirements: ['access_control', 'authentication', 'authorization'],
        },
        {
          id: 'CC7.1',
          name: '系统操作',
          requirements: ['monitoring', 'alerting', 'incident_response'],
        },
      ],
    },
    iso27001: {
      enabled: true,
      controls: [
        {
          id: 'A.12.4',
          name: '日志和监控',
          requirements: ['event_logging', 'security_monitoring', 'analysis'],
        },
        {
          id: 'A.15.1',
          name: '供应商关系',
          requirements: ['supplier_assessment', 'contract_review', 'monitoring'],
        },
      ],
    },
    nist: {
      enabled: true,
      controls: [
        {
          id: 'AU-2',
          name: '审计事件',
          requirements: ['event_generation', 'event_capture', 'event_storage'],
        },
        {
          id: 'AU-6',
          name: '审计审查、分析和报告',
          requirements: ['analysis', 'reporting', 'review'],
        },
      ],
    },
  },
  reporting: {
    automated: {
      enabled: true,
      schedules: [
        {
          framework: 'soc2',
          frequency: 'quarterly',
          recipients: ['compliance@company.com'],
        },
        {
          framework: 'iso27001',
          frequency: 'annual',
          recipients: ['security@company.com'],
        },
        {
          framework: 'nist',
          frequency: 'monthly',
          recipients: ['audit@company.com'],
        },
      ],
    },
    adHoc: {
      enabled: true,
      access: ['audit_admin', 'compliance_officer'],
    },
  },
};

/**
 * 治理审计备份恢复配置
 */
export const governanceBackupRecoveryConfig = {
  backup: {
    enabled: true,
    strategy: 'incremental',
    schedules: [
      {
        type: 'daily',
        time: '02:00',
        retention: 30, // 天
      },
      {
        type: 'weekly',
        day: 'sunday',
        time: '03:00',
        retention: 90, // 天
      },
      {
        type: 'monthly',
        day: 1,
        time: '04:00',
        retention: 365, // 天
      },
    ],
    storage: {
      primary: 's3',
      secondary: 'glacier',
      encryption: true,
    },
  },
  recovery: {
    enabled: true,
    rto: 3600000, // 1小时恢复时间目标
    rpo: 900000, // 15分钟恢复点目标
    procedures: [
      {
        scenario: 'database_failure',
        steps: ['restore_backup', 'verify_integrity', 'resume_operations'],
        estimatedTime: 1800000, // 30分钟
      },
      {
        scenario: 'system_corruption',
        steps: ['system_restore', 'data_restore', 'validation'],
        estimatedTime: 7200000, // 2小时
      },
    ],
  },
};

/**
 * 多环境治理审计配置
 */
export const environmentGovernanceAuditConfig = {
  development: {
    security: {
      authentication: true,
      encryption: false,
      authorization: 'basic',
    },
    performance: {
      caching: true,
      compression: false,
      monitoring: 'basic',
    },
    compliance: {
      enabled: false,
      reporting: false,
    },
  },
  staging: {
    security: {
      authentication: true,
      encryption: true,
      authorization: 'standard',
    },
    performance: {
      caching: true,
      compression: true,
      monitoring: 'standard',
    },
    compliance: {
      enabled: true,
      reporting: true,
    },
  },
  production: {
    security: {
      authentication: true,
      encryption: true,
      authorization: 'enhanced',
    },
    performance: {
      caching: true,
      compression: true,
      monitoring: 'enhanced',
    },
    compliance: {
      enabled: true,
      reporting: true,
    },
  },
};

export default {
  integration: governanceSystemIntegrationConfig,
  healthChecks: governanceHealthCheckConfig,
  performance: governancePerformanceConfig,
  security: governanceSecurityConfig,
  compliance: governanceComplianceConfig,
  backupRecovery: governanceBackupRecoveryConfig,
  environments: environmentGovernanceAuditConfig,
};
