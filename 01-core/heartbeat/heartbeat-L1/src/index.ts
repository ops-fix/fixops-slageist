/**
 * Heartbeat Service L1 - System Rhythm & Coordination
 * 心跳服務 L1 層 - 系統節拍與協調
 *
 * 提供系統節拍同步和服務協調功能
 */

import express, { Express, Request, Response } from 'express';
import Redis from 'ioredis';
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';

// Types
interface Beat {
  id: string;
  sequence: number;
  timestamp: Date;
  source: string;
  duration: number; // ms
  intensity: number; // 0-100
}

interface Rhythm {
  bpm: number; // beats per minute
  pattern: string;
  stability: number; // 0-100
  lastBeat: Date;
  totalBeats: number;
}

interface ServiceCoordination {
  services: Map<string, ServiceStatus>;
  synchronization: number; // 0-100
  lastSync: Date;
}

interface ServiceStatus {
  name: string;
  url: string;
  port: number;
  lastHeartbeat: Date;
  responseTime: number;
  status: 'active' | 'slow' | 'inactive' | 'unknown';
  beatCount: number;
}

interface CoordinationCommand {
  id: string;
  command: 'sync' | 'pause' | 'resume' | 'restart' | 'shutdown';
  targets: string[];
  timestamp: Date;
  executed: boolean;
}

class HeartbeatService {
  private app: Express;
  private redis: Redis | null = null;
  private port: number;
  private rhythm: Rhythm;
  private coordination: ServiceCoordination;
  private beats: Beat[] = [];
  private beatInterval: NodeJS.Timeout | null = null;
  private syncInterval: NodeJS.Timeout | null = null;
  private commands: Map<string, CoordinationCommand> = new Map();

  constructor() {
    this.app = express();
    this.port = parseInt(process.env.HEARTBEAT_PORT || '3013', 10);

    // 初始化節拍
    this.rhythm = {
      bpm: 60, // 每分鐘60拍
      pattern: 'regular',
      stability: 95,
      lastBeat: new Date(),
      totalBeats: 0,
    };

    // 初始化協調狀態
    this.coordination = {
      services: new Map(),
      synchronization: 0,
      lastSync: new Date(),
    };

    this.setupMiddleware();
    this.setupRoutes();
    this.initRedis();
    this.startBeating();
    this.startCoordination();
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
        maxRetriesPerRequest: 3,
      });

      this.redis.on('connect', () => {
        console.log('💓 Heartbeat connected to Redis');
        this.increaseBPM(5); // 連接成功時加快心跳
      });

      this.redis.on('error', err => {
        console.warn(
          '💓 Heartbeat Redis connection error (will continue in offline mode):',
          err.message
        );
        this.decreaseBPM(10); // 連接失敗時減慢心跳
        this.redis = null;
      });

      // 嘗試連接Redis，如果失敗就切換到離線模式
      try {
        await this.redis.connect();
        await this.subscribeToCoordinationEvents();
      } catch (_error) {
        console.warn('💓 Heartbeat failed to connect to Redis, running in offline mode');
        this.redis = null;
        this.decreaseBPM(5);
      }
    } catch (_error) {
      console.warn('💓 Heartbeat Redis initialization failed, running in offline mode');
      this.redis = null;
      this.decreaseBPM(5);
    }
  }

  private async subscribeToCoordinationEvents(): Promise<void> {
    if (!this.redis) return;

    const subscriber = this.redis.duplicate();
    await subscriber.subscribe(
      'service.register',
      'service.unregister',
      'coordination.command',
      'heart.heartbeat'
    );

    subscriber.on('message', (channel, message) => {
      this.processCoordinationEvent(channel, JSON.parse(message));
    });
  }

  private processCoordinationEvent(channel: string, data: any): void {
    console.log(`💓 Heartbeat processing event: ${channel}`);

    switch (channel) {
      case 'service.register':
        this.registerService(data);
        break;
      case 'service.unregister':
        this.unregisterService(data.service);
        break;
      case 'coordination.command':
        this.executeCoordinationCommand(data);
        break;
      case 'heart.heartbeat':
        this.syncWithHeart(data);
        break;
    }
  }

  private registerService(data: any): void {
    const service: ServiceStatus = {
      name: data.service,
      url: data.url || `http://localhost:${data.port}`,
      port: data.port,
      lastHeartbeat: new Date(),
      responseTime: 0,
      status: 'active',
      beatCount: 0,
    };

    this.coordination.services.set(data.service, service);
    console.log(`💓 Registered service: ${data.service}`);
  }

  private unregisterService(serviceName: string): void {
    this.coordination.services.delete(serviceName);
    console.log(`💓 Unregistered service: ${serviceName}`);
  }

  private async executeCoordinationCommand(command: CoordinationCommand): Promise<void> {
    this.commands.set(command.id, command);

    switch (command.command) {
      case 'sync':
        await this.forceSynchronization(command.targets);
        break;
      case 'pause':
        this.pauseBeating();
        break;
      case 'resume':
        this.resumeBeating();
        break;
      case 'restart':
        await this.restartServices(command.targets);
        break;
    }

    command.executed = true;
  }

  private syncWithHeart(heartData: any): void {
    // 與 Heart 服務同步節拍
    if (heartData.emotionalState?.mood === 'stressed') {
      this.increaseBPM(10);
    } else if (heartData.emotionalState?.mood === 'content') {
      this.setBPM(60); // 正常節拍
    }
  }

  private startBeating(): void {
    this.beatInterval = setInterval(() => {
      this.performBeat();
    }, this.calculateBeatInterval());
  }

  private startCoordination(): void {
    this.syncInterval = setInterval(() => {
      this.performSynchronization();
    }, 5000); // 每5秒進行一次協調
  }

  private calculateBeatInterval(): number {
    return Math.round(60000 / this.rhythm.bpm); // ms per beat
  }

  private async performBeat(): Promise<void> {
    const beat: Beat = {
      id: uuidv4(),
      sequence: this.rhythm.totalBeats + 1,
      timestamp: new Date(),
      source: 'heartbeat-service',
      duration: this.calculateBeatInterval(),
      intensity: this.calculateBeatIntensity(),
    };

    this.beats.push(beat);
    this.rhythm.totalBeats++;
    this.rhythm.lastBeat = beat.timestamp;

    // 保持最近100個心跳記錄
    if (this.beats.length > 100) {
      this.beats = this.beats.slice(-100);
    }

    // 發布心跳事件
    if (this.redis) {
      await this.redis.publish('heartbeat.beat', JSON.stringify(beat));
    }

    // 檢查所有註冊的服務
    await this.checkAllServices();

    // 重新設置定時器以適應BPM變化
    if (this.beatInterval) {
      clearInterval(this.beatInterval);
      this.startBeating();
    }
  }

  private calculateBeatIntensity(): number {
    // 根據系統負載和服務狀態計算心跳強度
    const activeServices = Array.from(this.coordination.services.values()).filter(
      s => s.status === 'active'
    ).length;

    const totalServices = this.coordination.services.size;
    if (totalServices === 0) return 50;

    const healthRatio = activeServices / totalServices;
    return Math.round(healthRatio * 100);
  }

  private async checkAllServices(): Promise<void> {
    const promises = Array.from(this.coordination.services.values()).map(service =>
      this.checkService(service)
    );

    await Promise.allSettled(promises);
    this.calculateSynchronization();
  }

  private async checkService(service: ServiceStatus): Promise<void> {
    const startTime = Date.now();

    try {
      const response = await axios.get(`${service.url}/health`, {
        timeout: 2000,
        headers: { 'User-Agent': 'Heartbeat-Service/1.0' },
      });

      service.responseTime = Date.now() - startTime;
      service.lastHeartbeat = new Date();
      service.beatCount++;

      if (response.status === 200) {
        service.status = service.responseTime > 1000 ? 'slow' : 'active';
      } else {
        service.status = 'inactive';
      }
    } catch (error) {
      service.status = 'inactive';
      service.responseTime = Date.now() - startTime;
    }
  }

  private calculateSynchronization(): void {
    const services = Array.from(this.coordination.services.values());
    if (services.length === 0) {
      this.coordination.synchronization = 0;
      return;
    }

    const activeServices = services.filter(s => s.status === 'active').length;
    this.coordination.synchronization = Math.round((activeServices / services.length) * 100);
    this.coordination.lastSync = new Date();
  }

  private async performSynchronization(): Promise<void> {
    await this.checkAllServices();

    // 根據同步狀態調整心跳
    if (this.coordination.synchronization < 50) {
      this.increaseBPM(5); // 加快心跳以促進同步
    } else if (this.coordination.synchronization > 90) {
      this.setBPM(60); // 恢復正常心跳
    }
  }

  private increaseBPM(amount: number): void {
    this.rhythm.bpm = Math.min(this.rhythm.bpm + amount, 120);
    this.adjustRhythmStability();
  }

  private decreaseBPM(amount: number): void {
    this.rhythm.bpm = Math.max(this.rhythm.bpm - amount, 30);
    this.adjustRhythmStability();
  }

  private setBPM(bpm: number): void {
    this.rhythm.bpm = Math.max(30, Math.min(bpm, 120));
    this.adjustRhythmStability();
  }

  private adjustRhythmStability(): void {
    // BPM變化會影響節拍穩定性
    const variance = Math.abs(this.rhythm.bpm - 60);
    this.rhythm.stability = Math.max(50, 100 - variance);
  }

  private pauseBeating(): void {
    if (this.beatInterval) {
      clearInterval(this.beatInterval);
      this.beatInterval = null;
    }
  }

  private resumeBeating(): void {
    if (!this.beatInterval) {
      this.startBeating();
    }
  }

  private async restartServices(targets: string[]): Promise<void> {
    for (const serviceName of targets) {
      const service = this.coordination.services.get(serviceName);
      if (service) {
        try {
          // 發送重啟命令到服務
          await axios.post(`${service.url}/restart`, {}, { timeout: 5000 });
          console.log(`💓 Restarted service: ${serviceName}`);
        } catch (error) {
          console.error(`💓 Failed to restart service: ${serviceName}`);
        }
      }
    }
  }

  private async forceSynchronization(targets: string[]): Promise<void> {
    const syncCommands = targets.map(async serviceName => {
      const service = this.coordination.services.get(serviceName);
      if (service) {
        try {
          await axios.post(
            `${service.url}/sync`,
            {
              timestamp: new Date(),
              beat: this.rhythm.totalBeats,
            },
            { timeout: 3000 }
          );
        } catch (error) {
          console.error(`💓 Failed to sync service: ${serviceName}`);
        }
      }
    });

    await Promise.allSettled(syncCommands);
  }

  private setupRoutes(): void {
    // Health check
    this.app.get('/health', (_req: Request, res: Response) => {
      res.json({
        status: 'beating',
        service: 'heartbeat',
        timestamp: new Date().toISOString(),
        bpm: this.rhythm.bpm,
        rhythm: this.rhythm.pattern,
        synchronization: this.coordination.synchronization,
      });
    });

    // Status endpoint
    this.app.get('/status', (_req: Request, res: Response) => {
      res.json({
        service: 'heartbeat',
        version: '1.0.0',
        description: 'System Rhythm & Coordination',
        capabilities: [
          'rhythm_control',
          'service_coordination',
          'synchronization',
          'beat_monitoring',
        ],
        rhythm: this.rhythm,
        coordination: {
          services: Array.from(this.coordination.services.values()),
          synchronization: this.coordination.synchronization,
          lastSync: this.coordination.lastSync,
        },
        recentBeats: this.beats.slice(-10),
        timestamp: new Date().toISOString(),
      });
    });

    // Register endpoint
    this.app.post('/register', (req: Request, res: Response) => {
      const { service, port, url } = req.body;

      this.registerService({ service, port, url });

      res.json({
        registered: true,
        service: service,
        heartbeatPort: this.port,
        currentBPM: this.rhythm.bpm,
        timestamp: new Date().toISOString(),
      });
    });

    // Beat endpoint (current beat information)
    this.app.get('/beat', (_req: Request, res: Response) => {
      const currentBeat = this.beats[this.beats.length - 1];
      res.json({
        currentBeat,
        rhythm: this.rhythm,
        nextBeatIn: this.calculateBeatInterval() - (Date.now() - this.rhythm.lastBeat.getTime()),
        timestamp: new Date().toISOString(),
      });
    });

    // Rhythm control endpoints
    this.app.post('/rhythm/adjust', (req: Request, res: Response) => {
      const { bpm, pattern } = req.body;

      if (bpm && bpm >= 30 && bpm <= 120) {
        this.setBPM(bpm);
      }

      if (pattern) {
        this.rhythm.pattern = pattern;
      }

      res.json({
        adjusted: true,
        newRhythm: this.rhythm,
        timestamp: new Date().toISOString(),
      });
    });

    // Synchronization endpoints
    this.app.get('/sync', (_req: Request, res: Response) => {
      res.json({
        synchronization: this.coordination.synchronization,
        services: Array.from(this.coordination.services.entries()).map(([name, status]) => ({
          name,
          status: status.status,
          lastHeartbeat: status.lastHeartbeat,
          responseTime: status.responseTime,
        })),
        lastSync: this.coordination.lastSync,
        timestamp: new Date().toISOString(),
      });
    });

    // Force synchronization
    this.app.post('/sync/force', async (req: Request, res: Response) => {
      const { targets } = req.body;
      const servicesToSync = targets || Array.from(this.coordination.services.keys());

      await this.forceSynchronization(servicesToSync);

      res.json({
        synchronized: true,
        targets: servicesToSync,
        timestamp: new Date().toISOString(),
      });
    });

    // Coordination commands
    this.app.post('/coordinate', async (req: Request, res: Response) => {
      const { command, targets } = req.body;

      const coordinationCommand: CoordinationCommand = {
        id: uuidv4(),
        command,
        targets: targets || [],
        timestamp: new Date(),
        executed: false,
      };

      await this.executeCoordinationCommand(coordinationCommand);

      res.json({
        commandId: coordinationCommand.id,
        executed: coordinationCommand.executed,
        timestamp: new Date().toISOString(),
      });
    });

    // Metrics endpoint
    this.app.get('/metrics', (_req: Request, res: Response) => {
      const avgResponseTime =
        Array.from(this.coordination.services.values()).reduce(
          (sum, service) => sum + service.responseTime,
          0
        ) / this.coordination.services.size;

      res.json({
        totalBeats: this.rhythm.totalBeats,
        currentBPM: this.rhythm.bpm,
        stability: this.rhythm.stability,
        synchronization: this.coordination.synchronization,
        activeServices: Array.from(this.coordination.services.values()).filter(
          s => s.status === 'active'
        ).length,
        totalServices: this.coordination.services.size,
        averageResponseTime: isNaN(avgResponseTime) ? 0 : Math.round(avgResponseTime),
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
      });
    });
  }

  public async start(): Promise<void> {
    return new Promise(resolve => {
      this.app.listen(this.port, '0.0.0.0', () => {
        console.log(`💓 Heartbeat Service L1 running on http://0.0.0.0:${this.port}`);
        console.log('🎯 Capabilities: System Rhythm, Service Coordination');
        console.log(`💓 Current BPM: ${this.rhythm.bpm}`);
        resolve();
      });
    });
  }
}

// Start the service
const heartbeatService = new HeartbeatService();
heartbeatService.start().catch(console.error);

export default HeartbeatService;
