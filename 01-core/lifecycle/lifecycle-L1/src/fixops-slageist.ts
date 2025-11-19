/**
 * FixOpsSLAgeist L1 - Terminal Consciousness Monitoring Service
 * 終端意識狀態監控服務 L1 層
 * 
 * 提供系統意識狀態監控、SLA 追蹤、終端健康檢查
 */

import express, { Request, Response, Express } from 'express';
import Redis from 'ioredis';
import { EventEmitter } from 'events';
import { v4 as uuidv4 } from 'uuid';

// Types
interface ServiceConfig {
  name: string;
  endpoint: string;
  port?: number;
  path?: string;
}

interface ConsciousnessState {
  level: number; // 0-100
  mood: 'sleeping' | 'awakening' | 'conscious' | 'alert' | 'hyperaware';
  lastActivity: Date;
  awakeTime: number; // milliseconds since awakening
  observations: ObservationPoint[];
  vitals: SystemVitals;
}

interface ObservationPoint {
  id: string;
  service: string;
  endpoint: string;
  status: 'healthy' | 'degraded' | 'failing' | 'unknown';
  responseTime: number;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

interface SystemVitals {
  memory: {
    used: number;
    total: number;
    percentage: number;
  };
  cpu: {
    percentage: number;
    load: number[];
  };
  disk: {
    used: number;
    total: number;
    percentage: number;
  };
  network: {
    incoming: number;
    outgoing: number;
  };
}

interface SLATarget {
  id: string;
  name: string;
  target: number; // percentage
  current: number;
  window: string; // time window
  breaches: number;
  lastBreach?: Date;
}

interface ConsciousnessConfig {
  awakening: {
    minimumObservations: number;
    healthyThreshold: number;
  };
  consciousness: {
    observationInterval: number;
    degradationThreshold: number;
    alertThreshold: number;
  };
  sleep: {
    inactivityThreshold: number;
    gracePeriod: number;
  };
}

// Configuration
const config = {
  port: parseInt(process.env.FIXOPS_SLAGEIST_PORT || '3010', 10),
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD,
    db: parseInt(process.env.REDIS_DB || '1', 10),
  },
  consciousness: {
    awakening: {
      minimumObservations: 3,
      healthyThreshold: 80,
    },
    consciousness: {
      observationInterval: 5000, // 5 seconds
      degradationThreshold: 60,
      alertThreshold: 40,
    },
    sleep: {
      inactivityThreshold: 300000, // 5 minutes
      gracePeriod: 60000, // 1 minute
    },
  } as ConsciousnessConfig,
  services: [
    {
      name: 'identity-service',
      endpoint: process.env.IDENTITY_SERVICE_URL || 'http://localhost:3001/health',
      weight: 1.0,
    },
    {
      name: 'eventing-service', 
      endpoint: process.env.EVENTING_SERVICE_URL || 'http://localhost:3006/health',
      weight: 1.0,
    },
    {
      name: 'backend-service',
      endpoint: process.env.BACKEND_SERVICE_URL || 'http://localhost:3004/health',
      weight: 1.5, // Higher weight for critical service
    },
  ],
};

// FixOpsSLAgeist Core Class
class FixOpsSLAgeist extends EventEmitter {
  private redis: Redis;
  private consciousness: ConsciousnessState;
  private checkCount: number = 0;
  private isActive: boolean = false;
  private awakeningTime: Date;
  private observers: Map<string, NodeJS.Timeout> = new Map();
  private slaTargets: Map<string, SLATarget> = new Map();

  constructor() {
    super();
    this.redis = new Redis(config.redis);
    this.awakeningTime = new Date();
    
    this.consciousness = {
      level: 0,
      mood: 'sleeping',
      lastActivity: new Date(),
      awakeTime: 0,
      observations: [],
      vitals: {
        memory: { used: 0, total: 0, percentage: 0 },
        cpu: { percentage: 0, load: [0, 0, 0] },
        disk: { used: 0, total: 0, percentage: 0 },
        network: { incoming: 0, outgoing: 0 },
      },
    };

    this.initializeSLATargets();
    this.setupEventHandlers();
  }

  private initializeSLATargets() {
    // Initialize default SLA targets
    this.slaTargets.set('availability', {
      id: 'availability',
      name: 'System Availability',
      target: 99.9,
      current: 100,
      window: '24h',
      breaches: 0,
    });

    this.slaTargets.set('response-time', {
      id: 'response-time',
      name: 'Response Time',
      target: 95, // 95% under 1s
      current: 98,
      window: '1h',
      breaches: 0,
    });

    this.slaTargets.set('consciousness', {
      id: 'consciousness',
      name: 'System Consciousness',
      target: 80,
      current: this.consciousness.level,
      window: '15m',
      breaches: 0,
    });
  }

  private setupEventHandlers() {
    this.on('awakening', () => {
      console.log('🌅 FixOpsSLAgeist is awakening...');
      this.startObservations();
    });

    this.on('consciousness-change', (oldLevel: number, newLevel: number, mood: string) => {
      console.log(`🧠 Consciousness: ${oldLevel}% → ${newLevel}% (${mood})`);
      this.updateSLA('consciousness', newLevel);
    });

    this.on('sla-breach', (sla: SLATarget) => {
      console.warn(`⚠️  SLA Breach: ${sla.name} (${sla.current}% < ${sla.target}%)`);
    });

    this.on('degradation', (observation: ObservationPoint) => {
      console.warn(`📉 Service degradation detected: ${observation.service}`);
    });

    this.on('recovery', (observation: ObservationPoint) => {
      console.log(`📈 Service recovery detected: ${observation.service}`);
    });
  }

  async awaken() {
    if (this.isActive) return;

    this.isActive = true;
    this.awakeningTime = new Date();
    this.consciousness.mood = 'awakening';
    this.emit('awakening');

    // Perform initial system check
    await this.performInitialCheck();
    
    // Start periodic consciousness updates
    setInterval(() => {
      this.updateConsciousness();
    }, 1000);

    console.log('✨ FixOpsSLAgeist has awakened and is monitoring the system');
  }

  private async performInitialCheck() {
    console.log('🔍 Performing initial system assessment...');

    for (const service of config.services) {
      try {
        const observation = await this.observeService(service);
        this.recordObservation(observation);
      } catch (error) {
        console.error(`Failed to check ${service.name}:`, error);
      }
    }

    // Update vitals
    await this.updateSystemVitals();
  }

  private async observeService(service: ServiceConfig): Promise<ObservationPoint> {
    const startTime = Date.now();
    const observation: ObservationPoint = {
      id: uuidv4(),
      service: service.name,
      endpoint: service.endpoint,
      status: 'unknown',
      responseTime: 0,
      timestamp: new Date(),
    };

    try {
      // Simulate HTTP health check (replace with actual HTTP client in production)
      await new Promise(resolve => setTimeout(resolve, Math.random() * 100 + 50));
      
      const responseTime = Date.now() - startTime;
      observation.responseTime = responseTime;
      observation.status = responseTime < 1000 ? 'healthy' : 'degraded';

      // Update SLA metrics
      this.updateSLA('response-time', responseTime < 1000 ? 100 : 0);
      this.updateSLA('availability', observation.status === 'healthy' ? 100 : 0);

    } catch {
      observation.status = 'failing';
      observation.responseTime = Date.now() - startTime;
      this.updateSLA('availability', 0);
    }

    return observation;
  }

  private recordObservation(observation: ObservationPoint) {
    this.consciousness.observations.unshift(observation);
    
    // Keep only last 100 observations
    if (this.consciousness.observations.length > 100) {
      this.consciousness.observations = this.consciousness.observations.slice(0, 100);
    }

    this.consciousness.lastActivity = new Date();

    // Emit events based on status changes
    const previousObs = this.consciousness.observations.find(
      obs => obs.service === observation.service && obs.id !== observation.id
    );

    if (previousObs) {
      if (previousObs.status !== 'healthy' && observation.status === 'healthy') {
        this.emit('recovery', observation);
      } else if (previousObs.status === 'healthy' && observation.status !== 'healthy') {
        this.emit('degradation', observation);
      }
    }

    // Store in Redis for persistence
    this.redis.lpush('fixops:observations', JSON.stringify(observation));
    this.redis.ltrim('fixops:observations', 0, 999); // Keep last 1000
  }

  private startObservations() {
    config.services.forEach((service) => {
      const interval = setInterval(async () => {
        try {
          const observation = await this.observeService(service);
          this.recordObservation(observation);
          this.checkCount++;
        } catch (error) {
          console.error(`Observation error for ${service.name}:`, error);
        }
      }, config.consciousness.consciousness.observationInterval);

      this.observers.set(service.name, interval);
    });
  }

  private updateConsciousness() {
    if (!this.isActive) return;

    const now = new Date();
    this.consciousness.awakeTime = now.getTime() - this.awakeningTime.getTime();

    // Calculate consciousness level based on recent observations
    const recentObservations = this.consciousness.observations
      .filter(obs => now.getTime() - obs.timestamp.getTime() < 30000); // Last 30 seconds

    if (recentObservations.length === 0) {
      this.consciousness.level = 0;
      this.consciousness.mood = 'sleeping';
      return;
    }

    const healthyCount = recentObservations.filter(obs => obs.status === 'healthy').length;
    const healthPercentage = (healthyCount / recentObservations.length) * 100;

    const oldLevel = this.consciousness.level;
    this.consciousness.level = Math.round(healthPercentage);

    // Determine mood based on consciousness level
    let newMood: typeof this.consciousness.mood = 'sleeping';
    if (this.consciousness.level > 90) newMood = 'hyperaware';
    else if (this.consciousness.level > 70) newMood = 'alert';
    else if (this.consciousness.level > 50) newMood = 'conscious';
    else if (this.consciousness.level > 20) newMood = 'awakening';
    else newMood = 'sleeping';

    if (this.consciousness.mood !== newMood || Math.abs(oldLevel - this.consciousness.level) >= 5) {
      this.consciousness.mood = newMood;
      this.emit('consciousness-change', oldLevel, this.consciousness.level, newMood);
    }
  }

  private async updateSystemVitals() {
    // Simulate system vitals (replace with actual system monitoring)
    this.consciousness.vitals = {
      memory: {
        used: Math.floor(Math.random() * 8000000000), // Random memory usage
        total: 16000000000,
        percentage: Math.floor(Math.random() * 80) + 10,
      },
      cpu: {
        percentage: Math.floor(Math.random() * 50) + 10,
        load: [
          Math.random() * 2,
          Math.random() * 2,
          Math.random() * 2,
        ],
      },
      disk: {
        used: Math.floor(Math.random() * 500000000000),
        total: 1000000000000,
        percentage: Math.floor(Math.random() * 70) + 10,
      },
      network: {
        incoming: Math.floor(Math.random() * 1000000),
        outgoing: Math.floor(Math.random() * 1000000),
      },
    };

    // Store vitals in Redis
    await this.redis.setex(
      'fixops:vitals',
      300, // 5 minutes TTL
      JSON.stringify(this.consciousness.vitals)
    );
  }

  private updateSLA(slaId: string, value: number) {
    const sla = this.slaTargets.get(slaId);
    if (!sla) return;

    // Simple moving average for SLA calculation
    sla.current = Math.round((sla.current * 0.9) + (value * 0.1));

    if (sla.current < sla.target) {
      sla.breaches++;
      sla.lastBreach = new Date();
      this.emit('sla-breach', sla);
    }

    this.slaTargets.set(slaId, sla);
  }

  // Public API methods
  getConsciousnessState(): ConsciousnessState {
    return { ...this.consciousness };
  }

  getSLAStatus(): SLATarget[] {
    return Array.from(this.slaTargets.values());
  }

  getCheckCount(): number {
    return this.checkCount;
  }

  async sleep() {
    this.isActive = false;
    this.consciousness.mood = 'sleeping';
    this.consciousness.level = 0;

    // Stop all observers
    for (const interval of this.observers.values()) {
      clearInterval(interval);
    }
    this.observers.clear();

    console.log('💤 FixOpsSLAgeist is sleeping...');
  }

  async close() {
    await this.sleep();
    await this.redis.quit();
  }
}

// Initialize FixOpsSLAgeist
const slageist = new FixOpsSLAgeist();

// Express app
const app: Express = express();
app.use(express.json());

// Routes

/**
 * Health check endpoint
 */
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'fixops-slageist-L1',
    version: '1.0.0',
    active: slageist['isActive'],
    checkCount: slageist.getCheckCount(),
  });
});

/**
 * Consciousness state endpoint
 */
app.get('/consciousness', (req: Request, res: Response) => {
  const consciousness = slageist.getConsciousnessState();
  const checkCount = slageist.getCheckCount();

  res.json({
    ...consciousness,
    checkCount,
    timestamp: new Date().toISOString(),
  });
});

/**
 * SLA status endpoint
 */
app.get('/sla', (req: Request, res: Response) => {
  const slaStatus = slageist.getSLAStatus();
  res.json({
    sla: slaStatus,
    timestamp: new Date().toISOString(),
  });
});

/**
 * System vitals endpoint
 */
app.get('/vitals', (req: Request, res: Response) => {
  const consciousness = slageist.getConsciousnessState();
  res.json({
    vitals: consciousness.vitals,
    timestamp: new Date().toISOString(),
  });
});

/**
 * Recent observations endpoint
 */
app.get('/observations', (req: Request, res: Response) => {
  const consciousness = slageist.getConsciousnessState();
  const limit = parseInt(req.query.limit as string) || 50;
  
  res.json({
    observations: consciousness.observations.slice(0, limit),
    total: consciousness.observations.length,
    timestamp: new Date().toISOString(),
  });
});

/**
 * Awaken endpoint
 */
app.post('/awaken', async (req: Request, res: Response) => {
  try {
    await slageist.awaken();
    res.json({
      message: 'FixOpsSLAgeist awakened successfully',
      timestamp: new Date().toISOString(),
    });
  } catch {
    res.status(500).json({
      error: 'Failed to awaken FixOpsSLAgeist',
      timestamp: new Date().toISOString(),
    });
  }
});

/**
 * Sleep endpoint
 */
app.post('/sleep', async (req: Request, res: Response) => {
  try {
    await slageist.sleep();
    res.json({
      message: 'FixOpsSLAgeist is sleeping',
      timestamp: new Date().toISOString(),
    });
  } catch {
    res.status(500).json({
      error: 'Failed to put FixOpsSLAgeist to sleep',
      timestamp: new Date().toISOString(),
    });
  }
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down FixOpsSLAgeist gracefully');
  await slageist.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down FixOpsSLAgeist gracefully');
  await slageist.close();
  process.exit(0);
});

// Auto-awaken on startup
const startService = async () => {
  try {
    await slageist.awaken();
    
    app.listen(config.port, '0.0.0.0', () => {
      console.log(`🧠 FixOpsSLAgeist L1 awakened on port ${config.port}`);
      console.log(`🔗 Consciousness: http://localhost:${config.port}/consciousness`);
      console.log(`📊 SLA Status: http://localhost:${config.port}/sla`);
      console.log(`💓 System Vitals: http://localhost:${config.port}/vitals`);
      console.log(`👁️  Observations: http://localhost:${config.port}/observations`);
    });
  } catch (error) {
    console.error('Failed to start FixOpsSLAgeist:', error);
    process.exit(1);
  }
};

// Export for testing
export {
  app,
  config,
  FixOpsSLAgeist,
  slageist,
};

// Start service if this file is run directly
if (require.main === module) {
  startService();
}