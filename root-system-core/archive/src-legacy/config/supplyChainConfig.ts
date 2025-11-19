/**
 * 供应链验证配置
 * 全自动化供应链完整性治理配置 - 架构者基座
 */

/**
 * 供应链验证策略配置
 */
export interface SupplyChainVerificationPolicy {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  severityThreshold: 'low' | 'medium' | 'high' | 'critical';
  verificationSteps: VerificationStepConfig[];
  evidenceRequirements: EvidenceRequirementConfig[];
  autoRemediation: AutoRemediationConfig;
  retention: RetentionConfig;
}

/**
 * 验证步骤配置
 */
export interface VerificationStepConfig {
  step: string;
  required: boolean;
  timeout: number;
  retryAttempts: number;
  failureAction: 'block' | 'warn' | 'escalate';
}

/**
 * 证据要求配置
 */
export interface EvidenceRequirementConfig {
  type: 'sbom' | 'attestation' | 'security_scan' | 'build_log';
  required: boolean;
  integrity: boolean;
  freshness: number; // 证据新鲜度（毫秒）
}

/**
 * 自动修复配置
 */
export interface AutoRemediationConfig {
  enabled: boolean;
  actions: RemediationAction[];
  escalation: EscalationConfig;
}

/**
 * 修复动作
 */
export interface RemediationAction {
  type: 'retry' | 'revalidate' | 'isolate' | 'notify';
  conditions: string[];
  parameters?: Record<string, any>;
}

/**
 * 升级配置
 */
export interface EscalationConfig {
  enabled: boolean;
  threshold: number;
  channels: string[];
  cooldown: number;
}

/**
 * 保留配置
 */
export interface RetentionConfig {
  verificationResults: number;
  traceRecords: number;
  evidence: number;
  auditLogs: number;
}

/**
 * 默认供应链验证策略
 */
export const defaultSupplyChainPolicies: SupplyChainVerificationPolicy[] = [
  {
    id: 'critical-artifact-policy',
    name: '关键制品供应链验证策略',
    description: '针对关键制品的严格供应链验证策略',
    enabled: true,
    severityThreshold: 'high',
    verificationSteps: [
      {
        step: '制品完整性验证',
        required: true,
        timeout: 30000,
        retryAttempts: 3,
        failureAction: 'block',
      },
      {
        step: 'SBOM完整性验证',
        required: true,
        timeout: 60000,
        retryAttempts: 2,
        failureAction: 'block',
      },
      {
        step: '安全漏洞扫描',
        required: true,
        timeout: 120000,
        retryAttempts: 1,
        failureAction: 'block',
      },
      {
        step: '证明验证',
        required: true,
        timeout: 45000,
        retryAttempts: 2,
        failureAction: 'warn',
      },
    ],
    evidenceRequirements: [
      {
        type: 'sbom',
        required: true,
        integrity: true,
        freshness: 24 * 60 * 60 * 1000, // 24小时
      },
      {
        type: 'attestation',
        required: true,
        integrity: true,
        freshness: 7 * 24 * 60 * 60 * 1000, // 7天
      },
      {
        type: 'security_scan',
        required: true,
        integrity: true,
        freshness: 24 * 60 * 60 * 1000, // 24小时
      },
    ],
    autoRemediation: {
      enabled: true,
      actions: [
        {
          type: 'retry',
          conditions: ['verification_timeout', 'network_error'],
          parameters: { maxRetries: 3 },
        },
        {
          type: 'revalidate',
          conditions: ['evidence_stale', 'integrity_failure'],
          parameters: { forceRefresh: true },
        },
        {
          type: 'isolate',
          conditions: ['critical_vulnerability', 'integrity_breach'],
          parameters: { quarantine: true },
        },
        {
          type: 'notify',
          conditions: ['verification_failure', 'remediation_triggered'],
          parameters: { channels: ['security-team', 'operations'] },
        },
      ],
      escalation: {
        enabled: true,
        threshold: 3,
        channels: ['security-lead', 'compliance-officer'],
        cooldown: 3600000, // 1小时
      },
    },
    retention: {
      verificationResults: 90 * 24 * 60 * 60 * 1000, // 90天
      traceRecords: 365 * 24 * 60 * 60 * 1000, // 1年
      evidence: 180 * 24 * 60 * 60 * 1000, // 180天
      auditLogs: 365 * 24 * 60 * 60 * 1000, // 1年
    },
  },
  {
    id: 'standard-artifact-policy',
    name: '标准制品供应链验证策略',
    description: '针对标准制品的平衡供应链验证策略',
    enabled: true,
    severityThreshold: 'medium',
    verificationSteps: [
      {
        step: '制品完整性验证',
        required: true,
        timeout: 30000,
        retryAttempts: 2,
        failureAction: 'block',
      },
      {
        step: 'SBOM完整性验证',
        required: true,
        timeout: 45000,
        retryAttempts: 1,
        failureAction: 'warn',
      },
      {
        step: '安全漏洞扫描',
        required: true,
        timeout: 90000,
        retryAttempts: 1,
        failureAction: 'warn',
      },
      {
        step: '证明验证',
        required: false,
        timeout: 30000,
        retryAttempts: 1,
        failureAction: 'warn',
      },
    ],
    evidenceRequirements: [
      {
        type: 'sbom',
        required: true,
        integrity: true,
        freshness: 7 * 24 * 60 * 60 * 1000, // 7天
      },
      {
        type: 'attestation',
        required: false,
        integrity: true,
        freshness: 30 * 24 * 60 * 60 * 1000, // 30天
      },
      {
        type: 'security_scan',
        required: true,
        integrity: true,
        freshness: 7 * 24 * 60 * 60 * 1000, // 7天
      },
    ],
    autoRemediation: {
      enabled: true,
      actions: [
        {
          type: 'retry',
          conditions: ['verification_timeout', 'network_error'],
          parameters: { maxRetries: 2 },
        },
        {
          type: 'revalidate',
          conditions: ['evidence_stale'],
          parameters: { forceRefresh: false },
        },
        {
          type: 'notify',
          conditions: ['verification_failure'],
          parameters: { channels: ['operations'] },
        },
      ],
      escalation: {
        enabled: false,
        threshold: 0,
        channels: [],
        cooldown: 0,
      },
    },
    retention: {
      verificationResults: 30 * 24 * 60 * 60 * 1000, // 30天
      traceRecords: 180 * 24 * 60 * 60 * 1000, // 180天
      evidence: 90 * 24 * 60 * 60 * 1000, // 90天
      auditLogs: 180 * 24 * 60 * 60 * 1000, // 180天
    },
  },
];

/**
 * 供应链回溯配置
 */
export interface SupplyChainTraceConfig {
  enabled: boolean;
  depth: number;
  includeDependencies: boolean;
  autoTrace: boolean;
  traceEvents: string[];
}

/**
 * 默认供应链回溯配置
 */
export const defaultSupplyChainTraceConfig: SupplyChainTraceConfig = {
  enabled: true,
  depth: 10,
  includeDependencies: true,
  autoTrace: true,
  traceEvents: [
    'artifact_creation',
    'build_completion',
    'deployment',
    'verification',
    'attestation_generation',
  ],
};

/**
 * 证据管理配置
 */
export interface EvidenceManagementConfig {
  storage: EvidenceStorageConfig;
  integrity: EvidenceIntegrityConfig;
  retention: EvidenceRetentionConfig;
}

/**
 * 证据存储配置
 */
export interface EvidenceStorageConfig {
  type: 'local' | 'cloud' | 'hybrid';
  encryption: boolean;
  compression: boolean;
  backup: boolean;
}

/**
 * 证据完整性配置
 */
export interface EvidenceIntegrityConfig {
  hashAlgorithm: string;
  signatureAlgorithm: string;
  timestamping: boolean;
  chainOfCustody: boolean;
}

/**
 * 证据保留配置
 */
export interface EvidenceRetentionConfig {
  defaultDuration: number;
  criticalEvidence: number;
  complianceEvidence: number;
  autoCleanup: boolean;
}

/**
 * 默认证据管理配置
 */
export const defaultEvidenceManagementConfig: EvidenceManagementConfig = {
  storage: {
    type: 'hybrid',
    encryption: true,
    compression: true,
    backup: true,
  },
  integrity: {
    hashAlgorithm: 'SHA-256',
    signatureAlgorithm: 'RSA-SHA256',
    timestamping: true,
    chainOfCustody: true,
  },
  retention: {
    defaultDuration: 90 * 24 * 60 * 60 * 1000, // 90天
    criticalEvidence: 365 * 24 * 60 * 60 * 1000, // 1年
    complianceEvidence: 730 * 24 * 60 * 60 * 1000, // 2年
    autoCleanup: true,
  },
};
