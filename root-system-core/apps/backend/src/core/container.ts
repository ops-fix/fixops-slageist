/**
 * 🏗️ GitOps Autopilot - 依賴注入容器
 * 管理服務生命週期和依賴關係
 */

import { Pool } from 'pg';
import { createClient, RedisClientType } from 'redis';

/**
 * 服務接口定義
 */
export interface IService {
  name: string;
  initialize(): Promise<void>;
  destroy(): Promise<void>;
}

/**
 * 依賴注入容器
 */
export class DependencyContainer {
  private services = new Map<string, IService>();
  private instances = new Map<string, unknown>();
  private dependencies = new Map<string, string[]>();

  /**
   * 註冊服務
   */
  register<T extends IService>(
    name: string,
    serviceClass: new (...args: unknown[]) => T,
    dependencies: string[] = []
  ): void {
    this.services.set(name, new serviceClass());
    this.dependencies.set(name, dependencies);
  }

  /**
   * 解析服務
   */
  async resolve<T>(name: string): Promise<T> {
    if (this.instances.has(name)) {
      return this.instances.get(name) as T;
    }

    const service = this.services.get(name);
    if (!service) {
      throw new Error(`Service ${name} not found`);
    }

    // 解析依賴
    const deps = this.dependencies.get(name) || [];
    const _resolvedDeps = await Promise.all(deps.map(dep => this.resolve(dep)));

    // 初始化服務
    await service.initialize();
    this.instances.set(name, service);

    return service as T;
  }

  /**
   * 初始化所有服務
   */
  async initializeAll(): Promise<void> {
    const sortedServices = this.topologicalSort();

    for (const serviceName of sortedServices) {
      await this.resolve(serviceName);
    }
  }

  /**
   * 銷毀所有服務
   */
  async destroyAll(): Promise<void> {
    const instances = Array.from(this.instances.values());
    await Promise.all(
      instances.map(instance => {
        if (instance && typeof instance === 'object' && 'destroy' in instance) {
          const destroyFn = (instance as { destroy?: () => Promise<void> }).destroy;
          return destroyFn?.();
        }
        return Promise.resolve();
      })
    );

    this.instances.clear();
  }

  /**
   * 拓撲排序依賴
   */
  private topologicalSort(): string[] {
    const visited = new Set<string>();
    const temp = new Set<string>();
    const result: string[] = [];

    const visit = (serviceName: string) => {
      if (temp.has(serviceName)) {
        throw new Error(`Circular dependency detected: ${serviceName}`);
      }
      if (visited.has(serviceName)) return;

      temp.add(serviceName);
      const deps = this.dependencies.get(serviceName) || [];
      deps.forEach(visit);
      temp.delete(serviceName);
      visited.add(serviceName);
      result.push(serviceName);
    };

    this.services.forEach((_, serviceName) => visit(serviceName));
    return result;
  }
}

/**
 * 基礎設施服務：PostgreSQL
 */
export class DatabaseService implements IService {
  name = 'database';
  private pool: Pool | null = null;

  async initialize(): Promise<void> {
    const connectionString =
      process.env.DATABASE_URL || 'postgresql://postgres:postgres@database:5432/gitops';

    this.pool = new Pool({
      connectionString,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });

    // 測試連接
    await this.pool.query('SELECT 1');
    console.log('✅ Database service initialized');
  }

  async destroy(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
      console.log('🔌 Database service destroyed');
    }
  }

  getPool(): Pool {
    if (!this.pool) {
      throw new Error('Database not initialized');
    }
    return this.pool;
  }
}

/**
 * 基礎設施服務：Redis
 */
export class RedisService implements IService {
  name = 'redis';
  private client: RedisClientType | null = null;

  async initialize(): Promise<void> {
    const redisUrl = process.env.REDIS_URL || 'redis://event-bus:6379';

    this.client = createClient({ url: redisUrl });
    await this.client.connect();

    console.log('✅ Redis service initialized');
  }

  async destroy(): Promise<void> {
    if (this.client) {
      await this.client.disconnect();
      console.log('🔌 Redis service destroyed');
    }
  }

  getClient(): RedisClientType {
    if (!this.client) {
      throw new Error('Redis not initialized');
    }
    return this.client;
  }

  async publish(channel: string, message: string): Promise<void> {
    if (!this.client) return;
    await this.client.publish(channel, message);
  }

  async subscribe(channel: string, callback: (message: string) => void): Promise<void> {
    if (!this.client) return;
    await this.client.subscribe(channel, callback);
  }
}

/**
 * 全局容器實例
 */
export const container = new DependencyContainer();

/**
 * 初始化基礎設施服務
 */
export async function initializeInfrastructure(): Promise<void> {
  // 註冊基礎設施服務
  container.register('database', DatabaseService);
  container.register('redis', RedisService);

  // 初始化基礎設施
  await container.resolve<DatabaseService>('database');
  await container.resolve<RedisService>('redis');

  console.log('🏗️ Infrastructure services initialized');
}

/**
 * 優雅關閉
 */
export async function gracefulShutdown(): Promise<void> {
  console.log('🛑 Starting graceful shutdown...');
  await container.destroyAll();
  console.log('✅ Graceful shutdown completed');
}
