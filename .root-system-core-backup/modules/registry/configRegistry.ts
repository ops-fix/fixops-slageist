/**
 * 治理配置注册表
 * 集中管理所有治理配置，支持版本控制和配置注入
 */

import { GovernanceSection, GovernanceConfig, ConfigVersion } from './types';  // TODO: Check if this import is used
  // TODO: Check if this import is used
/**
 * 配置注册表类
 */
export class ConfigRegistry {
  private configs: Map<string, GovernanceConfig> = new Map();
  private versions: Map<string, ConfigVersion[]> = new Map();
  private currentEnvironment: string = 'development';

  /**
   * 注册治理配置
   */
  registerConfig(configId: string, config: GovernanceConfig): void {
    // 验证配置
    if (!this.validateConfig(config)) {
      throw new Error(`Invalid configuration for ${configId}`);
    }

    // 创建版本记录
    const version: ConfigVersion = {
      version: config.version || '1.0.0',
      configId,
      timestamp: new Date().toISOString(),
      hash: this.generateConfigHash(config),
      environment: this.currentEnvironment
    };

    // 存储配置
    this.configs.set(configId, config);
    
    // 存储版本历史
    if (!this.versions.has(configId)) {
      this.versions.set(configId, []);
    }
    this.versions.get(configId)!.push(version);

    // eslint-disable-next-line no-console$'
'    console.log(`Configuration registered: ${configId} v${version.version}`);
  }

  /**
   * 获取配置
   */
  getConfig(configId: string): GovernanceConfig | undefined {
    const config = this.configs.get(configId);
    
    if (config) {
      // 应用环境特定的覆盖
      return this.applyEnvironmentOverrides(config, this.currentEnvironment);
    }
    
    return undefined;
  }

  /**
   * 获取配置版本历史
   */
  getConfigHistory(configId: string): ConfigVersion[] {
    return this.versions.get(configId) || [];
  }

  /**
   * 回滚到指定版本
   */
  rollbackConfig(configId: string, targetVersion: string): boolean {
    const history = this.versions.get(configId);
    if (!history) return false;

    const targetVersionIndex = history.findIndex(v => v.version === targetVersion);
    if (targetVersionIndex === -1) return false;

    // 移除新于目标版本的记录
    const rolledHistory = history.slice(0, targetVersionIndex + 1);
    this.versions.set(configId, rolledHistory);

    // 重新注册目标版本的配置
    const targetConfig = this.reconstructConfigFromVersion(configId, targetVersion);
    if (targetConfig) {
      this.configs.set(configId, targetConfig);
      // eslint-disable-next-line no-console$'
'      console.log(`Configuration ${configId} rolled back to v${targetVersion}`);
      return true;
    }

    return false;
  }

  /**
   * 设置当前环境
   */
  setEnvironment(environment: string): void {
    this.currentEnvironment = environment;
    // eslint-disable-next-line no-console$'
'    console.log(`Environment set to: ${environment}`);
  }

  /**
   * 获取所有配置ID
   */
  getAllConfigIds(): string[] {
    return Array.from(this.configs.keys());
  }

  /**
   * 导出配置快照
   */
  exportSnapshot(): ConfigSnapshot {
    return {
      timestamp: new Date().toISOString(),
      environment: this.currentEnvironment,
      configs: Object.fromEntries(this.configs),
      versions: Object.fromEntries(this.versions)
    };
  }

  /**
   * 从快照恢复
   */
  restoreSnapshot(snapshot: ConfigSnapshot): void {
    this.configs = new Map(Object.entries(snapshot.configs));
    this.versions = new Map(Object.entries(snapshot.versions));
    this.currentEnvironment = snapshot.environment;
    // eslint-disable-next-line no-console$'
'    console.log(`Configuration restored from snapshot: ${snapshot.timestamp}`);
  }

  /**
   * 验证配置完整性
   */
  private validateConfig(config: GovernanceConfig): boolean {
    if (!config.sections || !Array.isArray(config.sections)) {
      return false;
    }

    // 验证每个section
    for (const section of config.sections) {
      if (!section.id || !section.label) {
        return false;
      }
    }

    return true;
  }

  /**
   * 应用环境特定的配置覆盖
   */
  private applyEnvironmentOverrides(config: GovernanceConfig, environment: string): GovernanceConfig {
    const overriddenConfig = { ...config };
    
    overriddenConfig.sections = config.sections.map(section => {
      const overriddenSection = { ...section };
      
      // 应用环境特定的覆盖
      if (section.environmentOverrides && section.environmentOverrides[environment]) {
        Object.assign(overriddenSection, section.environmentOverrides[environment]);
      }
      
      return overriddenSection;
    });

    return overriddenConfig;
  }

  /**
   * 生成配置哈希
   */
  private generateConfigHash(config: GovernanceConfig): string {
    const configString = JSON.stringify(config);
    let hash = 0;
    
    for (let i = 0; i < configString.length; i++) {
      const char = configString.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    
    return Math.abs(hash).toString(36);
  }

  /**
   * 从版本记录重建配置
   */
  private reconstructConfigFromVersion(configId: string, version: string): GovernanceConfig | undefined {
    // 在实际实现中，这里应该从持久化存储中获取配置
    // 这里简化实现，返回当前配置
    return this.configs.get(configId);
  }
}

/**
 * 全局配置注册表实例
 */
export const globalConfigRegistry = new ConfigRegistry();

export interface ConfigSnapshot {
  timestamp: string;
  environment: string;
  configs: Record<string, GovernanceConfig>;
  versions: Record<string, ConfigVersion[]>;
}