/**
 * 企业级治理模块配置管理
 * 平台级配置注入点，支持动态配置和类型安全
 */

import {
  SectionConfig,
  GovernanceConfig,
  ValidationRule,
  GlobalSettings,
  Status,
  Priority,
} from './types';

// 重新导出类型
export type { SectionConfig, GovernanceConfig, ValidationRule };

// 默认配置
export const defaultGovernanceConfig: GovernanceConfig = {
  version: '1.0.0',
  environment: 'testing', // 默认设置为测试环境
  globalSettings: {
    timeout: 30000,
    retryAttempts: 3,
    cacheEnabled: true,
    loggingLevel: 'info',
    auditEnabled: true,
    monitoringEnabled: true,
    security: {
      encryption: true,
      authentication: true,
      authorization: true,
      audit: true,
      compliance: true,
    },
  },
  sections: [
    {
      id: 'architecture-overview',
      name: '测试架构概览',
      description: '测试环境系统架构整体视图和健康状态监控',
      enabled: true,
      priority: Priority.HIGH,
      version: '1.0.0',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      metadata: {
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
              lastVerified: Date.now(),
            },
          ],
          auditTrail: true,
          evidenceRequired: true,
        },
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
                level: 'critical',
                value: 70,
                operator: 'lt',
                description: '架构健康度低于70%',
                action: 'alert',
              },
              {
                level: 'high',
                value: 80,
                operator: 'lt',
                description: '架构健康度低于80%',
                action: 'warning',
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
                level: 'high',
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
        refreshInterval: 5000,
        retentionPolicy: {
          type: 'metrics',
          duration: 90,
          compression: true,
          encryption: true,
        },
      },
      labels: ['core', 'monitoring'],
      icon: '📊',
    },
    {
      id: 'compliance-check',
      name: '测试合规检查',
      description: '测试环境自动化架构合规性检查和策略验证',
      enabled: true,
      priority: Priority.HIGH,
      version: '1.0.0',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      metadata: {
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
              lastVerified: Date.now(),
            },
          ],
          auditTrail: true,
          evidenceRequired: true,
        },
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
                level: 'critical',
                value: 80,
                operator: 'lt',
                description: '合规评分低于80%',
                action: 'alert',
              },
            ],
            collectionInterval: 60000,
            retentionPeriod: 90,
          },
        ],
        alerts: [],
        refreshInterval: 60000,
      },
      labels: ['security', 'audit'],
      icon: '🛡️',
    },
  ],
  channels: [],
  retentionPolicies: [
    {
      type: 'logs',
      duration: 30,
      compression: true,
      encryption: true,
    },
    {
      type: 'metrics',
      duration: 90,
      compression: true,
      encryption: true,
    },
  ],
  security: {
    encryption: true,
    authentication: true,
    authorization: true,
    audit: true,
    compliance: true,
  },
};

// 配置管理类
export class ConfigManager {
  private config: GovernanceConfig;
  private listeners: Array<(config: GovernanceConfig) => void> = [];

  constructor(initialConfig: GovernanceConfig = defaultGovernanceConfig) {
    this.config = { ...initialConfig };
  }

  // 获取配置
  getConfig(): GovernanceConfig {
    return { ...this.config };
  }

  // 更新配置
  updateConfig(updates: Partial<GovernanceConfig>): void {
    this.config = {
      ...this.config,
      ...updates,
      sections: updates.sections || this.config.sections,
      channels: updates.channels || this.config.channels,
    };
    this.notifyListeners();
  }

  // 启用/禁用模块
  toggleSection(sectionId: string, enabled: boolean): void {
    this.config.sections = this.config.sections.map(section =>
      section.id === sectionId
        ? {
            ...section,
            enabled,
            updatedAt: Date.now(),
          }
        : section
    );
    this.notifyListeners();
  }

  // 添加监听器
  addListener(listener: (config: GovernanceConfig) => void): void {
    this.listeners.push(listener);
  }

  // 移除监听器
  removeListener(listener: (config: GovernanceConfig) => void): void {
    this.listeners = this.listeners.filter(l => l !== listener);
  }

  // 通知监听器
  private notifyListeners(): void {
    this.listeners.forEach(listener => listener(this.getConfig()));
  }

  // 验证配置
  validateConfig(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!this.config.version) {
      errors.push('配置版本号不能为空');
    }

    if (!this.config.sections || this.config.sections.length === 0) {
      errors.push('必须配置至少一个治理模块');
    }

    // 检查重复ID
    const sectionIds = this.config.sections.map(s => s.id);
    const duplicateIds = sectionIds.filter((id, index) => sectionIds.indexOf(id) !== index);
    if (duplicateIds.length > 0) {
      errors.push(`存在重复的模块ID: ${duplicateIds.join(', ')}`);
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

// 全局配置管理器实例
export const configManager = new ConfigManager();

// 配置上下文和Hook
import { createContext, useContext, useEffect, useState } from 'react';  // TODO: Check if this import is used
// TODO: Check if this import is used
const ConfigContext = createContext<{
  config: GovernanceConfig;
  updateConfig: (updates: Partial<GovernanceConfig>) => void;
  toggleSection: (sectionId: string, enabled: boolean) => void;
} | null>(null);

export const ConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<GovernanceConfig>(configManager.getConfig());

  useEffect(() => {
    const handleConfigChange = (newConfig: GovernanceConfig) => {
      setConfig(newConfig);
    };

    configManager.addListener(handleConfigChange);
    return () => configManager.removeListener(handleConfigChange);
  }, []);

  const updateConfig = (updates: Partial<GovernanceConfig>) => {
    configManager.updateConfig(updates);
  };

  const toggleSection = (sectionId: string, enabled: boolean) => {
    configManager.toggleSection(sectionId, enabled);
  };

  return (
    <ConfigContext.Provider value={{ config, updateConfig, toggleSection }}>
      {children}
    </ConfigContext.Provider>
  );
};

export const useConfig = () => {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error('useConfig must be used within a ConfigProvider');
  }
  return context;
};
