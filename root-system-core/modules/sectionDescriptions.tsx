/**
 * 治理模块描述管理
 * 提供详细的模块描述、文档和帮助信息
 */

export interface SectionDescription {
  id: string;
  title: string;
  description: string;
  detailedDescription: string;
  features: string[];
  useCases: string[];
  prerequisites?: string[];
  configuration: {
    required: boolean;
    parameters: ConfigParameter[];
  };
  examples: Example[];
  troubleshooting: TroubleshootingTip[];
  relatedSections: string[];
  version: string;
  lastUpdated: string;
}

export interface ConfigParameter {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  required: boolean;
  defaultValue?: any;
  description: string;
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
    options?: string[];
  };
}

export interface Example {
  title: string;
  description: string;
  code: string;
  language: 'typescript' | 'javascript' | 'json' | 'yaml';
}

export interface TroubleshootingTip {
  issue: string;
  cause: string;
  solution: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

// 模块描述数据
export const sectionDescriptions: Record<string, SectionDescription> = {
  'architecture-overview': {
    id: 'architecture-overview',
    title: '架构概览模块',
    description: '提供系统架构的整体视图和健康状态监控',
    detailedDescription:
      '此模块展示系统的整体架构布局，包括组件关系、数据流、服务依赖等。通过实时监控架构健康状况，帮助团队快速识别潜在问题和性能瓶颈。',
    features: [
      '实时架构状态监控',
      '组件依赖关系可视化',
      '健康度指标展示',
      '性能瓶颈检测',
      '架构变更跟踪',
    ],
    useCases: [
      '系统架构审查会议',
      '新成员架构培训',
      '故障排查和根因分析',
      '容量规划和优化',
      '架构演进决策支持',
    ],
    prerequisites: ['系统组件注册信息', '服务依赖关系数据', '性能监控指标', '日志和追踪数据'],
    configuration: {
      required: true,
      parameters: [
        {
          name: 'refreshInterval',
          type: 'number',
          required: false,
          defaultValue: 5000,
          description: '数据刷新间隔（毫秒）',
          validation: { min: 1000, max: 30000 },
        },
        {
          name: 'enableAlerts',
          type: 'boolean',
          required: false,
          defaultValue: true,
          description: '是否启用告警功能',
        },
        {
          name: 'alertThresholds',
          type: 'object',
          required: false,
          description: '告警阈值配置',
        },
      ],
    },
    examples: [
      {
        title: '基础配置示例',
        description: '启用架构概览模块的基本配置',
        code: JSON.stringify(
          {
            enabled: true,
            refreshInterval: 5000,
            enableAlerts: true,
          },
          null,
          2
        ),
        language: 'json',
      },
      {
        title: 'TypeScript 集成示例',
        description: '在代码中集成架构概览功能',
        code: `import { useArchitectureOverview } from '@/modules/architecture-overview';

const ArchitectureDashboard = () => {
  const { data, isLoading, error } = useArchitectureOverview();
  
  if (isLoading) return <div>加载中...</div>;
  if (error) return <div>错误: {error.message}</div>;
  
  return (
    <div>
      <h2>架构概览</h2>
      <ArchitectureDiagram data={data} />
    </div>
  );
};`,
        language: 'typescript',
      },
    ],
    troubleshooting: [
      {
        issue: '架构图加载失败',
        cause: '组件依赖数据不完整或格式错误',
        solution: '检查组件注册信息，确保所有必需字段都已正确配置',
        severity: 'high',
      },
      {
        issue: '性能数据延迟',
        cause: '数据源响应缓慢或网络延迟',
        solution: '调整刷新间隔或启用数据缓存',
        severity: 'medium',
      },
    ],
    relatedSections: ['performance-metrics', 'compliance-check', 'security-audit'],
    version: '1.0.0',
    lastUpdated: '2024-01-20',
  },
  'compliance-check': {
    id: 'compliance-check',
    title: '合规检查模块',
    description: '自动化架构合规性检查和策略验证',
    detailedDescription:
      '此模块基于预定义的合规标准和最佳实践，自动检查系统架构的合规性。支持自定义检查规则和实时违规检测。',
    features: ['自动化合规检查', '实时违规检测', '自定义检查规则', '合规报告生成', '修复建议提供'],
    useCases: ['架构设计评审', '安全合规审计', '最佳实践验证', '第三方集成审查', '变更影响分析'],
    prerequisites: ['合规标准定义', '架构规范文档', '检查规则配置', '历史合规数据'],
    configuration: {
      required: true,
      parameters: [
        {
          name: 'complianceStandards',
          type: 'array',
          required: true,
          description: '合规标准列表',
          validation: {
            options: ['ISO27001', 'SOC2', 'GDPR', 'HIPAA', 'PCI-DSS'],
          },
        },
        {
          name: 'autoRemediation',
          type: 'boolean',
          required: false,
          defaultValue: false,
          description: '是否启用自动修复',
        },
        {
          name: 'notificationChannels',
          type: 'array',
          required: false,
          description: '通知渠道配置',
        },
      ],
    },
    examples: [
      {
        title: '合规标准配置',
        description: '配置多种合规标准',
        code: JSON.stringify(
          {
            complianceStandards: ['ISO27001', 'SOC2'],
            autoRemediation: true,
            severityLevels: {
              critical: true,
              high: true,
              medium: false,
              low: false,
            },
          },
          null,
          2
        ),
        language: 'json',
      },
    ],
    troubleshooting: [
      {
        issue: '合规检查超时',
        cause: '检查规则复杂度过高或数据量过大',
        solution: '优化检查规则，分批处理大数据集',
        severity: 'medium',
      },
    ],
    relatedSections: ['security-audit', 'architecture-overview'],
    version: '1.0.0',
    lastUpdated: '2024-01-20',
  },
  'performance-metrics': {
    id: 'performance-metrics',
    title: '性能指标模块',
    description: '系统性能监控、分析和优化建议',
    detailedDescription:
      '收集和分析系统性能指标，提供实时监控、历史趋势分析和性能优化建议。支持自定义指标和告警规则。',
    features: ['实时性能监控', '历史趋势分析', '性能瓶颈识别', '容量规划支持', '自动化优化建议'],
    useCases: ['性能问题排查', '容量规划决策', '系统优化验证', 'SLA监控和保障', '资源利用率分析'],
    prerequisites: ['性能数据收集', '监控代理部署', '基准性能指标', '告警规则定义'],
    configuration: {
      required: true,
      parameters: [
        {
          name: 'metricsCollection',
          type: 'boolean',
          required: true,
          defaultValue: true,
          description: '是否启用指标收集',
        },
        {
          name: 'retentionPeriod',
          type: 'number',
          required: false,
          defaultValue: 30,
          description: '数据保留天数',
        },
        {
          name: 'alertRules',
          type: 'object',
          required: false,
          description: '告警规则配置',
        },
      ],
    },
    examples: [
      {
        title: '性能监控配置',
        description: '配置性能指标收集和告警',
        code: JSON.stringify(
          {
            metricsCollection: true,
            retentionPeriod: 90,
            alertRules: {
              cpu: { threshold: 80, duration: 300 },
              memory: { threshold: 85, duration: 300 },
              responseTime: { threshold: 1000, duration: 60 },
            },
          },
          null,
          2
        ),
        language: 'json',
      },
    ],
    troubleshooting: [
      {
        issue: '指标数据缺失',
        cause: '监控代理配置错误或网络问题',
        solution: '检查监控代理状态和网络连接',
        severity: 'high',
      },
    ],
    relatedSections: ['architecture-overview', 'compliance-check'],
    version: '1.0.0',
    lastUpdated: '2024-01-20',
  },
  'security-audit': {
    id: 'security-audit',
    title: '安全审计模块',
    description: '安全策略执行、漏洞检测和合规审计',
    detailedDescription:
      '执行安全策略检查，检测系统漏洞，生成安全审计报告。支持实时安全监控和自动化安全修复。',
    features: ['安全策略验证', '漏洞扫描和检测', '实时安全监控', '安全事件响应', '合规审计报告'],
    useCases: ['安全漏洞评估', '合规审计准备', '安全事件调查', '安全策略优化', '第三方安全审查'],
    prerequisites: ['安全策略定义', '漏洞数据库', '审计日志配置', '安全标准配置'],
    configuration: {
      required: true,
      parameters: [
        {
          name: 'scanFrequency',
          type: 'string',
          required: false,
          defaultValue: 'daily',
          description: '扫描频率',
          validation: {
            options: ['hourly', 'daily', 'weekly', 'monthly'],
          },
        },
        {
          name: 'vulnerabilityDatabases',
          type: 'array',
          required: true,
          description: '漏洞数据库配置',
        },
        {
          name: 'autoRemediation',
          type: 'boolean',
          required: false,
          defaultValue: false,
          description: '是否启用自动修复',
        },
      ],
    },
    examples: [
      {
        title: '安全扫描配置',
        description: '配置定期安全扫描和漏洞检测',
        code: JSON.stringify(
          {
            scanFrequency: 'daily',
            vulnerabilityDatabases: ['NVD', 'CVE'],
            severityLevels: ['critical', 'high'],
            autoRemediation: true,
          },
          null,
          2
        ),
        language: 'json',
      },
    ],
    troubleshooting: [
      {
        issue: '扫描结果不准确',
        cause: '漏洞数据库过期或扫描规则配置错误',
        solution: '更新漏洞数据库并验证扫描规则',
        severity: 'high',
      },
    ],
    relatedSections: ['compliance-check', 'architecture-overview'],
    version: '1.0.0',
    lastUpdated: '2024-01-20',
  },
};

// 描述管理工具函数
export class DescriptionManager {
  private descriptions: Record<string, SectionDescription>;

  constructor(descriptions: Record<string, SectionDescription> = sectionDescriptions) {
    this.descriptions = { ...descriptions };
  }

  // 获取模块描述
  getDescription(sectionId: string): SectionDescription | undefined {
    return this.descriptions[sectionId];
  }

  // 获取所有模块描述
  getAllDescriptions(): SectionDescription[] {
    return Object.values(this.descriptions);
  }

  // 获取启用的模块描述
  getEnabledDescriptions(enabledSections: string[]): SectionDescription[] {
    return enabledSections.map(sectionId => this.descriptions[sectionId]).filter(Boolean);
  }

  // 搜索模块
  searchSections(query: string): SectionDescription[] {
    const lowerQuery = query.toLowerCase();
    return Object.values(this.descriptions).filter(
      desc =>
        desc.title.toLowerCase().includes(lowerQuery) ||
        desc.description.toLowerCase().includes(lowerQuery) ||
        desc.features.some(feature => feature.toLowerCase().includes(lowerQuery))
    );
  }

  // 获取相关模块
  getRelatedSections(sectionId: string): SectionDescription[] {
    const section = this.descriptions[sectionId];
    if (!section) return [];

    return section.relatedSections.map(relatedId => this.descriptions[relatedId]).filter(Boolean);
  }

  // 验证描述完整性
  validateDescriptions(): { isValid: boolean; warnings: string[] } {
    const warnings: string[] = [];

    Object.entries(this.descriptions).forEach(([id, desc]) => {
      if (!desc.title) warnings.push(`模块 ${id} 缺少标题`);
      if (!desc.description) warnings.push(`模块 ${id} 缺少描述`);
      if (!desc.detailedDescription) warnings.push(`模块 ${id} 缺少详细描述`);
      if (!desc.features || desc.features.length === 0) warnings.push(`模块 ${id} 缺少功能列表`);
      if (!desc.useCases || desc.useCases.length === 0) warnings.push(`模块 ${id} 缺少用例列表`);
    });

    return {
      isValid: warnings.length === 0,
      warnings,
    };
  }
}

// 全局描述管理器实例
export const descriptionManager = new DescriptionManager();

// React Hook for using section descriptions
import { useMemo } from 'react';  // TODO: Check if this import is used
// TODO: Check if this import is used
export const useSectionDescriptions = (sectionIds?: string[]) => {
  return useMemo(() => {
    if (sectionIds) {
      return sectionIds
        .map(id => descriptionManager.getDescription(id))
        .filter(Boolean) as SectionDescription[];
    }
    return descriptionManager.getAllDescriptions();
  }, [sectionIds]);
};

export const useSectionDescription = (sectionId: string) => {
  return useMemo(() => {
    return descriptionManager.getDescription(sectionId);
  }, [sectionId]);
};
