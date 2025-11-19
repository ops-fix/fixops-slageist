/**
 * 治理平台企业级版本差异配置
 * 全自动化版本变更检测与影响分析 - 架构者基座
 */

import { DiffRule } from '../../modules/versionDiff';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * 企业级版本差异规则配置
 */
export const enterpriseVersionDiffRules: DiffRule[] = [
  {
    id: 'major-version-governance',
    name: '主版本治理变更检测',
    diffType: 'code_change',
    conditions: [
      {
        field: 'version_change_type',
        operator: 'eq',
        value: 'major',
      },
    ],
    actions: ['require_approval', 'comprehensive_testing', 'impact_assessment'],
    severity: 'high',
  },
  {
    id: 'security-dependency-governance',
    name: '安全依赖治理更新检测',
    diffType: 'dependency_change',
    conditions: [
      {
        field: 'has_security_issues',
        operator: 'eq',
        value: true,
      },
      {
        field: 'security_issue_severity',
        operator: 'gte',
        value: 'high',
      },
    ],
    actions: ['block_deployment', 'security_alert', 'auto_remediation'],
    severity: 'critical',
  },
  {
    id: 'api-breaking-governance',
    name: 'API破坏性治理变更检测',
    diffType: 'api_change',
    conditions: [
      {
        field: 'has_breaking_api_changes',
        operator: 'eq',
        value: true,
      },
      {
        field: 'affected_consumers',
        operator: 'gt',
        value: 0,
      },
    ],
    actions: ['require_approval', 'api_compatibility_check', 'consumer_notification'],
    severity: 'high',
  },
  {
    id: 'schema-breaking-governance',
    name: 'Schema破坏性治理变更检测',
    diffType: 'schema_change',
    conditions: [
      {
        field: 'has_breaking_schema_changes',
        operator: 'eq',
        value: true,
      },
    ],
    actions: ['block_deployment', 'schema_migration_required', 'data_integrity_check'],
    severity: 'critical',
  },
  {
    id: 'performance-regression-governance',
    name: '性能回归治理检测',
    diffType: 'performance_change',
    conditions: [
      {
        field: 'performance_impact',
        operator: 'lt',
        value: -20, // 20%性能下降
      },
    ],
    actions: ['performance_review', 'optimization_required', 'monitoring_enhancement'],
    severity: 'medium',
  },
];

/**
 * 版本变更检测配置
 */
export const versionChangeDetectionConfig = {
  sensitivity: {
    code: {
      enabled: true,
      threshold: 0.01, // 1%代码变更
      ignorePatterns: ['test/*', 'docs/*', '*.md'],
    },
    dependencies: {
      enabled: true,
      detectSecurityIssues: true,
      detectBreakingChanges: true,
    },
    configuration: {
      enabled: true,
      monitorFiles: ['package.json', 'docker-compose.yml', 'k8s/*.yaml', 'config/*.json'],
    },
  },
  analysis: {
    depth: 'comprehensive', // basic, standard, comprehensive
    includeMetadata: true,
    crossComponentAnalysis: true,
  },
};

/**
 * 影响分析配置
 */
export const impactAnalysisConfig = {
  scope: {
    components: true,
    dependencies: true,
    consumers: true,
    infrastructure: true,
  },
  severity: {
    performance: {
      thresholds: {
        critical: -30, // 30%性能下降
        high: -20,
        medium: -10,
        low: -5,
      },
    },
    security: {
      thresholds: {
        critical: 3, // 3个高危漏洞
        high: 1,
        medium: 5, // 5个中危漏洞
        low: 10,
      },
    },
    stability: {
      thresholds: {
        critical: 0.1, // 10%错误率增加
        high: 0.05,
        medium: 0.02,
        low: 0.01,
      },
    },
  },
};

/**
 * 风险评估配置
 */
export const riskAssessmentConfig = {
  factors: {
    security: {
      weight: 0.3,
      components: ['vulnerabilities', 'exposure', 'compliance'],
    },
    stability: {
      weight: 0.25,
      components: ['error_rate', 'availability', 'recovery_time'],
    },
    performance: {
      weight: 0.2,
      components: ['latency', 'throughput', 'resource_usage'],
    },
    business: {
      weight: 0.25,
      components: ['user_impact', 'revenue_impact', 'compliance_impact'],
    },
  },
  thresholds: {
    critical: 0.8,
    high: 0.6,
    medium: 0.4,
    low: 0.2,
  },
};

/**
 * 自动化动作配置
 */
export const automatedActionsConfig = {
  blocking: {
    enabled: true,
    conditions: ['critical_risk_detected', 'security_vulnerability', 'breaking_schema_change'],
    escalation: {
      enabled: true,
      channels: ['security_team', 'architecture_board'],
    },
  },
  approval: {
    enabled: true,
    requiredFor: ['high', 'critical'],
    approvers: {
      security: ['security_lead', 'cto'],
      architecture: ['principal_architect', 'tech_lead'],
      business: ['product_owner', 'business_owner'],
    },
  },
  notification: {
    enabled: true,
    channels: ['slack', 'email', 'pagerduty'],
    templates: {
      critical: {
        subject: '🚨 关键版本变更风险检测',
        urgency: 'immediate',
      },
      high: {
        subject: '⚠️ 高风险版本变更检测',
        urgency: 'high',
      },
      medium: {
        subject: '📋 中风险版本变更通知',
        urgency: 'normal',
      },
    },
  },
};

/**
 * 回滚和恢复配置
 */
export const rollbackRecoveryConfig = {
  automated: {
    enabled: true,
    conditions: ['deployment_failure', 'critical_performance_regression', 'security_incident'],
    strategies: [
      {
        type: 'immediate',
        trigger: 'critical_incident',
        retention: '24h',
      },
      {
        type: 'gradual',
        trigger: 'performance_issue',
        retention: '7d',
      },
    ],
  },
  validation: {
    enabled: true,
    healthChecks: {
      enabled: true,
      timeout: 300000, // 5分钟
      interval: 30000, // 30秒
    },
    metrics: {
      enabled: true,
      thresholds: {
        error_rate: 0.01, // 1%
        latency: 2000, // 2秒
        throughput: 0.8, // 80%基线
      },
    },
  },
};

/**
 * 报告和文档配置
 */
export const reportingDocumentationConfig = {
  automatedReports: {
    enabled: true,
    formats: ['html', 'pdf', 'json'],
    schedules: [
      {
        type: 'daily',
        cron: '0 8 * * *', // 每天8点
        recipients: ['devops@company.com'],
      },
      {
        type: 'weekly',
        cron: '0 9 * * 1', // 每周一9点
        recipients: ['architecture@company.com'],
      },
      {
        type: 'monthly',
        cron: '0 10 1 * *', // 每月1号10点
        recipients: ['executive@company.com'],
      },
    ],
  },
  compliance: {
    enabled: true,
    frameworks: {
      soc2: {
        enabled: true,
        controls: ['CC6.1', 'CC7.1'],
      },
      iso27001: {
        enabled: true,
        controls: ['A.12.1', 'A.14.2'],
      },
      nist: {
        enabled: true,
        controls: ['CM-3', 'CM-4'],
      },
    },
  },
};

/**
 * 多环境版本差异配置
 */
export const environmentVersionDiffConfig = {
  development: {
    detectionSensitivity: 'high',
    automatedBlocking: false,
    approvalRequired: false,
    reporting: 'basic',
  },
  staging: {
    detectionSensitivity: 'medium',
    automatedBlocking: true,
    approvalRequired: true,
    reporting: 'standard',
  },
  production: {
    detectionSensitivity: 'high',
    automatedBlocking: true,
    approvalRequired: true,
    reporting: 'comprehensive',
  },
};

export default {
  rules: enterpriseVersionDiffRules,
  detection: versionChangeDetectionConfig,
  impact: impactAnalysisConfig,
  risk: riskAssessmentConfig,
  actions: automatedActionsConfig,
  rollback: rollbackRecoveryConfig,
  reporting: reportingDocumentationConfig,
  environments: environmentVersionDiffConfig,
};
