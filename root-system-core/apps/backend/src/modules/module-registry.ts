/**
 * 模塊註冊器 - 依賴注入容器
 * 單一職責：管理所有模塊的生命週期、依賴注入、路由註冊
 * 完整閉環：自動發現、初始化、健康檢查、優雅關閉
 */

import { Router } from 'express';
import { Pool } from 'pg';
import { RedisClientType } from 'redis';
import { EventEmitter } from 'events';

// 導入所有模塊
import IdentityModule from './01-core-identity';
import LifecycleModule from './01-core-lifecycle';
import IntelligenceAgentsModule from './02-intelligence-agents';

// ==================== 類型定義 ====================
interface ModuleDefinition {
  id: string;
  name: string;
  version: string;
  tier: string; // 01-core, 02-intelligence, 等等
  module: any;
  dependencies: string[];
  status: 'loading' | 'ready' | 'error' | 'stopped';
  healthCheck?: () => Promise<{ status: string; details: any }>;
}

interface DependencyGraph {
  [moduleId: string]: {
    dependencies: string[];
    dependents: string[];
  };
}

// ==================== 模塊註冊器核心 ====================
export class ModuleRegistryCore extends EventEmitter {
  private modules: Record<string, ModuleDefinition> = {};
  private dependencyGraph: DependencyGraph = {};
  private initializationOrder: string[] = [];
  private shutdownOrder: string[] = [];

  constructor(
    private pool: Pool,
    private redis: RedisClientType
  ) {
    super();
    this.setupShutdownHandlers();
  }

  // 註冊模塊
  registerModule(definition: Omit<ModuleDefinition, 'module' | 'status'>): void {
    const moduleDefinition: ModuleDefinition = {
      ...definition,
      module: null,
      status: 'loading',
    };

    this.modules[definition.id] = moduleDefinition;
    this.buildDependencyGraph();

    console.log(`📦 Registered module: ${definition.name} (${definition.id})`);
  }

  // 構建依賴圖
  private buildDependencyGraph(): void {
    this.dependencyGraph = {};

    // 初始化圖結構
    for (const moduleId in this.modules) {
      this.dependencyGraph[moduleId] = {
        dependencies: this.modules[moduleId].dependencies,
        dependents: [],
      };
    }

    // 構建反向依賴
    for (const moduleId in this.modules) {
      const deps = this.modules[moduleId].dependencies;
      for (const dep of deps) {
        if (this.dependencyGraph[dep]) {
          this.dependencyGraph[dep].dependents.push(moduleId);
        }
      }
    }

    // 計算初始化順序（拓撲排序）
    this.calculateInitializationOrder();
  }

  // 計算初始化順序
  private calculateInitializationOrder(): void {
    const visited = new Set<string>();
    const temp = new Set<string>();
    const order: string[] = [];

    const visit = (moduleId: string): void => {
      if (temp.has(moduleId)) {
        throw new Error(`Circular dependency detected involving ${moduleId}`);
      }

      if (!visited.has(moduleId)) {
        temp.add(moduleId);

        const deps = this.dependencyGraph[moduleId]?.dependencies || [];
        for (const dep of deps) {
          visit(dep);
        }

        temp.delete(moduleId);
        visited.add(moduleId);
        order.push(moduleId);
      }
    };

    for (const moduleId in this.modules) {
      visit(moduleId);
    }

    this.initializationOrder = order;
    this.shutdownOrder = [...order].reverse();

    console.log(`🔄 Initialization order: ${this.initializationOrder.join(' → ')}`);
  }

  // 初始化所有模塊
  async initializeModules(): Promise<void> {
    console.log('🚀 Starting module initialization...');

    for (const moduleId of this.initializationOrder) {
      await this.initializeModule(moduleId);
    }

    console.log('✅ All modules initialized successfully');
    this.emit('allModulesReady');
  }

  // 初始化單個模塊
  private async initializeModule(moduleId: string): Promise<void> {
    const definition = this.modules[moduleId];
    if (!definition) {
      throw new Error(`Module ${moduleId} not found`);
    }

    try {
      console.log(`⚡ Initializing ${definition.name}...`);

      // 檢查依賴
      await this.checkDependencies(moduleId);

      // 創建模塊實例
      definition.module = await this.createModuleInstance(definition);
      definition.status = 'ready';

      console.log(`✅ ${definition.name} initialized successfully`);

      // 發布模塊就緒事件
      await this.redis.publish(
        'module-events',
        JSON.stringify({
          type: 'module_ready',
          moduleId: definition.id,
          name: definition.name,
          timestamp: new Date(),
        })
      );

      this.emit('moduleReady', definition);
    } catch (error: any) {
      definition.status = 'error';
      console.error(
        `❌ Failed to initialize ${definition.name}:`,
        error instanceof Error ? error.message : String(error)
      );
      this.emit('moduleError', { definition, error });
      throw error;
    }
  }

  // 檢查模塊依賴
  private async checkDependencies(moduleId: string): Promise<void> {
    const deps = this.dependencyGraph[moduleId]?.dependencies || [];

    for (const depId of deps) {
      const depModule = this.modules[depId];
      if (!depModule || depModule.status !== 'ready') {
        throw new Error(`Dependency ${depId} is not ready for module ${moduleId}`);
      }
    }
  }

  // 創建模塊實例
  private async createModuleInstance(definition: ModuleDefinition): Promise<any> {
    switch (definition.id) {
      case '01-core-identity':
        return new IdentityModule(this.pool, this.redis);

      case '01-core-lifecycle':
        return new LifecycleModule(this.pool, this.redis);

      case '02-intelligence-agents':
        return new IntelligenceAgentsModule(this.pool, this.redis);

      default:
        throw new Error(`Unknown module: ${definition.id}`);
    }
  }

  // 創建路由器
  createRouter(): Router {
    const router = Router();

    // 為每個模塊註冊路由
    for (const moduleId of this.initializationOrder) {
      const definition = this.modules[moduleId];

      if (definition.status === 'ready' && definition.module.getRouter) {
        const moduleRouter = definition.module.getRouter();
        const basePath = this.getModuleBasePath(definition);

        router.use(basePath, moduleRouter);
        console.log(`🛤️  Registered routes for ${definition.name} at ${basePath}`);
      }
    }

    // 添加系統路由
    this.addSystemRoutes(router);

    return router;
  }

  // 獲取模塊基礎路徑
  private getModuleBasePath(definition: ModuleDefinition): string {
    const tierMap: Record<string, string> = {
      '01-core': '/core',
      '02-intelligence': '/intelligence',
      '03-ai-governance': '/governance',
      '04-platform': '/platform',
      '05-applications': '/apps',
    };

    const tierPath = tierMap[definition.tier] || `/${definition.tier}`;
    const moduleName = definition.id.split('-').slice(1).join('-');

    return `${tierPath}/${moduleName}`;
  }

  // 添加系統路由
  private addSystemRoutes(router: Router): void {
    // 系統健康檢查
    router.get('/system/health', async (req, res) => {
      const moduleHealth = await this.checkAllModulesHealth();
      const overallStatus = moduleHealth.every(m => m.status === 'healthy')
        ? 'healthy'
        : 'degraded';

      res.json({
        system: 'GitOps Autopilot Backend',
        status: overallStatus,
        modules: moduleHealth,
        timestamp: new Date().toISOString(),
      });
    });

    // 模塊列表
    router.get('/system/modules', (req, res) => {
      const moduleList = Object.values(this.modules).map(m => ({
        id: m.id,
        name: m.name,
        version: m.version,
        tier: m.tier,
        status: m.status,
        dependencies: m.dependencies,
      }));

      res.json({ modules: moduleList });
    });

    // 依賴圖
    router.get('/system/dependencies', (req, res) => {
      res.json({
        graph: this.dependencyGraph,
        initializationOrder: this.initializationOrder,
        shutdownOrder: this.shutdownOrder,
      });
    });

    console.log('🛤️  Registered system routes at /system/*');
  }

  // 檢查所有模塊健康狀態
  private async checkAllModulesHealth(): Promise<
    Array<{ id: string; name: string; status: string; details?: any }>
  > {
    const results = [];

    for (const moduleId in this.modules) {
      const definition = this.modules[moduleId];

      try {
        if (definition.module && definition.module.healthCheck) {
          const health = await definition.module.healthCheck();
          results.push({
            id: definition.id,
            name: definition.name,
            status: health.status,
            details: health.details,
          });
        } else {
          results.push({
            id: definition.id,
            name: definition.name,
            status: definition.status === 'ready' ? 'healthy' : 'unknown',
          });
        }
      } catch (error) {
        results.push({
          id: definition.id,
          name: definition.name,
          status: 'error',
          details: { error: error instanceof Error ? error.message : String(error) },
        });
      }
    }

    return results;
  }

  // 獲取模塊
  getModule(moduleId: string): any {
    const definition = this.modules[moduleId];
    return definition?.status === 'ready' ? definition.module : null;
  }

  // 優雅關閉
  async shutdown(): Promise<void> {
    console.log('🛑 Initiating graceful shutdown...');

    for (const moduleId of this.shutdownOrder) {
      const definition = this.modules[moduleId];

      if (definition.status === 'ready' && definition.module.shutdown) {
        try {
          console.log(`🔄 Shutting down ${definition.name}...`);
          await definition.module.shutdown();
          definition.status = 'stopped';
          console.log(`✅ ${definition.name} shut down successfully`);
        } catch (error) {
          console.error(`❌ Error shutting down ${definition.name}:`, error);
        }
      }
    }

    console.log('✅ All modules shut down');
  }

  // 設置關閉處理器
  private setupShutdownHandlers(): void {
    const shutdown = async (signal: string) => {
      console.log(`\n🔔 Received ${signal}, initiating shutdown...`);
      await this.shutdown();
      process.exit(0);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGUSR2', () => shutdown('SIGUSR2')); // nodemon restart
  }
}

// ==================== 模塊配置工廠 ====================
export class ModuleConfigurator {
  static createDefaultConfiguration(): Array<Omit<ModuleDefinition, 'module' | 'status'>> {
    return [
      // 01-core 模塊
      {
        id: '01-core-identity',
        name: 'Identity Management',
        version: '1.0.0',
        tier: '01-core',
        dependencies: [],
      },
      {
        id: '01-core-lifecycle',
        name: 'Lifecycle Management',
        version: '1.0.0',
        tier: '01-core',
        dependencies: [],
      },

      // 02-intelligence 模塊
      {
        id: '02-intelligence-agents',
        name: 'AI Agents Management',
        version: '1.0.0',
        tier: '02-intelligence',
        dependencies: ['01-core-identity', '01-core-lifecycle'],
      },
    ];
  }
}

// ==================== 便利函數 ====================
export async function createModuleRegistry(
  pool: Pool,
  redis: RedisClientType
): Promise<ModuleRegistryCore> {
  const registry = new ModuleRegistryCore(pool, redis);

  // 註冊默認模塊
  const defaultModules = ModuleConfigurator.createDefaultConfiguration();
  for (const moduleDef of defaultModules) {
    registry.registerModule(moduleDef);
  }

  // 初始化所有模塊
  await registry.initializeModules();

  return registry;
}

export default ModuleRegistryCore;
