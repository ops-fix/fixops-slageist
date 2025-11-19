/**
 * Architect 政策加載器
 * 從 architect/ 目錄讀取政策配置並轉換為 Core 可執行的格式
 */

import { governanceLogger } from '../../observability/governanceLogger'; // TODO: Check if this import is used
import { systemMetrics } from '../../observability/metricsCollector';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * Architect 級別
 */
export enum ArchitectLevel {
  L1_EMBRYONIC = 'L1-embryonic',
  L2_JUVENILE = 'L2-juvenile',
  L3_ADOLESCENT = 'L3-adolescent',
  L4_MATURE = 'L4-mature',
  L5_TRANSCENDENT = 'L5-transcendent',
}

/**
 * 政策配置
 */
export interface ArchitectPolicyConfig {
  level: ArchitectLevel;
  version: string;
  gates: {
    security: GateConfig;
    compliance: GateConfig;
    performance: GateConfig;
    supplyChain: GateConfig;
  };
  modules: string[];
  capabilities: {
    autoHealing: boolean;
    selfEvolution: boolean;
    adaptiveLearning: boolean;
  };
}

/**
 * Gate 配置
 */
export interface GateConfig {
  enabled: boolean;
  threshold: number;
  policies: string[];
  autoFix: boolean;
}

/**
 * 加載結果
 */
export interface PolicyLoadResult {
  success: boolean;
  level: ArchitectLevel;
  config?: ArchitectPolicyConfig;
  error?: string;
  timestamp: number;
}

/**
 * Architect 政策加載器類
 */
export class ArchitectPolicyLoader {
  private currentLevel: ArchitectLevel = ArchitectLevel.L1_EMBRYONIC;
  private loadedConfig?: ArchitectPolicyConfig;

  constructor() {
    governanceLogger.info('Architect 政策加載器已初始化');
  }

  /**
   * 加載指定級別的政策
   */
  async loadPolicies(
    level: ArchitectLevel = ArchitectLevel.L1_EMBRYONIC
  ): Promise<PolicyLoadResult> {
    const startTime = Date.now();

    governanceLogger.info('加載 Architect 政策', { level });

    try {
      // 實際實現應該從文件系統讀取
      // const configPath = `../../../architect/${level}/configs/governance.yaml`;
      // const config = await this.readYAMLConfig(configPath);

      // 暫時使用默認配置
      const config = this.getDefaultConfigForLevel(level);

      this.loadedConfig = config;
      this.currentLevel = level;

      governanceLogger.info('Architect 政策加載成功', {
        level,
        modules: config.modules.length,
        duration: Date.now() - startTime,
      });

      systemMetrics.recordValue('architect_policy_loaded', 1, {
        level,
        success: true,
      });

      return {
        success: true,
        level,
        config,
        timestamp: Date.now(),
      };
    } catch (error) {
      governanceLogger.error('Architect 政策加載失敗', {
        level,
        error: (error as Error).message,
      });

      return {
        success: false,
        level,
        error: (error as Error).message,
        timestamp: Date.now(),
      };
    }
  }

  /**
   * 獲取當前級別
   */
  getCurrentLevel(): ArchitectLevel {
    return this.currentLevel;
  }

  /**
   * 獲取當前配置
   */
  getCurrentConfig(): ArchitectPolicyConfig | undefined {
    return this.loadedConfig;
  }

  /**
   * 檢查是否可以升級到下一級別
   */
  async canUpgradeToNextLevel(): Promise<{
    canUpgrade: boolean;
    currentLevel: ArchitectLevel;
    nextLevel?: ArchitectLevel;
    requirements: Array<{
      name: string;
      met: boolean;
      description: string;
    }>;
  }> {
    const nextLevel = this.getNextLevel(this.currentLevel);

    if (!nextLevel) {
      return {
        canUpgrade: false,
        currentLevel: this.currentLevel,
        requirements: [
          {
            name: 'max_level',
            met: true,
            description: '已達到最高級別',
          },
        ],
      };
    }

    // 檢查升級要求
    const requirements = await this.checkUpgradeRequirements(this.currentLevel, nextLevel);
    const canUpgrade = requirements.every(r => r.met);

    return {
      canUpgrade,
      currentLevel: this.currentLevel,
      nextLevel,
      requirements,
    };
  }

  /**
   * 升級到下一級別
   */
  async upgradeToNextLevel(): Promise<PolicyLoadResult> {
    const upgradeCheck = await this.canUpgradeToNextLevel();

    if (!upgradeCheck.canUpgrade) {
      throw new Error('未滿足升級要求');
    }

    if (!upgradeCheck.nextLevel) {
      throw new Error('已達到最高級別');
    }

    governanceLogger.info('執行升級', {
      from: this.currentLevel,
      to: upgradeCheck.nextLevel,
    });

    return await this.loadPolicies(upgradeCheck.nextLevel);
  }

  /**
   * 獲取級別的默認配置
   */
  private getDefaultConfigForLevel(level: ArchitectLevel): ArchitectPolicyConfig {
    const baseConfig = {
      level,
      version: '1.0.0',
      gates: {
        security: {
          enabled: true,
          threshold: 0.8,
          policies: ['zero-trust', 'mtls', 'rbac'],
          autoFix: true,
        },
        compliance: {
          enabled: true,
          threshold: 0.9,
          policies: ['naming-convention', 'module-conflict'],
          autoFix: true,
        },
        performance: {
          enabled: true,
          threshold: 0.7,
          policies: ['latency-check', 'resource-usage'],
          autoFix: false,
        },
        supplyChain: {
          enabled: true,
          threshold: 0.95,
          policies: ['sbom-required', 'signature-verification'],
          autoFix: false,
        },
      },
      modules: [],
      capabilities: {
        autoHealing: false,
        selfEvolution: false,
        adaptiveLearning: false,
      },
    };

    switch (level) {
      case ArchitectLevel.L1_EMBRYONIC:
        return {
          ...baseConfig,
          modules: [
            'canonical-engine',
            'gate-topology',
            'policy-execution',
            'supply-chain-integrity',
            'zero-trust-security',
            'observability',
            'dna-gene-library',
            'self-healing-engine',
            'event-bus',
            'governance-trigger',
            'conflict-detector',
            'selection-transformer',
            'identity-validator',
            'ownership-tracker',
            'evolution-engine',
          ],
          capabilities: {
            autoHealing: true,
            selfEvolution: false,
            adaptiveLearning: false,
          },
        };

      case ArchitectLevel.L2_JUVENILE:
        return {
          ...baseConfig,
          modules: [
            ...baseConfig.modules,
            'service-mesh',
            'nats-jetstream',
            'sensor-cell',
            'reflex-cell',
            'memory-cell',
            'learning-cell',
            'application-governance',
            'workload-governance',
          ],
          capabilities: {
            autoHealing: true,
            selfEvolution: true,
            adaptiveLearning: false,
          },
        };

      case ArchitectLevel.L3_ADOLESCENT:
        return {
          ...baseConfig,
          capabilities: {
            autoHealing: true,
            selfEvolution: true,
            adaptiveLearning: true,
          },
        };

      default:
        return baseConfig;
    }
  }

  /**
   * 獲取下一級別
   */
  private getNextLevel(currentLevel: ArchitectLevel): ArchitectLevel | null {
    const levels = [
      ArchitectLevel.L1_EMBRYONIC,
      ArchitectLevel.L2_JUVENILE,
      ArchitectLevel.L3_ADOLESCENT,
      ArchitectLevel.L4_MATURE,
      ArchitectLevel.L5_TRANSCENDENT,
    ];

    const currentIndex = levels.indexOf(currentLevel);
    if (currentIndex === -1 || currentIndex === levels.length - 1) {
      return null;
    }

    return levels[currentIndex + 1];
  }

  /**
   * 檢查升級要求
   */
  private async checkUpgradeRequirements(
    from: ArchitectLevel,
    to: ArchitectLevel
  ): Promise<Array<{ name: string; met: boolean; description: string }>> {
    const requirements = [];

    // L1 → L2 升級要求
    if (from === ArchitectLevel.L1_EMBRYONIC && to === ArchitectLevel.L2_JUVENILE) {
      requirements.push(
        {
          name: 'l1_modules_complete',
          met: true, // 實際應該檢查所有 L1 模塊是否正常運行
          description: '所有 L1 核心模塊運行正常',
        },
        {
          name: 'gate_latency',
          met: true, // 實際應該檢查 Gate 延遲 < 100ms
          description: 'Gate 延遲 < 100ms',
        },
        {
          name: 'api_latency',
          met: true,
          description: 'API 延遲 < 200ms',
        },
        {
          name: 'availability',
          met: true,
          description: '可用性 > 99.99%',
        },
        {
          name: 'service_mesh_ready',
          met: false, // L2 需要 Service Mesh
          description: 'Service Mesh (Istio) 已準備',
        }
      );
    }

    return requirements;
  }

  /**
   * 將 Architect 配置轉換為 Core 配置
   */
  convertToCorConfig(architectConfig: ArchitectPolicyConfig): any {
    return {
      governance: {
        architectLevel: architectConfig.level,
        version: architectConfig.version,
        autoRepair: {
          enabled: architectConfig.capabilities.autoHealing,
          strategy: 'recommended',
          requireApproval: false,
        },
        gates: {
          security: {
            enabled: architectConfig.gates.security.enabled,
            autoFix: architectConfig.gates.security.autoFix,
            policies: architectConfig.gates.security.policies,
          },
          compliance: {
            enabled: architectConfig.gates.compliance.enabled,
            autoFix: architectConfig.gates.compliance.autoFix,
            policies: architectConfig.gates.compliance.policies,
          },
          performance: {
            enabled: architectConfig.gates.performance.enabled,
            autoFix: architectConfig.gates.performance.autoFix,
            policies: architectConfig.gates.performance.policies,
          },
          supplyChain: {
            enabled: architectConfig.gates.supplyChain.enabled,
            autoFix: architectConfig.gates.supplyChain.autoFix,
            policies: architectConfig.gates.supplyChain.policies,
          },
        },
      },
    };
  }
}

// 全局實例
export const architectPolicyLoader = new ArchitectPolicyLoader();
