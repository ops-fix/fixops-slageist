/**
 * Heart Service L1 - Emotional Intelligence & System Wellness
 * 心臟服務 L1 層 - 情感智能與系統健康
 *
 * 提供系統情感狀態監控和健康管理功能
 */

import express, { Express, Request, Response } from 'express';
import Redis from 'ioredis';
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';

// Types
interface EmotionalState {
  mood: 'happy' | 'content' | 'neutral' | 'concerned' | 'stressed' | 'critical';
  energy: number; // 0-100
  stress: number; // 0-100
  satisfaction: number; // 0-100
  timestamp: Date;
}

interface SystemWellness {
  overall: number; // 0-100
  components: Record<string, number>;
  trends: WellnessTrend[];
  alerts: Alert[];
}

interface WellnessTrend {
  component: string;
  direction: 'improving' | 'stable' | 'degrading';
  change: number;
  period: '1h' | '24h' | '7d';
}

interface Alert {
  id: string;
  severity: 'info' | 'warning' | 'error' | 'critical';
  message: string;
  source: string;
  timestamp: Date;
  resolved: boolean;
}

interface HealthMetric {
  name: string;
  value: number;
  unit: string;
  threshold: { warning: number; critical: number };
  status: 'healthy' | 'warning' | 'critical';
}

class HeartService {
  private app: Express;
  private redis: Redis | null = null;
  private port: number;
  private emotionalState: EmotionalState;
  private systemWellness: SystemWellness;
  private healthMetrics: Map<string, HealthMetric> = new Map();
  private heartbeatInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.app = express();
    this.port = parseInt(process.env.HEART_PORT || '3012', 10);

    // 初始情感狀態
    this.emotionalState = {
      mood: 'neutral',
      energy: 75,
      stress: 25,
      satisfaction: 80,
      timestamp: new Date(),
    };

    // 初始系統健康狀態
    this.systemWellness = {
      overall: 85,
      components: {},
      trends: [],
      alerts: [],
    };

    this.setupMiddleware();
    this.setupRoutes();
    this.initRedis();
    this.startHeartbeat();
  }

  private setupMiddleware(): void {
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));

    // CORS
    this.app.use((_req, res, next) => {
      res.header('Access-Control-Allow-Origin', '*');
      res.header(
        'Access-Control-Allow-Headers',
        'Origin, X-Requested-With, Content-Type, Accept, Authorization'
      );
      res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      next();
    });
  }

  private async initRedis(): Promise<void> {
    try {
      const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
      this.redis = new Redis(redisUrl, {
        connectTimeout: 3000,
        lazyConnect: true,
        maxRetriesPerRequest: 1, // Reduce retries to prevent crash
        enableOfflineQueue: false, // Don't queue commands when offline
        retryDelayOnFailover: 100,
      });

      this.redis.on('connect', () => {
        console.log('💖 Heart connected to Redis');
        this.updateEmotionalState({ mood: 'content', energy: 85 });
      });

      this.redis.on('error', err => {
        console.warn(
          '💖 Heart Redis connection error (will continue in offline mode):',
          err.message
        );
        this.updateEmotionalState({ mood: 'concerned', stress: 60 });
        // 不要讓Redis錯誤影響服務運行
        this.redis = null;
      });

      // 嘗試連接Redis，如果失敗就切換到離線模式
      try {
        await this.redis.connect();
        await this.subscribeToHealthEvents();
      } catch (_error) {
        console.warn('💖 Heart failed to connect to Redis, running in offline mode');
        this.redis = null;
        this.updateEmotionalState({ mood: 'neutral', stress: 30 });
      }
    } catch (_error) {
      console.warn('💖 Heart Redis initialization failed, running in offline mode');
      this.redis = null;
      this.updateEmotionalState({ mood: 'neutral', stress: 30 });
    }
  }

  private async subscribeToHealthEvents(): Promise<void> {
    if (!this.redis) return;

    const subscriber = this.redis.duplicate();
    await subscriber.subscribe('service.health', 'system.alert', 'wellness.update');

    subscriber.on('message', (channel, message) => {
      this.processHealthEvent(channel, JSON.parse(message));
    });
  }

  private processHealthEvent(channel: string, data: any): void {
    console.log(`💖 Heart processing health event: ${channel}`, data);

    switch (channel) {
      case 'service.health':
        this.updateServiceHealth(data);
        break;
      case 'system.alert':
        this.processSystemAlert(data);
        break;
      case 'wellness.update':
        this.updateSystemWellness(data);
        break;
    }
  }

  private updateServiceHealth(data: any): void {
    const { service, health } = data;
    this.systemWellness.components[service] = health;

    // 重新計算整體健康度
    this.calculateOverallWellness();

    // 根據健康狀況調整情感狀態
    if (health < 50) {
      this.updateEmotionalState({ mood: 'stressed', stress: 80 });
    } else if (health > 90) {
      this.updateEmotionalState({ mood: 'happy', energy: 95 });
    }
  }

  private processSystemAlert(data: any): void {
    const alert: Alert = {
      id: uuidv4(),
      severity: data.severity || 'warning',
      message: data.message,
      source: data.source,
      timestamp: new Date(),
      resolved: false,
    };

    this.systemWellness.alerts.push(alert);

    // 情感狀態響應警報
    switch (alert.severity) {
      case 'critical':
        this.updateEmotionalState({ mood: 'critical', stress: 95, energy: 30 });
        break;
      case 'error':
        this.updateEmotionalState({ mood: 'stressed', stress: 70 });
        break;
      case 'warning':
        this.updateEmotionalState({ mood: 'concerned', stress: 45 });
        break;
    }
  }

  private updateSystemWellness(data: any): void {
    this.systemWellness = { ...this.systemWellness, ...data };
    this.calculateOverallWellness();
  }

  private calculateOverallWellness(): void {
    const components = Object.values(this.systemWellness.components);
    if (components.length === 0) {
      this.systemWellness.overall = 50;
      return;
    }

    const average = components.reduce((sum, health) => sum + health, 0) / components.length;
    this.systemWellness.overall = Math.round(average);
  }

  private updateEmotionalState(updates: Partial<EmotionalState>): void {
    this.emotionalState = {
      ...this.emotionalState,
      ...updates,
      timestamp: new Date(),
    };

    // 發布情感狀態變化事件
    if (this.redis) {
      this.redis.publish('heart.emotional_state', JSON.stringify(this.emotionalState));
    }
  }

  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      this.performHeartbeat();
    }, 10000); // 每10秒一次心跳
  }

  private async performHeartbeat(): Promise<void> {
    // 檢查系統組件健康狀況
    await this.checkSystemComponents();

    // 更新健康指標
    this.updateHealthMetrics();

    // 發布心跳事件
    if (this.redis) {
      this.redis.publish(
        'heart.heartbeat',
        JSON.stringify({
          timestamp: new Date(),
          emotionalState: this.emotionalState,
          systemWellness: this.systemWellness,
          metrics: Array.from(this.healthMetrics.values()),
        })
      );
    }
  }

  private async checkSystemComponents(): Promise<void> {
    const services = [
      { name: 'brain', url: 'http://localhost:3011/health' },
      { name: 'identity', url: 'http://localhost:3001/health' },
      { name: 'eventing', url: 'http://localhost:6379' },
      { name: 'fixops-slageist', url: 'http://localhost:3010/health' },
    ];

    for (const service of services) {
      try {
        if (service.name === 'eventing') {
          // Redis health check
          if (this.redis && this.redis.status === 'ready') {
            this.systemWellness.components[service.name] = 100;
          } else {
            this.systemWellness.components[service.name] = 0;
          }
        } else {
          const response = await axios.get(service.url, { timeout: 2000 });
          this.systemWellness.components[service.name] = response.status === 200 ? 100 : 50;
        }
      } catch (error) {
        this.systemWellness.components[service.name] = 0;
      }
    }

    this.calculateOverallWellness();
  }

  private updateHealthMetrics(): void {
    const uptime = process.uptime();
    const memUsage = process.memoryUsage();

    this.healthMetrics.set('uptime', {
      name: 'uptime',
      value: uptime,
      unit: 'seconds',
      threshold: { warning: 0, critical: 0 },
      status: 'healthy',
    });

    this.healthMetrics.set('memory', {
      name: 'memory',
      value: Math.round(memUsage.heapUsed / 1024 / 1024),
      unit: 'MB',
      threshold: { warning: 100, critical: 200 },
      status:
        memUsage.heapUsed > 200 * 1024 * 1024
          ? 'critical'
          : memUsage.heapUsed > 100 * 1024 * 1024
            ? 'warning'
            : 'healthy',
    });
  }

  private setupRoutes(): void {
    // Health check
    this.app.get('/health', (_req: Request, res: Response) => {
      res.json({
        status: 'healthy',
        service: 'heart',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        emotionalState: this.emotionalState.mood,
        wellness: this.systemWellness.overall,
      });
    });

    // Status endpoint
    this.app.get('/status', (_req: Request, res: Response) => {
      res.json({
        service: 'heart',
        version: '1.0.0',
        description: 'Emotional Intelligence & System Wellness',
        capabilities: [
          'emotional_monitoring',
          'wellness_tracking',
          'health_metrics',
          'alert_management',
        ],
        emotionalState: this.emotionalState,
        systemWellness: this.systemWellness,
        timestamp: new Date().toISOString(),
      });
    });

    // Register endpoint
    this.app.post('/register', (_req: Request, res: Response) => {
      res.json({
        service: 'heart',
        port: this.port,
        endpoints: ['/health', '/status', '/emotional', '/wellness', '/pulse'],
        registered: true,
        timestamp: new Date().toISOString(),
      });
    });

    // Emotional state endpoint
    this.app.get('/emotional', (_req: Request, res: Response) => {
      res.json({
        currentState: this.emotionalState,
        interpretation: this.interpretEmotionalState(),
        recommendations: this.getEmotionalRecommendations(),
      });
    });

    // Wellness endpoint
    this.app.get('/wellness', (_req: Request, res: Response) => {
      res.json({
        systemWellness: this.systemWellness,
        healthMetrics: Array.from(this.healthMetrics.values()),
        recommendations: this.getWellnessRecommendations(),
      });
    });

    // Pulse endpoint (real-time vital signs)
    this.app.get('/pulse', (_req: Request, res: Response) => {
      res.json({
        pulse: {
          rate: 60 + Math.random() * 40, // 模擬脈搏
          rhythm: 'regular',
          strength: this.emotionalState.energy,
        },
        vitals: {
          emotional: this.emotionalState,
          wellness: this.systemWellness.overall,
          alertsCount: this.systemWellness.alerts.filter(a => !a.resolved).length,
        },
        timestamp: new Date().toISOString(),
      });
    });

    // Alert management
    this.app.post('/alerts/:id/resolve', (req: Request, res: Response) => {
      const alertId = req.params.id;
      const alert = this.systemWellness.alerts.find(a => a.id === alertId);

      if (alert) {
        alert.resolved = true;
        res.json({ resolved: true, alert });
      } else {
        res.status(404).json({ error: 'Alert not found' });
      }
    });
  }

  private interpretEmotionalState(): string {
    const { mood, energy, stress } = this.emotionalState;

    if (mood === 'critical') return '系統處於關鍵狀態，需要立即關注';
    if (mood === 'stressed') return '系統壓力較大，建議檢查警報';
    if (mood === 'concerned') return '系統有些擔憂，需要監控';
    if (mood === 'happy') return '系統運行良好，狀態優良';
    if (mood === 'content') return '系統滿意當前狀態';

    return '系統情感狀態穩定';
  }

  private getEmotionalRecommendations(): string[] {
    const recommendations: string[] = [];
    const { mood, energy, stress } = this.emotionalState;

    if (stress > 70) {
      recommendations.push('減少系統負載');
      recommendations.push('檢查警報並解決問題');
    }

    if (energy < 50) {
      recommendations.push('檢查系統資源');
      recommendations.push('考慮重啟某些服務');
    }

    if (mood === 'critical') {
      recommendations.push('立即檢查所有關鍵服務');
      recommendations.push('啟動應急響應程序');
    }

    return recommendations;
  }

  private getWellnessRecommendations(): string[] {
    const recommendations: string[] = [];

    if (this.systemWellness.overall < 60) {
      recommendations.push('系統整體健康度較低，需要全面檢查');
    }

    const unhealthyComponents = Object.entries(this.systemWellness.components)
      .filter(([_, health]) => health < 70)
      .map(([name, _]) => name);

    if (unhealthyComponents.length > 0) {
      recommendations.push(`檢查以下服務：${unhealthyComponents.join(', ')}`);
    }

    const unresolvedAlerts = this.systemWellness.alerts.filter(a => !a.resolved);
    if (unresolvedAlerts.length > 0) {
      recommendations.push(`處理 ${unresolvedAlerts.length} 個未解決的警報`);
    }

    return recommendations;
  }

  public async start(): Promise<void> {
    return new Promise(resolve => {
      this.app.listen(this.port, '0.0.0.0', () => {
        console.log(`💖 Heart Service L1 running on http://0.0.0.0:${this.port}`);
        console.log('🎯 Capabilities: Emotional Intelligence, System Wellness');
        console.log(`💗 Current mood: ${this.emotionalState.mood}`);
        resolve();
      });
    });
  }
}

// Start the service
const heartService = new HeartService();
heartService.start().catch(console.error);

export default HeartService;
