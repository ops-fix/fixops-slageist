/**
 * FixOpsSLAgeist L1 - Terminal Consciousness & SLA Monitoring
 * 終端意識狀態監控服務 L1 層 - 獨立實現
 * 
 * 提供系統意識狀態監控、SLA 追蹤、應用程式健康檢查
 * 這是系統的"大腦"，監控整個平台的健康狀態
 */

import express from 'express';
import Redis from 'ioredis';
import { EventEmitter } from 'events';

// Types
interface ServiceHealth {
  name: string;
  url: string;
  status: 'healthy' | 'unhealthy' | 'unknown';
  responseTime: number;
  lastCheck: Date;
  uptime: number;
  downtime: number;
  errorCount: number;
  successCount: number;
}

interface SystemConsciousness {
  level: number; // 0-100, 意識水平
  mood: 'excellent' | 'good' | 'fair' | 'poor' | 'critical';
  awakeFor: number; // milliseconds since startup
  checkCount: number;
  observations: ServiceHealth[];
  lastUpdate: Date;
  systemLoad: {
    cpu: number;
    memory: number;
    disk: number;
  };
  alerts: Alert[];
}


interface Alert {
  id: string;
  type: 'error' | 'warning' | 'info';
  service: string;
  message: string;
  timestamp: Date;
  resolved: boolean;
}

interface SLAMetric {
  service: string;
  targetUptime: number; // percentage
  actualUptime: number; // percentage
  targetResponseTime: number; // ms
  averageResponseTime: number; // ms
  incidentCount: number;
  lastIncident?: Date;
}

// Configuration
const config = {
  port: parseInt(process.env.FIXOPS_SLAGEIST_PORT || '3010', 10),
  checkInterval: parseInt(process.env.CHECK_INTERVAL || '30000', 10), // 30 seconds
  consciousnessUpdateInterval: parseInt(process.env.CONSCIOUSNESS_UPDATE_INTERVAL || '5000', 10), // 5 seconds
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD,
    db: parseInt(process.env.REDIS_DB || '1', 10), // Use db 1 for SLAgeist
  },
  services: [
    {
      name: 'identity-service',
      url: process.env.IDENTITY_SERVICE_URL || 'http://localhost:3001/health',
    },
    {
      name: 'eventing-service',
      url: process.env.EVENTING_SERVICE_URL || 'http://localhost:3006/health',
    },
    {
      name: 'backend-service',
      url: process.env.BACKEND_SERVICE_URL || 'http://localhost:3004/health',
    },
    {
      name: 'redis-service',
      url: process.env.REDIS_SERVICE_URL || 'redis://localhost:6379',
    },
  ],
  slaTargets: {
    uptime: 99.9, // 99.9% uptime target
    responseTime: 500, // 500ms response time target
  },
};

// FixOpsSLAgeist Main Class
class FixOpsSLAgeist extends EventEmitter {
  private redis: Redis;
  private startTime: Date;
  private consciousness: SystemConsciousness;
  private serviceHealth: Map<string, ServiceHealth> = new Map();
  private alerts: Map<string, Alert> = new Map();
  private slaMetrics: Map<string, SLAMetric> = new Map();
  private checkIntervalId?: NodeJS.Timeout;
  private consciousnessIntervalId?: NodeJS.Timeout;

  constructor() {
    super();
    this.startTime = new Date();
    this.redis = new Redis(config.redis);
    
    this.consciousness = {
      level: 100,
      mood: 'excellent',
      awakeFor: 0,
      checkCount: 0,
      observations: [],
      lastUpdate: new Date(),
      systemLoad: {
        cpu: 0,
        memory: 0,
        disk: 0,
      },
      alerts: [],
    };

    this.initializeServices();
    this.startMonitoring();
  }

  private initializeServices() {
    config.services.forEach(service => {
      this.serviceHealth.set(service.name, {
        name: service.name,
        url: service.url,
        status: 'unknown',
        responseTime: 0,
        lastCheck: new Date(),
        uptime: 0,
        downtime: 0,
        errorCount: 0,
        successCount: 0,
      });

      this.slaMetrics.set(service.name, {
        service: service.name,
        targetUptime: config.slaTargets.uptime,
        actualUptime: 0,
        targetResponseTime: config.slaTargets.responseTime,
        averageResponseTime: 0,
        incidentCount: 0,
      });
    });
  }

  private startMonitoring() {
    console.log('🧠 FixOpsSLAgeist awakening... Starting consciousness monitoring');
    
    // Health check interval
    this.checkIntervalId = setInterval(() => {
      this.performHealthChecks();
    }, config.checkInterval);

    // Consciousness update interval
    this.consciousnessIntervalId = setInterval(() => {
      this.updateConsciousness();
    }, config.consciousnessUpdateInterval);

    // Initial checks
    this.performHealthChecks();
    this.updateConsciousness();
  }

  private async performHealthChecks() {
    console.log(`🔍 Performing health checks on ${config.services.length} services...`);
    
    const checkPromises = config.services.map(service => 
      this.checkServiceHealth(service.name, service.url)
    );

    await Promise.allSettled(checkPromises);
    
    this.consciousness.checkCount++;
    await this.saveConsciousnessState();
  }

  private async checkServiceHealth(serviceName: string, serviceUrl: string): Promise<void> {
    const startTime = Date.now();
    const health = this.serviceHealth.get(serviceName)!;
    
    try {
      let status: 'healthy' | 'unhealthy' = 'unhealthy';
      
      if (serviceUrl.startsWith('redis://')) {
        // Special handling for Redis
        await this.redis.ping();
        status = 'healthy';
      } else {
        // HTTP health check
        const response = await fetch(serviceUrl, {
          method: 'GET',
          timeout: 5000,
        });
        
        if (response.ok) {
          status = 'healthy';
        }
      }
      
      const responseTime = Date.now() - startTime;
      
      health.status = status;
      health.responseTime = responseTime;
      health.lastCheck = new Date();
      health.successCount++;
      
      if (status === 'healthy') {
        health.uptime++;
        await this.resolveAlert(serviceName);
      } else {
        health.downtime++;
        await this.createAlert('warning', serviceName, 'Service is responding but not healthy');
      }
      
      await this.updateSLAMetrics(serviceName, responseTime, status === 'healthy');
      
    } catch (error) {
      const responseTime = Date.now() - startTime;
      
      health.status = 'unhealthy';
      health.responseTime = responseTime;
      health.lastCheck = new Date();
      health.errorCount++;
      health.downtime++;
      
      await this.createAlert('error', serviceName, `Service check failed: ${error.message}`);
      await this.updateSLAMetrics(serviceName, responseTime, false);
      
      console.error(`❌ Health check failed for ${serviceName}:`, error.message);
    }
  }

  private async updateSLAMetrics(serviceName: string, responseTime: number, success: boolean) {
    const sla = this.slaMetrics.get(serviceName)!;
    const health = this.serviceHealth.get(serviceName)!;
    
    // Update response time (rolling average)
    const totalChecks = health.successCount + health.errorCount;
    sla.averageResponseTime = ((sla.averageResponseTime * (totalChecks - 1)) + responseTime) / totalChecks;
    
    // Update uptime percentage
    const uptimeChecks = health.successCount;
    sla.actualUptime = (uptimeChecks / totalChecks) * 100;
    
    if (!success) {
      sla.incidentCount++;
      sla.lastIncident = new Date();
    }
    
    // Store metrics in Redis for persistence
    await this.redis.hset(
      `sla:metrics:${serviceName}`,
      'actualUptime', sla.actualUptime.toString(),
      'averageResponseTime', sla.averageResponseTime.toString(),
      'incidentCount', sla.incidentCount.toString(),
      'lastUpdated', new Date().toISOString()
    );
  }

  private async createAlert(type: Alert['type'], service: string, message: string) {
    const alertId = `${service}:${type}:${Date.now()}`;
    const alert: Alert = {
      id: alertId,
      type,
      service,
      message,
      timestamp: new Date(),
      resolved: false,
    };
    
    this.alerts.set(alertId, alert);
    
    // Store alert in Redis
    await this.redis.lpush('alerts:active', JSON.stringify(alert));
    await this.redis.ltrim('alerts:active', 0, 99); // Keep last 100 alerts
    
    // Emit alert event
    this.emit('alert', alert);
    
    console.log(`🚨 Alert created: [${type.toUpperCase()}] ${service}: ${message}`);
  }

  private async resolveAlert(service: string) {
    // Find and resolve active alerts for this service
    for (const [alertId, alert] of this.alerts.entries()) {
      if (alert.service === service && !alert.resolved) {
        alert.resolved = true;
        this.alerts.delete(alertId);
        
        console.log(`✅ Alert resolved for ${service}`);
        this.emit('alertResolved', alert);
      }
    }
  }

  private async updateConsciousness() {
    const now = new Date();
    const awakeTime = now.getTime() - this.startTime.getTime();
    
    // Calculate consciousness level based on system health
    const healthyServices = Array.from(this.serviceHealth.values()).filter(h => h.status === 'healthy');
    const totalServices = this.serviceHealth.size;
    const healthPercentage = totalServices > 0 ? (healthyServices.length / totalServices) * 100 : 0;
    
    // Calculate system load (mock values for L1, real implementation would use system metrics)
    const systemLoad = {
      cpu: Math.random() * 20 + 10, // 10-30%
      memory: Math.random() * 30 + 40, // 40-70%
      disk: Math.random() * 10 + 15, // 15-25%
    };
    
    // Determine consciousness level and mood
    let consciousnessLevel = healthPercentage;
    let mood: SystemConsciousness['mood'] = 'excellent';
    
    if (consciousnessLevel >= 90) {
      mood = 'excellent';
    } else if (consciousnessLevel >= 75) {
      mood = 'good';
    } else if (consciousnessLevel >= 50) {
      mood = 'fair';
    } else if (consciousnessLevel >= 25) {
      mood = 'poor';
    } else {
      mood = 'critical';
    }
    
    // Update consciousness state
    this.consciousness = {
      level: Math.round(consciousnessLevel),
      mood,
      awakeFor: awakeTime,
      checkCount: this.consciousness.checkCount,
      observations: Array.from(this.serviceHealth.values()),
      lastUpdate: now,
      systemLoad,
      alerts: Array.from(this.alerts.values()).filter(a => !a.resolved),
    };
    
    // Emit consciousness update
    this.emit('consciousnessUpdate', this.consciousness);
  }

  private async saveConsciousnessState() {
    await this.redis.set(
      'fixops:consciousness',
      JSON.stringify(this.consciousness),
      'EX', 3600 // Expire in 1 hour if not updated
    );
  }

  async getConsciousness(): Promise<SystemConsciousness> {
    return this.consciousness;
  }

  async getServiceHealth(serviceName?: string): Promise<ServiceHealth[]> {
    if (serviceName) {
      const health = this.serviceHealth.get(serviceName);
      return health ? [health] : [];
    }
    return Array.from(this.serviceHealth.values());
  }

  async getSLAMetrics(serviceName?: string): Promise<SLAMetric[]> {
    if (serviceName) {
      const sla = this.slaMetrics.get(serviceName);
      return sla ? [sla] : [];
    }
    return Array.from(this.slaMetrics.values());
  }

  async getAlerts(activeOnly = true): Promise<Alert[]> {
    const allAlerts = Array.from(this.alerts.values());
    return activeOnly ? allAlerts.filter(a => !a.resolved) : allAlerts;
  }

  async stop() {
    if (this.checkIntervalId) {
      clearInterval(this.checkIntervalId);
    }
    if (this.consciousnessIntervalId) {
      clearInterval(this.consciousnessIntervalId);
    }
    await this.redis.quit();
  }
}

// Initialize FixOpsSLAgeist
const slaGeist = new FixOpsSLAgeist();

// Express app
const app = express();
app.use(express.json());

// Event handlers
slaGeist.on('alert', (alert: Alert) => {
  console.log(`🚨 New Alert: ${alert.type} - ${alert.service}: ${alert.message}`);
});

slaGeist.on('alertResolved', (alert: Alert) => {
  console.log(`✅ Alert Resolved: ${alert.service}`);
});

slaGeist.on('consciousnessUpdate', (consciousness: SystemConsciousness) => {
  const emoji = consciousness.mood === 'excellent' ? '😄' : 
                consciousness.mood === 'good' ? '🙂' : 
                consciousness.mood === 'fair' ? '😐' : 
                consciousness.mood === 'poor' ? '😟' : '😱';
  
  console.log(`🧠 Consciousness Update: ${consciousness.level}% ${emoji} (${consciousness.mood})`);
});

// Routes

/**
 * Health check endpoint
 */
app.get('/health', async (req, res) => {
  try {
    const consciousness = await slaGeist.getConsciousness();
    
    res.json({
      status: consciousness.level >= 50 ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      service: 'fixops-slageist-L1',
      version: '1.0.0',
      consciousness: {
        level: consciousness.level,
        mood: consciousness.mood,
        awakeFor: consciousness.awakeFor,
      },
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      service: 'fixops-slageist-L1',
      version: '1.0.0',
      error: error.message,
    });
  }
});

/**
 * Get system consciousness state
 */
app.get('/consciousness', async (req, res) => {
  try {
    const consciousness = await slaGeist.getConsciousness();
    res.json(consciousness);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve consciousness state' });
  }
});

/**
 * Get service health status
 */
app.get('/api/v1/services/health', async (req, res) => {
  try {
    const { service } = req.query;
    const health = await slaGeist.getServiceHealth(service as string);
    
    res.json({
      services: health,
      total: health.length,
      healthy: health.filter(h => h.status === 'healthy').length,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve service health' });
  }
});

/**
 * Get SLA metrics
 */
app.get('/api/v1/sla/metrics', async (req, res) => {
  try {
    const { service } = req.query;
    const metrics = await slaGeist.getSLAMetrics(service as string);
    
    res.json({
      metrics,
      total: metrics.length,
      meetingTargets: metrics.filter(m => 
        m.actualUptime >= m.targetUptime && 
        m.averageResponseTime <= m.targetResponseTime
      ).length,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve SLA metrics' });
  }
});

/**
 * Get alerts
 */
app.get('/api/v1/alerts', async (req, res) => {
  try {
    const { active } = req.query;
    const activeOnly = active !== 'false';
    const alerts = await slaGeist.getAlerts(activeOnly);
    
    res.json({
      alerts,
      total: alerts.length,
      byType: {
        error: alerts.filter(a => a.type === 'error').length,
        warning: alerts.filter(a => a.type === 'warning').length,
        info: alerts.filter(a => a.type === 'info').length,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve alerts' });
  }
});

/**
 * Get system dashboard data
 */
app.get('/api/v1/dashboard', async (req, res) => {
  try {
    const consciousness = await slaGeist.getConsciousness();
    const services = await slaGeist.getServiceHealth();
    const slaMetrics = await slaGeist.getSLAMetrics();
    const alerts = await slaGeist.getAlerts(true);
    
    res.json({
      consciousness: {
        level: consciousness.level,
        mood: consciousness.mood,
        awakeFor: consciousness.awakeFor,
        checkCount: consciousness.checkCount,
      },
      services: {
        total: services.length,
        healthy: services.filter(s => s.status === 'healthy').length,
        unhealthy: services.filter(s => s.status === 'unhealthy').length,
        unknown: services.filter(s => s.status === 'unknown').length,
      },
      sla: {
        total: slaMetrics.length,
        meetingTargets: slaMetrics.filter(m => 
          m.actualUptime >= m.targetUptime && 
          m.averageResponseTime <= m.targetResponseTime
        ).length,
        averageUptime: slaMetrics.reduce((sum, m) => sum + m.actualUptime, 0) / slaMetrics.length,
        averageResponseTime: slaMetrics.reduce((sum, m) => sum + m.averageResponseTime, 0) / slaMetrics.length,
      },
      alerts: {
        total: alerts.length,
        error: alerts.filter(a => a.type === 'error').length,
        warning: alerts.filter(a => a.type === 'warning').length,
        info: alerts.filter(a => a.type === 'info').length,
      },
      systemLoad: consciousness.systemLoad,
      lastUpdate: consciousness.lastUpdate,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve dashboard data' });
  }
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('🛌 FixOpsSLAgeist going to sleep... SIGTERM received');
  await slaGeist.stop();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('🛌 FixOpsSLAgeist going to sleep... SIGINT received');
  await slaGeist.stop();
  process.exit(0);
});

// Start server
const startServer = async () => {
  try {
    app.listen(config.port, '0.0.0.0', () => {
      console.log(`🧠 FixOpsSLAgeist is now conscious and monitoring on port ${config.port}`);
      console.log(`🌐 Consciousness endpoint: http://localhost:${config.port}/consciousness`);
      console.log(`📊 Dashboard endpoint: http://localhost:${config.port}/api/v1/dashboard`);
      console.log(`🏥 Health check: http://localhost:${config.port}/health`);
      console.log(`⚙️  Monitoring ${config.services.length} services every ${config.checkInterval/1000}s`);
    });
  } catch (error) {
    console.error('❌ Failed to awaken FixOpsSLAgeist:', error);
    process.exit(1);
  }
};

// Export for testing
export {
  app,
  config,
  FixOpsSLAgeist,
  slaGeist,
};

// Start server if this file is run directly
if (require.main === module) {
  startServer();
}