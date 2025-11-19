/**
 * 平台级治理元数据管理
 * 提供治理提示组件、元数据管理和类型定义
 */

import { SectionConfig } from './sectionConfig'; // TODO: Check if this import is used
import { SectionDescription } from './sectionDescriptions';  // TODO: Check if this import is used
// TODO: Check if this import is used
// 治理元数据类型定义
export interface GovernanceMetadata {
  id: string;
  name: string;
  version: string;
  description: string;
  category: GovernanceCategory;
  tags: string[];
  maturity: MaturityLevel;
  compliance: ComplianceInfo;
  dependencies: DependencyInfo[];
  metrics: MetricDefinition[];
  alerts: AlertDefinition[];
  changelog: ChangeLogEntry[];
  ownership: OwnershipInfo;
}

export type GovernanceCategory =
  | 'architecture'
  | 'security'
  | 'performance'
  | 'compliance'
  | 'monitoring'
  | 'governance';

export type MaturityLevel =
  | 'experimental'
  | 'development'
  | 'testing'
  | 'production'
  | 'deprecated';

export interface ComplianceInfo {
  standards: string[];
  certifications: string[];
  requirements: ComplianceRequirement[];
  auditTrail: boolean;
}

export interface ComplianceRequirement {
  id: string;
  description: string;
  status: 'compliant' | 'non-compliant' | 'partial';
  evidence?: string;
}

export interface DependencyInfo {
  name: string;
  version: string;
  type: 'internal' | 'external' | 'platform';
  required: boolean;
  description: string;
}

export interface MetricDefinition {
  id: string;
  name: string;
  description: string;
  type: 'counter' | 'gauge' | 'histogram' | 'summary';
  unit: string;
  labels: string[];
  thresholds: Threshold[];
  collectionInterval: number;
  retentionPeriod: number;
}

export interface Threshold {
  level: 'info' | 'warning' | 'error' | 'critical';
  value: number;
  operator: 'lt' | 'lte' | 'gt' | 'gte' | 'eq';
  description: string;
  action: 'alert' | 'warning' | 'info';
}

export interface AlertDefinition {
  id: string;
  name: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  condition: AlertCondition;
  actions: AlertAction[];
  enabled: boolean;
  cooldownPeriod: number;
}

export interface AlertCondition {
  metric: string;
  threshold: Threshold;
  duration: number;
  frequency: number;
}

export interface AlertAction {
  type: 'notification' | 'webhook' | 'script' | 'remediation';
  target: string;
  parameters: Record<string, any>;
  confirmationRequired: boolean;
}

export interface ChangeLogEntry {
  version: string;
  date: string;
  changes: string[];
  type: 'added' | 'changed' | 'deprecated' | 'removed' | 'fixed' | 'security';
}

export interface OwnershipInfo {
  team: string;
  owner: string;
  contributors: string[];
  slackChannel?: string;
  documentation: string;
}

// 治理提示组件类型
export interface GovernancePrompt {
  id: string;
  title: string;
  description: string;
  type: 'info' | 'warning' | 'error' | 'success' | 'tip';
  priority: number;
  context: string[];
  conditions: PromptCondition[];
  actions: PromptAction[];
  metadata: Record<string, any>;
}

export interface PromptCondition {
  type: 'metric' | 'config' | 'time' | 'user' | 'system';
  field: string;
  operator: 'eq' | 'ne' | 'gt' | 'lt' | 'gte' | 'lte' | 'contains' | 'matches';
  value: any;
}

export interface PromptAction {
  type: 'navigate' | 'configure' | 'execute' | 'notify' | 'dismiss';
  target: string;
  parameters: Record<string, any>;
  confirmation?: string;
}

// 元数据存储
export const governanceMetadata: Record<string, GovernanceMetadata> = {
  'architecture-overview': {
    id: 'architecture-overview',
    name: '架构概览',
    version: '1.0.0',
    description: '系统架构整体视图和健康状态监控',
    category: 'architecture',
    tags: ['monitoring', 'visualization', 'health'],
    maturity: 'production',
    compliance: {
      standards: ['ISO27001', 'SOC2'],
      certifications: [],
      requirements: [
        {
          id: 'ARC-001',
          description: '系统架构必须可监控',
          status: 'compliant',
          evidence: '实时架构状态监控已实现',
        },
      ],
      auditTrail: true,
    },
    dependencies: [
      {
        name: 'performance-metrics',
        version: '^1.0.0',
        type: 'internal',
        required: true,
        description: '性能指标数据源',
      },
    ],
    metrics: [
      {
        id: 'architecture_health_score',
        name: '架构健康度',
        description: '系统架构整体健康评分',
        type: 'gauge',
        unit: 'percent',
        labels: ['environment', 'component'],
        thresholds: [
          {
            level: 'error',
            value: 70,
            operator: 'lt',
            description: '架构健康度低于70%',
            action: 'alert',
          },
          {
            level: 'warning',
            value: 80,
            operator: 'lt',
            description: '架构健康度低于80%',
            action: 'warning',
          },
          {
            level: 'info',
            value: 90,
            operator: 'lt',
            description: '架构健康度低于90%',
            action: 'info',
          },
        ],
        collectionInterval: 5000,
        retentionPeriod: 30,
      },
    ],
    alerts: [
      {
        id: 'architecture_health_degraded',
        name: '架构健康度下降',
        description: '系统架构健康度显著下降',
        severity: 'high',
        condition: {
          metric: 'architecture_health_score',
          threshold: {
            level: 'warning',
            value: 80,
            operator: 'lt',
            description: '',
            action: 'warning',
          },
          duration: 300,
          frequency: 1,
        },
        actions: [
          {
            type: 'notification',
            target: 'slack#architecture-alerts',
            parameters: { message: '架构健康度下降警告' },
            confirmationRequired: false,
          },
        ],
        enabled: true,
        cooldownPeriod: 300,
      },
    ],
    changelog: [
      {
        version: '1.0.0',
        date: '2024-01-20',
        changes: ['初始版本发布', '基础架构监控功能'],
        type: 'added',
      },
    ],
    ownership: {
      team: '架构治理团队',
      owner: '张三',
      contributors: ['李四', '王五'],
      slackChannel: '#architecture-governance',
      documentation: 'https://docs.example.com/architecture-overview',
    },
  },
  'compliance-check': {
    id: 'compliance-check',
    name: '合规检查',
    version: '1.0.0',
    description: '自动化架构合规性检查和策略验证',
    category: 'compliance',
    tags: ['security', 'audit', 'validation'],
    maturity: 'production',
    compliance: {
      standards: ['ISO27001', 'SOC2', 'GDPR'],
      certifications: [],
      requirements: [
        {
          id: 'COMP-001',
          description: '必须支持自动化合规检查',
          status: 'compliant',
          evidence: '实时合规检查引擎已实现',
        },
      ],
      auditTrail: true,
    },
    dependencies: [
      {
        name: 'security-audit',
        version: '^1.0.0',
        type: 'internal',
        required: false,
        description: '安全审计数据源',
      },
    ],
    metrics: [
      {
        id: 'compliance_score',
        name: '合规评分',
        description: '系统合规性总体评分',
        type: 'gauge',
        unit: 'percent',
        labels: ['standard', 'component'],
        thresholds: [
          {
            level: 'error',
            value: 80,
            operator: 'lt',
            description: '合规评分低于80%',
            action: 'alert',
          },
          {
            level: 'warning',
            value: 90,
            operator: 'lt',
            description: '合规评分低于90%',
            action: 'warning',
          },
        ],
        collectionInterval: 60000,
        retentionPeriod: 90,
      },
    ],
    alerts: [
      {
        id: 'compliance_violation',
        name: '合规违规',
        description: '检测到合规标准违规',
        severity: 'critical',
        condition: {
          metric: 'compliance_score',
          threshold: {
            level: 'error',
            value: 80,
            operator: 'lt',
            description: '',
            action: 'alert',
          },
          duration: 60,
          frequency: 1,
        },
        actions: [
          {
            type: 'notification',
            target: 'slack#compliance-alerts',
            parameters: { message: '检测到合规违规' },
            confirmationRequired: false,
          },
          {
            type: 'remediation',
            target: 'auto-fix-compliance',
            parameters: { rules: ['high-priority'] },
            confirmationRequired: true,
          },
        ],
        enabled: true,
        cooldownPeriod: 300,
      },
    ],
    changelog: [
      {
        version: '1.0.0',
        date: '2024-01-20',
        changes: ['初始版本发布', '多标准合规检查'],
        type: 'added',
      },
    ],
    ownership: {
      team: '合规与安全团队',
      owner: '李四',
      contributors: ['张三', '赵六'],
      slackChannel: '#compliance-governance',
      documentation: 'https://docs.example.com/compliance-check',
    },
  },
};

// 治理提示组件
export const governancePrompts: GovernancePrompt[] = [
  {
    id: 'welcome_prompt',
    title: '欢迎使用治理平台',
    description: '开始配置您的治理模块以获得最佳体验',
    type: 'info',
    priority: 1,
    context: ['onboarding', 'first-visit'],
    conditions: [
      {
        type: 'user',
        field: 'firstLogin',
        operator: 'eq',
        value: true,
      },
    ],
    actions: [
      {
        type: 'navigate',
        target: '/onboarding',
        parameters: { step: 'welcome' },
      },
      {
        type: 'dismiss',
        target: 'self',
        parameters: { permanent: true },
      },
    ],
    metadata: {
      dismissible: true,
      autoDismiss: 5000,
    },
  },
  {
    id: 'configuration_incomplete',
    title: '配置不完整',
    description: '部分治理模块需要额外配置才能正常工作',
    type: 'warning',
    priority: 2,
    context: ['configuration', 'setup'],
    conditions: [
      {
        type: 'config',
        field: 'sections.configured',
        operator: 'lt',
        value: 0.8,
      },
    ],
    actions: [
      {
        type: 'navigate',
        target: '/configuration',
        parameters: { filter: 'incomplete' },
      },
    ],
    metadata: {
      dismissible: true,
      autoDismiss: false,
    },
  },
  {
    id: 'performance_alert',
    title: '性能指标异常',
    description: '检测到系统性能指标超出正常范围',
    type: 'error',
    priority: 3,
    context: ['performance', 'monitoring'],
    conditions: [
      {
        type: 'metric',
        field: 'response_time_p95',
        operator: 'gt',
        value: 1000,
      },
    ],
    actions: [
      {
        type: 'navigate',
        target: '/performance',
        parameters: { view: 'alerts' },
      },
      {
        type: 'notify',
        target: 'team',
        parameters: { channel: 'performance-alerts' },
      },
    ],
    metadata: {
      dismissible: false,
      autoDismiss: false,
    },
  },
];

// 元数据管理类
export class MetadataManager {
  private metadata: Record<string, GovernanceMetadata>;
  private prompts: GovernancePrompt[];

  constructor(
    metadata: Record<string, GovernanceMetadata> = governanceMetadata,
    prompts: GovernancePrompt[] = governancePrompts
  ) {
    this.metadata = { ...metadata };
    this.prompts = [...prompts];
  }

  // 获取模块元数据
  getMetadata(sectionId: string): GovernanceMetadata | undefined {
    return this.metadata[sectionId];
  }

  // 获取所有模块元数据
  getAllMetadata(): GovernanceMetadata[] {
    return Object.values(this.metadata);
  }

  // 获取适用的提示
  getApplicablePrompts(context: Record<string, any>): GovernancePrompt[] {
    return this.prompts
      .filter(prompt =>
        prompt.conditions.every(condition => this.evaluateCondition(condition, context))
      )
      .sort((a, b) => b.priority - a.priority);
  }

  // 评估条件
  private evaluateCondition(condition: PromptCondition, context: Record<string, any>): boolean {
    const value = context[condition.field];

    switch (condition.operator) {
      case 'eq':
        return value === condition.value;
      case 'ne':
        return value !== condition.value;
      case 'gt':
        return value > condition.value;
      case 'lt':
        return value < condition.value;
      case 'gte':
        return value >= condition.value;
      case 'lte':
        return value <= condition.value;
      case 'contains':
        return Array.isArray(value) && value.includes(condition.value);
      case 'matches':
        return new RegExp(condition.value).test(String(value));
      default:
        return false;
    }
  }

  // 添加提示
  addPrompt(prompt: GovernancePrompt): void {
    this.prompts.push(prompt);
  }

  // 移除提示
  removePrompt(promptId: string): void {
    this.prompts = this.prompts.filter(p => p.id !== promptId);
  }

  // 验证元数据完整性
  validateMetadata(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    Object.entries(this.metadata).forEach(([id, meta]) => {
      if (!meta.name) errors.push(`元数据 ${id} 缺少名称`);
      if (!meta.version) errors.push(`元数据 ${id} 缺少版本`);
      if (!meta.ownership.team) errors.push(`元数据 ${id} 缺少所属团队`);
    });

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

// 全局元数据管理器实例
export const metadataManager = new MetadataManager();

// React Hook for using governance metadata
import { useMemo } from 'react';  // TODO: Check if this import is used
// TODO: Check if this import is used
export const useGovernanceMetadata = (sectionId?: string) => {
  return useMemo(() => {
    if (sectionId) {
      return metadataManager.getMetadata(sectionId);
    }
    return metadataManager.getAllMetadata();
  }, [sectionId]);
};

export const useGovernancePrompts = (context: Record<string, any> = {}) => {
  return useMemo(() => {
    return metadataManager.getApplicablePrompts(context);
  }, [context]);
};

// 治理提示组件
interface GovernancePromptProps {
  prompt: GovernancePrompt;
  onAction: (action: PromptAction) => void;
  onDismiss?: (promptId: string) => void;
}

export const GovernancePromptComponent: React.FC<GovernancePromptProps> = ({
  prompt,
  onAction,
  onDismiss,
}) => {
  const getPromptStyles = (type: GovernancePrompt['type']) => {
    const baseStyles = 'rounded-lg p-4 mb-3 border-l-4';
    switch (type) {
      case 'info':
        return `${baseStyles} bg-blue-50 border-blue-500 text-blue-700`;
      case 'warning':
        return `${baseStyles} bg-yellow-50 border-yellow-500 text-yellow-700`;
      case 'error':
        return `${baseStyles} bg-red-50 border-red-500 text-red-700`;
      case 'success':
        return `${baseStyles} bg-green-50 border-green-500 text-green-700`;
      case 'tip':
        return `${baseStyles} bg-purple-50 border-purple-500 text-purple-700`;
      default:
        return `${baseStyles} bg-gray-50 border-gray-500 text-gray-700`;
    }
  };

  const handleAction = (action: PromptAction) => {
    if (action.type === 'dismiss' && onDismiss) {
      onDismiss(prompt.id);
    } else {
      onAction(action);
    }
  };

  return (
    <div className={getPromptStyles(prompt.type)}>
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <h4 className="font-semibold mb-1">{prompt.title}</h4>
          <p className="text-sm mb-2">{prompt.description}</p>
          <div className="flex flex-wrap gap-2">
            {prompt.actions.map((action, index) => (
              <button
                key={index}
                onClick={() => handleAction(action)}
                className="text-sm px-3 py-1 rounded border hover:bg-white hover:bg-opacity-50 transition-colors"
              >
                {action.type === 'navigate' && '查看详情'}
                {action.type === 'configure' && '立即配置'}
                {action.type === 'execute' && '执行操作'}
                {action.type === 'notify' && '通知团队'}
                {action.type === 'dismiss' && '不再显示'}
              </button>
            ))}
          </div>
        </div>
        {prompt.metadata.dismissible && onDismiss && (
          <button
            onClick={() => onDismiss(prompt.id)}
            className="ml-2 text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
};
