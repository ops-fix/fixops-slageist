/**
 * 01-core/lifecycle - 生命週期管理模塊
 * 單一職責：系統生命週期管理、服務健康監控、自動重啟
 * 完整閉環：包含監控、恢復、通知、狀態管理
 */

import { Router, Request, Response } from 'express';
import { Pool } from 'pg';
import { RedisClientType } from 'redis';
import { EventEmitter } from 'events';

// ==================== 類型定義 ====================
interface ServiceStatus {
  id: string;
  name: string;
  status: 'healthy' | 'unhealthy' | 'starting' | 'stopping' | 'unknown';
  lastCheck: Date;
  uptime: number;
  errorCount: number;
  lastError?: string;
  metadata: Record<string, any>;
}

interface HealthCheck {
  name: string;
  url?: string;
  command?: string;
  timeout: number;
  interval: number;
  retries: number;
}

interface LifecycleEvent {
  type: 'service_start' | 'service_stop' | 'service_restart' | 'health_check' | 'recovery_action';
  serviceId: string;
  timestamp: Date;
  details: Record<string, any>;
}

interface RecoveryAction {
  type: 'restart' | 'scale' | 'alert' | 'failover';
  condition: string;
  config: Record<string, any>;
}

// ==================== 生命週期服務核心 ====================
class LifecycleService extends EventEmitter {
  private services = new Map<string, ServiceStatus>();
  private healthChecks = new Map<string, HealthCheck>();
  private recoveryActions = new Map<string, RecoveryAction[]>();
  private monitoringActive = true;

  constructor(
    private pool: Pool,
    private redis: RedisClientType
  ) {
    super();
    this.initializeTables();
    this.startMonitoring();
    this.setupEventListeners();
  }

  // 初始化數據表
  private async initializeTables(): Promise<void> {
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS service_registry (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) UNIQUE NOT NULL,
        type VARCHAR(100) NOT NULL,
        endpoint VARCHAR(255),
        health_check_config JSONB,
        recovery_config JSONB,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS service_health_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        service_id UUID REFERENCES service_registry(id),
        status VARCHAR(50) NOT NULL,
        response_time INTEGER,
        error_message TEXT,
        metadata JSONB,
        checked_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS lifecycle_events (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        event_type VARCHAR(100) NOT NULL,
        service_id UUID REFERENCES service_registry(id),
        details JSONB,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_health_logs_service ON service_health_logs(service_id);
      CREATE INDEX IF NOT EXISTS idx_health_logs_time ON service_health_logs(checked_at);
      CREATE INDEX IF NOT EXISTS idx_lifecycle_events_type ON lifecycle_events(event_type);
    `);
  }

  // 註冊服務
  async registerService(
    name: string,
    type: string,
    endpoint: string,
    healthCheck: HealthCheck,
    recoveryActions: RecoveryAction[] = []
  ): Promise<string> {
    const result = await this.pool.query(
      `INSERT INTO service_registry (name, type, endpoint, health_check_config, recovery_config)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [name, type, endpoint, JSON.stringify(healthCheck), JSON.stringify(recoveryActions)]
    );

    const serviceId = result.rows[0].id;

    // 初始化服務狀態
    this.services.set(serviceId, {
      id: serviceId,
      name,
      status: 'unknown',
      lastCheck: new Date(),
      uptime: 0,
      errorCount: 0,
      metadata: {},
    });

    this.healthChecks.set(serviceId, healthCheck);
    this.recoveryActions.set(serviceId, recoveryActions);

    await this.logEvent({
      type: 'service_start',
      serviceId,
      timestamp: new Date(),
      details: { name, type, endpoint },
    });

    // 發布服務註冊事件
    await this.redis.publish(
      'lifecycle-events',
      JSON.stringify({
        type: 'service_registered',
        serviceId,
        name,
        timestamp: new Date(),
      })
    );

    return serviceId;
  }

  // 執行健康檢查
  async performHealthCheck(serviceId: string): Promise<ServiceStatus> {
    const service = this.services.get(serviceId);
    const healthCheck = this.healthChecks.get(serviceId);

    if (!service || !healthCheck) {
      throw new Error(`Service ${serviceId} not found`);
    }

    const startTime = Date.now();
    let status: 'healthy' | 'unhealthy' = 'unhealthy';
    let errorMessage: string | undefined;
    let metadata: Record<string, any> = {};

    try {
      if (healthCheck.url) {
        // HTTP 健康檢查
        const response = await fetch(healthCheck.url, {
          method: 'GET',
          signal: AbortSignal.timeout(healthCheck.timeout),
        });

        if (response.ok) {
          status = 'healthy';
          metadata = {
            statusCode: response.status,
            contentType: response.headers.get('content-type'),
          };
        } else {
          errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        }
      } else if (healthCheck.command) {
        // 命令行健康檢查
        const { exec } = await import('child_process');
        const { promisify } = await import('util');
        const execAsync = promisify(exec);

        await execAsync(healthCheck.command, { timeout: healthCheck.timeout });
        status = 'healthy';
        metadata = { command: healthCheck.command };
      }
    } catch (error: any) {
      errorMessage = error.message;
      service.errorCount++;
    }

    const responseTime = Date.now() - startTime;

    // 更新服務狀態
    service.status = status;
    service.lastCheck = new Date();
    if (status === 'healthy') {
      service.uptime += Date.now() - service.lastCheck.getTime();
    }
    if (errorMessage) {
      service.lastError = errorMessage;
    }
    service.metadata = { ...service.metadata, ...metadata };

    // 記錄健康檢查結果
    await this.pool.query(
      `INSERT INTO service_health_logs (service_id, status, response_time, error_message, metadata)
       VALUES ($1, $2, $3, $4, $5)`,
      [serviceId, status, responseTime, errorMessage, JSON.stringify(metadata)]
    );

    // 觸發恢復動作（如果需要）
    if (status === 'unhealthy') {
      await this.triggerRecoveryActions(serviceId, service);
    }

    this.emit('healthCheckCompleted', { serviceId, status, responseTime });

    return service;
  }

  // 觸發恢復動作
  private async triggerRecoveryActions(serviceId: string, service: ServiceStatus): Promise<void> {
    const actions = this.recoveryActions.get(serviceId) || [];

    for (const action of actions) {
      try {
        await this.executeRecoveryAction(serviceId, action, service);

        await this.logEvent({
          type: 'recovery_action',
          serviceId,
          timestamp: new Date(),
          details: { action: action.type, config: action.config },
        });
      } catch (error: any) {
        console.error(`Recovery action failed for ${serviceId}:`, error);
      }
    }
  }

  // 執行具體恢復動作
  private async executeRecoveryAction(
    serviceId: string,
    action: RecoveryAction,
    service: ServiceStatus
  ): Promise<void> {
    switch (action.type) {
      case 'restart':
        await this.restartService(serviceId);
        break;

      case 'scale':
        await this.scaleService(serviceId, action.config.instances || 1);
        break;

      case 'alert':
        await this.sendAlert(serviceId, service, action.config);
        break;

      case 'failover':
        await this.performFailover(serviceId, action.config);
        break;

      default:
        console.warn(`Unknown recovery action: ${action.type}`);
    }
  }

  // 重啟服務
  private async restartService(serviceId: string): Promise<void> {
    const service = this.services.get(serviceId);
    if (!service) return;

    service.status = 'starting';

    // 發布重啟命令到消息隊列
    await this.redis.publish(
      'service-commands',
      JSON.stringify({
        command: 'restart',
        serviceId: serviceId,
        timestamp: new Date(),
      })
    );

    await this.logEvent({
      type: 'service_restart',
      serviceId,
      timestamp: new Date(),
      details: { reason: 'automatic_recovery' },
    });
  }

  // 擴展服務
  private async scaleService(serviceId: string, instances: number): Promise<void> {
    await this.redis.publish(
      'service-commands',
      JSON.stringify({
        command: 'scale',
        serviceId: serviceId,
        instances: instances,
        timestamp: new Date(),
      })
    );
  }

  // 發送告警
  private async sendAlert(
    serviceId: string,
    service: ServiceStatus,
    config: Record<string, any>
  ): Promise<void> {
    const alert = {
      level: config.level || 'warning',
      service: service.name,
      status: service.status,
      errorCount: service.errorCount,
      lastError: service.lastError,
      timestamp: new Date(),
    };

    await this.redis.publish('alerts', JSON.stringify(alert));
  }

  // 執行故障轉移
  private async performFailover(serviceId: string, config: Record<string, any>): Promise<void> {
    await this.redis.publish(
      'service-commands',
      JSON.stringify({
        command: 'failover',
        serviceId: serviceId,
        targetNode: config.targetNode,
        timestamp: new Date(),
      })
    );
  }

  // 啟動監控
  private startMonitoring(): void {
    const checkInterval = setInterval(async () => {
      if (!this.monitoringActive) return;

      const promises = Array.from(this.healthChecks.keys()).map(serviceId =>
        this.performHealthCheck(serviceId).catch(error =>
          console.error(`Health check failed for ${serviceId}:`, error)
        )
      );

      await Promise.all(promises);
    }, 30000); // 每30秒檢查一次

    // 清理定時器
    process.on('SIGINT', () => {
      clearInterval(checkInterval);
      this.monitoringActive = false;
    });
  }

  // 設置事件監聽器
  private setupEventListeners(): void {
    this.on('healthCheckCompleted', async data => {
      // 可以添加自定義邏輯，如統計、通知等
    });
  }

  // 記錄生命週期事件
  private async logEvent(event: LifecycleEvent): Promise<void> {
    await this.pool.query(
      `INSERT INTO lifecycle_events (event_type, service_id, details)
       VALUES ($1, $2, $3)`,
      [event.type, event.serviceId, JSON.stringify(event.details)]
    );
  }

  // 獲取服務狀態
  getServiceStatus(serviceId: string): ServiceStatus | undefined {
    return this.services.get(serviceId);
  }

  // 獲取所有服務狀態
  getAllServiceStatus(): ServiceStatus[] {
    return Array.from(this.services.values());
  }

  // 停止監控
  stopMonitoring(): void {
    this.monitoringActive = false;
  }
}

// ==================== 路由處理器 ====================
class LifecycleRoutes {
  private router = Router();

  constructor(private lifecycleService: LifecycleService) {
    this.setupRoutes();
  }

  private setupRoutes(): void {
    // 獲取所有服務狀態
    this.router.get('/services', (req: Request, res: Response) => {
      const services = this.lifecycleService.getAllServiceStatus();
      res.json({ services });
    });

    // 獲取特定服務狀態
    this.router.get('/services/:serviceId', (req: Request, res: Response) => {
      const serviceId = req.params.serviceId;
      const service = this.lifecycleService.getServiceStatus(serviceId);

      if (!service) {
        return res.status(404).json({ error: 'Service not found' });
      }

      res.json({ service });
    });

    // 手動觸發健康檢查
    this.router.post('/services/:serviceId/health-check', async (req: Request, res: Response) => {
      try {
        const serviceId = req.params.serviceId;
        const result = await this.lifecycleService.performHealthCheck(serviceId);
        res.json({ result });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    });

    // 註冊新服務
    this.router.post('/services', async (req: Request, res: Response) => {
      try {
        const { name, type, endpoint, healthCheck, recoveryActions } = req.body;

        const serviceId = await this.lifecycleService.registerService(
          name,
          type,
          endpoint,
          healthCheck,
          recoveryActions
        );

        res.status(201).json({ serviceId });
      } catch (error: any) {
        res.status(400).json({ error: error.message });
      }
    });

    // 生命週期健康檢查
    this.router.get('/health', (req: Request, res: Response) => {
      const services = this.lifecycleService.getAllServiceStatus();
      const healthyCount = services.filter(s => s.status === 'healthy').length;
      const totalCount = services.length;

      res.json({
        module: '01-core/lifecycle',
        status: healthyCount === totalCount ? 'healthy' : 'degraded',
        services: {
          total: totalCount,
          healthy: healthyCount,
          unhealthy: totalCount - healthyCount,
        },
        timestamp: new Date().toISOString(),
      });
    });
  }

  getRouter(): Router {
    return this.router;
  }
}

// ==================== 模塊工廠 ====================
export class LifecycleModule {
  public readonly service: LifecycleService;
  public readonly routes: LifecycleRoutes;

  constructor(pool: Pool, redis: RedisClientType) {
    this.service = new LifecycleService(pool, redis);
    this.routes = new LifecycleRoutes(this.service);
  }

  getRouter(): Router {
    return this.routes.getRouter();
  }

  // 模塊健康檢查
  async healthCheck(): Promise<{ status: string; details: any }> {
    try {
      const services = this.service.getAllServiceStatus();
      const healthyCount = services.filter(s => s.status === 'healthy').length;

      return {
        status: healthyCount === services.length ? 'healthy' : 'degraded',
        details: {
          module: '01-core/lifecycle',
          servicesMonitored: services.length,
          healthyServices: healthyCount,
          timestamp: new Date().toISOString(),
        },
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        details: {
          module: '01-core/lifecycle',
          error: error instanceof Error ? error.message : String(error),
          timestamp: new Date().toISOString(),
        },
      };
    }
  }
}

// ==================== 導出 ====================
export default LifecycleModule;
export type { ServiceStatus, HealthCheck, LifecycleEvent, RecoveryAction };
