/**
 * Brain Service L1 - AI Decision Center
 * 智能決策中樞 L1 層 - 獨立實現
 *
 * 提供AI驅動的智能決策和系統協調功能
 */

import express, { Express, Request, Response } from 'express';
import Redis from 'ioredis';
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';

// Types
interface DecisionRequest {
  context: string;
  data: Record<string, unknown>;
  priority: 'low' | 'medium' | 'high' | 'critical';
}

interface DecisionResponse {
  decision: string;
  confidence: number;
  reasoning: string;
  actions: string[];
  timestamp: Date;
}

interface SystemHealth {
  services: Record<string, boolean>;
  overallHealth: number;
  lastCheck: Date;
}

class BrainService {
  private app: Express;
  private redis: Redis | null = null;
  private port: number;
  private decisions: Map<string, DecisionResponse> = new Map();
  private systemHealth: SystemHealth = {
    services: {},
    overallHealth: 0,
    lastCheck: new Date(),
  };

  constructor() {
    this.app = express();
    this.port = parseInt(process.env.BRAIN_PORT || '3011', 10);
    this.setupMiddleware();
    this.setupRoutes();
    this.initRedis();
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
        console.log('🧠 Brain connected to Redis');
      });

      this.redis.on('error', err => {
        console.warn(
          '🧠 Brain Redis connection error (will continue in offline mode):',
          err.message
        );
        this.redis = null;
      });

      // 嘗試連接Redis，如果失敗就切換到離線模式
      try {
        await this.redis.connect();
        await this.subscribeToSystemEvents();
      } catch (_error) {
        console.warn('🧠 Brain failed to connect to Redis, running in offline mode');
        this.redis = null;
      }
    } catch (_error) {
      console.warn('🧠 Brain Redis initialization failed, running in offline mode');
      this.redis = null;
    }
  }

  private async subscribeToSystemEvents(): Promise<void> {
    if (!this.redis) return;

    const subscriber = this.redis.duplicate();
    await subscriber.subscribe('system.health', 'policy.evaluated', 'remediation.needed');

    subscriber.on('message', (channel, message) => {
      this.processSystemEvent(channel, JSON.parse(message));
    });
  }

  private processSystemEvent(channel: string, data: any): void {
    console.log(`🧠 Brain processing event: ${channel}`, data);

    switch (channel) {
      case 'system.health':
        this.updateSystemHealth(data);
        break;
      case 'policy.evaluated':
        this.processPolicyEvaluation(data);
        break;
      case 'remediation.needed':
        this.processRemediationRequest(data);
        break;
    }
  }

  private updateSystemHealth(data: any): void {
    this.systemHealth = {
      ...data,
      lastCheck: new Date(),
    };
  }

  private processPolicyEvaluation(data: any): void {
    // AI決策邏輯
    const decision = this.makeDecision({
      context: 'policy_evaluation',
      data: data,
      priority: data.severity || 'medium',
    });

    this.decisions.set(uuidv4(), decision);
  }

  private processRemediationRequest(data: any): void {
    const decision = this.makeDecision({
      context: 'remediation',
      data: data,
      priority: 'high',
    });

    // 發送修復指令
    this.publishDecision('remediation.decision', decision);
  }

  private makeDecision(request: DecisionRequest): DecisionResponse {
    // 簡化的AI決策邏輯
    const { context, data, priority } = request;

    let decision = '';
    let confidence = 0.8;
    let reasoning = '';
    let actions: string[] = [];

    switch (context) {
      case 'policy_evaluation':
        decision = data.compliant ? 'approve' : 'reject';
        confidence = typeof data.confidence === 'number' ? data.confidence : 0.8;
        reasoning = `Policy evaluation result: ${decision}`;
        actions = decision === 'approve' ? ['proceed'] : ['block', 'notify'];
        break;

      case 'remediation':
        decision = 'auto_remediate';
        confidence = 0.9;
        reasoning = 'Automated remediation recommended';
        actions = ['fix_issue', 'notify_team', 'monitor'];
        break;

      default:
        decision = 'monitor';
        confidence = 0.5;
        reasoning = 'Unknown context, defaulting to monitoring';
        actions = ['observe', 'log'];
    }

    return {
      decision,
      confidence,
      reasoning,
      actions,
      timestamp: new Date(),
    };
  }

  private async publishDecision(channel: string, decision: DecisionResponse): Promise<void> {
    if (this.redis) {
      await this.redis.publish(channel, JSON.stringify(decision));
    }
  }

  private setupRoutes(): void {
    // Health check
    this.app.get('/health', (_req: Request, res: Response) => {
      res.json({
        status: 'healthy',
        service: 'brain',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        redis: this.redis?.status || 'disconnected',
      });
    });

    // Status endpoint
    this.app.get('/status', (_req: Request, res: Response) => {
      res.json({
        service: 'brain',
        version: '1.0.0',
        description: 'AI Decision Center',
        capabilities: [
          'decision_making',
          'system_coordination',
          'policy_evaluation',
          'remediation_planning',
        ],
        systemHealth: this.systemHealth,
        decisions: this.decisions.size,
        timestamp: new Date().toISOString(),
      });
    });

    // Register with lifecycle manager
    this.app.post('/register', (_req: Request, res: Response) => {
      res.json({
        service: 'brain',
        port: this.port,
        endpoints: ['/health', '/status', '/decide', '/intelligence'],
        registered: true,
        timestamp: new Date().toISOString(),
      });
    });

    // AI Decision endpoint
    this.app.post('/decide', (req: Request, res: Response) => {
      try {
        const request: DecisionRequest = req.body;
        const decision = this.makeDecision(request);
        const decisionId = uuidv4();

        this.decisions.set(decisionId, decision);

        res.json({
          id: decisionId,
          ...decision,
        });
      } catch (error) {
        res.status(500).json({
          error: 'Decision making failed',
          details: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    });

    // Intelligence endpoint
    this.app.get('/intelligence', (_req: Request, res: Response) => {
      const recentDecisions = Array.from(this.decisions.values())
        .slice(-10)
        .map(d => ({
          decision: d.decision,
          confidence: d.confidence,
          timestamp: d.timestamp,
        }));

      res.json({
        intelligence: {
          totalDecisions: this.decisions.size,
          recentDecisions,
          systemHealth: this.systemHealth,
          averageConfidence: this.calculateAverageConfidence(),
          status: 'operational',
        },
      });
    });

    // Get system coordination status
    this.app.get('/coordination', (_req: Request, res: Response) => {
      res.json({
        coordinationStatus: 'active',
        connectedServices: Object.keys(this.systemHealth.services),
        overallHealth: this.systemHealth.overallHealth,
        lastHealthCheck: this.systemHealth.lastCheck,
      });
    });
  }

  private calculateAverageConfidence(): number {
    if (this.decisions.size === 0) return 0;

    const total = Array.from(this.decisions.values()).reduce(
      (sum, decision) => sum + decision.confidence,
      0
    );

    return total / this.decisions.size;
  }

  public async start(): Promise<void> {
    return new Promise(resolve => {
      this.app.listen(this.port, '0.0.0.0', () => {
        console.log(`🧠 Brain Service L1 running on http://0.0.0.0:${this.port}`);
        console.log('🎯 Capabilities: AI Decision Making, System Coordination');
        resolve();
      });
    });
  }
}

// Start the service
const brainService = new BrainService();
brainService.start().catch(console.error);

export default BrainService;
