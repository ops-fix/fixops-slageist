import express, { Request, Response } from 'express';
import Redis from 'ioredis';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const PORT = parseInt(process.env.OBSERVER_SYSTEM_PORT || '3032', 10);
const REDIS_HOST = process.env.REDIS_HOST || 'localhost';
const REDIS_PORT = parseInt(process.env.REDIS_PORT || '6379', 10);

const redis = new Redis({
  host: REDIS_HOST,
  port: REDIS_PORT,
  retryStrategy: () => null,
});

app.use(express.json());

// Module registry
interface ModuleStatus {
  moduleId: string;
  name: string;
  status: 'healthy' | 'degraded' | 'unhealthy' | 'unknown';
  lastCheck: string;
  port?: number;
  uptime?: number;
  metrics?: Record<string, unknown>;
}

interface SystemEvent {
  eventId: string;
  timestamp: string;
  source: string;
  type: string;
  severity: 'info' | 'warning' | 'error' | 'critical';
  message: string;
  data?: unknown;
}

interface Alert {
  alertId: string;
  timestamp: string;
  source: string;
  severity: 'warning' | 'error' | 'critical';
  message: string;
  acknowledged: boolean;
  resolvedAt?: string;
}

// In-memory stores
const modules: Map<string, ModuleStatus> = new Map();
const events: SystemEvent[] = [];
const alerts: Alert[] = [];
const MAX_EVENTS = 200;
const MAX_ALERTS = 100;

// Stats
const stats = {
  totalObservations: 0,
  eventsProcessed: 0,
  alertsGenerated: 0,
  healthChecks: 0,
  modulesMonitored: 0,
};

// Initialize known modules
const knownModules = [
  { id: 'brain', name: 'Brain', port: 3015 },
  { id: 'heart', name: 'Heart', port: 3018 },
  { id: 'heartbeat', name: 'Heartbeat', port: 3020 },
  { id: 'muscle', name: 'Muscle', port: 3022 },
  { id: 'nerve', name: 'Nerve', port: 3024 },
  { id: 'memory', name: 'Memory', port: 3026 },
  { id: 'intent-engine', name: 'Intent Engine', port: 3028 },
  { id: 'observer-self', name: 'Observer Self', port: 3030 },
  { id: 'identity', name: 'Identity', port: 3001 },
  { id: 'fixops-slageist', name: 'FixOps SLAgeist', port: 3010 },
];

knownModules.forEach(m => {
  modules.set(m.id, {
    moduleId: m.id,
    name: m.name,
    status: 'unknown',
    lastCheck: new Date().toISOString(),
    port: m.port,
  });
});

// Health check
app.get('/health', (_req: Request, res: Response) => {
  const systemHealth = calculateSystemHealth();

  const health = {
    status: systemHealth.overallStatus,
    service: 'observer-system',
    tier: 'L1',
    timestamp: new Date().toISOString(),
    stats: {
      ...stats,
      modulesMonitored: modules.size,
      recentEvents: events.length,
      activeAlerts: alerts.filter(a => !a.acknowledged).length,
    },
    systemHealth,
    redis: redis.status === 'ready' ? 'connected' : 'disconnected',
  };

  res.json(health);
});

// Calculate system health
function calculateSystemHealth(): {
  overallStatus: string;
  healthyModules: number;
  degradedModules: number;
  unhealthyModules: number;
  unknownModules: number;
  healthPercentage: number;
  criticalIssues: number;
} {
  let healthy = 0;
  let degraded = 0;
  let unhealthy = 0;
  let unknown = 0;

  modules.forEach(module => {
    switch (module.status) {
      case 'healthy':
        healthy++;
        break;
      case 'degraded':
        degraded++;
        break;
      case 'unhealthy':
        unhealthy++;
        break;
      default:
        unknown++;
    }
  });

  const total = modules.size;
  const healthPercentage = total > 0 ? Math.round((healthy / total) * 100) : 0;

  const criticalIssues = alerts.filter(a => a.severity === 'critical' && !a.acknowledged).length;

  let overallStatus = 'healthy';
  if (unhealthy > 0 || criticalIssues > 0) {
    overallStatus = 'unhealthy';
  } else if (degraded > 0) {
    overallStatus = 'degraded';
  } else if (unknown > total / 2) {
    overallStatus = 'unknown';
  }

  return {
    overallStatus,
    healthyModules: healthy,
    degradedModules: degraded,
    unhealthyModules: unhealthy,
    unknownModules: unknown,
    healthPercentage,
    criticalIssues,
  };
}

// Register/update module status
app.post('/module/status', (req: Request, res: Response) => {
  try {
    const { moduleId, name, status, metrics, uptime } = req.body;

    if (!moduleId) {
      return res.status(400).json({ success: false, error: 'moduleId required' });
    }

    const moduleStatus: ModuleStatus = {
      moduleId,
      name: name || moduleId,
      status: status || 'healthy',
      lastCheck: new Date().toISOString(),
      metrics,
      uptime,
    };

    modules.set(moduleId, moduleStatus);
    stats.totalObservations++;

    // Store in Redis
    redis.setex(`module:status:${moduleId}`, 300, JSON.stringify(moduleStatus)).catch(() => {
      console.warn('⚠️ Redis unavailable, using in-memory only');
    });

    console.log(`👁️ Module status updated: ${moduleId} - ${status}`);

    // Generate alert if unhealthy
    if (status === 'unhealthy' || status === 'degraded') {
      generateAlert(
        moduleId,
        status === 'unhealthy' ? 'error' : 'warning',
        `Module ${name} is ${status}`
      );
    }

    res.json({
      success: true,
      module: moduleStatus,
    });
  } catch (error) {
    console.error('❌ Error updating module status:', error);
    res.status(500).json({ success: false, error: 'Failed to update module status' });
  }
});

// Record system event
app.post('/event', (req: Request, res: Response) => {
  try {
    const event: SystemEvent = {
      eventId: uuidv4(),
      timestamp: new Date().toISOString(),
      source: req.body.source || 'unknown',
      type: req.body.type || 'general',
      severity: req.body.severity || 'info',
      message: req.body.message || 'No message',
      data: req.body.data,
    };

    events.push(event);
    if (events.length > MAX_EVENTS) {
      events.shift();
    }

    stats.eventsProcessed++;

    // Store in Redis
    redis.setex(`event:${event.eventId}`, 3600, JSON.stringify(event)).catch(() => {
      console.warn('⚠️ Redis unavailable, using in-memory only');
    });

    // Subscribe to Redis events channel
    const subscriber = redis.duplicate();
    subscriber.on('message', (_channel: string, message: string) => {
      try {
        const evt = JSON.parse(message);
        if (evt.severity === 'error' || evt.severity === 'critical') {
          generateAlert(evt.source, evt.severity, evt.message);
        }
      } catch {
        // Ignore parse errors
      }
    });
    subscriber.subscribe('system:events').catch(() => {
      console.warn('⚠️ Could not subscribe to events channel');
    });

    console.log(`📋 Event recorded: ${event.source}.${event.type} [${event.severity}]`);

    // Generate alert for high severity events
    if (event.severity === 'error' || event.severity === 'critical') {
      generateAlert(event.source, event.severity, event.message);
    }

    res.json({
      success: true,
      event,
    });
  } catch (error) {
    console.error('❌ Error recording event:', error);
    res.status(500).json({ success: false, error: 'Failed to record event' });
  }
});

// Get system overview
app.get('/overview', (_req: Request, res: Response) => {
  const systemHealth = calculateSystemHealth();
  const recentEvents = events.slice(-20);
  const activeAlerts = alerts.filter(a => !a.acknowledged);

  const overview = {
    timestamp: new Date().toISOString(),
    health: systemHealth,
    modules: Array.from(modules.values()),
    recentEvents,
    activeAlerts,
    stats,
  };

  res.json({
    success: true,
    overview,
  });
});

// Get modules
app.get('/modules', (_req: Request, res: Response) => {
  res.json({
    success: true,
    modules: Array.from(modules.values()),
    total: modules.size,
  });
});

// Get module detail
app.get('/module/:moduleId', (req: Request, res: Response) => {
  const { moduleId } = req.params;
  const module = modules.get(moduleId);

  if (!module) {
    return res.status(404).json({ success: false, error: 'Module not found' });
  }

  const moduleEvents = events.filter(e => e.source === moduleId).slice(-10);
  const moduleAlerts = alerts.filter(a => a.source === moduleId && !a.acknowledged);

  res.json({
    success: true,
    module,
    recentEvents: moduleEvents,
    activeAlerts: moduleAlerts,
  });
});

// Get events
app.get('/events', (req: Request, res: Response) => {
  const { severity, source, limit } = req.query;

  let filtered = events;

  if (severity) {
    filtered = filtered.filter(e => e.severity === severity);
  }

  if (source) {
    filtered = filtered.filter(e => e.source === source);
  }

  const limitNum = limit ? parseInt(limit as string, 10) : 50;
  const result = filtered.slice(-limitNum);

  res.json({
    success: true,
    events: result,
    total: filtered.length,
  });
});

// Get alerts
app.get('/alerts', (req: Request, res: Response) => {
  const { acknowledged } = req.query;

  let filtered = alerts;

  if (acknowledged !== undefined) {
    const ackValue = acknowledged === 'true';
    filtered = filtered.filter(a => a.acknowledged === ackValue);
  }

  res.json({
    success: true,
    alerts: filtered.slice(-50),
    total: filtered.length,
  });
});

// Acknowledge alert
app.post('/alert/:alertId/acknowledge', (req: Request, res: Response) => {
  const { alertId } = req.params;
  const alert = alerts.find(a => a.alertId === alertId);

  if (!alert) {
    return res.status(404).json({ success: false, error: 'Alert not found' });
  }

  alert.acknowledged = true;

  console.log(`✅ Alert acknowledged: ${alertId}`);

  res.json({
    success: true,
    alert,
  });
});

// Resolve alert
app.post('/alert/:alertId/resolve', (req: Request, res: Response) => {
  const { alertId } = req.params;
  const alert = alerts.find(a => a.alertId === alertId);

  if (!alert) {
    return res.status(404).json({ success: false, error: 'Alert not found' });
  }

  alert.acknowledged = true;
  alert.resolvedAt = new Date().toISOString();

  console.log(`✅ Alert resolved: ${alertId}`);

  res.json({
    success: true,
    alert,
  });
});

// Helper function to generate alert
function generateAlert(
  source: string,
  severity: 'warning' | 'error' | 'critical',
  message: string
): void {
  const alert: Alert = {
    alertId: uuidv4(),
    timestamp: new Date().toISOString(),
    source,
    severity,
    message,
    acknowledged: false,
  };

  alerts.push(alert);
  if (alerts.length > MAX_ALERTS) {
    alerts.shift();
  }

  stats.alertsGenerated++;

  // Store in Redis
  redis.setex(`alert:${alert.alertId}`, 86400, JSON.stringify(alert)).catch(() => {
    console.warn('⚠️ Redis unavailable, using in-memory only');
  });

  // Publish alert to Redis
  redis.publish('system:alerts', JSON.stringify(alert)).catch(() => {
    console.warn('⚠️ Could not publish alert');
  });

  console.log(`🚨 Alert generated: ${source} [${severity}] - ${message}`);
}

// Background task: Poll module health
async function pollModuleHealth(): Promise<void> {
  for (const [moduleId, module] of modules.entries()) {
    if (!module.port) continue;

    try {
      const response = await fetch(`http://localhost:${module.port}/health`, {
        signal: AbortSignal.timeout(5000),
      });

      if (response.ok) {
        const data = (await response.json()) as { status?: string };
        modules.set(moduleId, {
          ...module,
          status: (data.status as ModuleStatus['status']) || 'healthy',
          lastCheck: new Date().toISOString(),
        });
      } else {
        modules.set(moduleId, {
          ...module,
          status: 'unhealthy',
          lastCheck: new Date().toISOString(),
        });
      }
    } catch {
      modules.set(moduleId, {
        ...module,
        status: 'unknown',
        lastCheck: new Date().toISOString(),
      });
    }
  }

  stats.healthChecks++;
  stats.modulesMonitored = modules.size;
}

// Start health polling
setInterval(() => {
  pollModuleHealth().catch(err => console.error('❌ Health polling error:', err));
}, 30000); // Every 30 seconds

// Start server
app.listen(PORT, () => {
  console.log('👁️ System Observer Engine starting...');
  console.log(`📊 Observer API listening on port ${PORT}`);
  console.log(`🎯 Monitoring ${modules.size} modules`);
  console.log(`🔄 Health polling every 30 seconds`);
  console.log('✅ System Observer ready');

  // Initial health poll
  pollModuleHealth().catch(err => console.error('❌ Initial health poll error:', err));
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 Shutting down System Observer...');
  redis.disconnect();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 Shutting down System Observer...');
  redis.disconnect();
  process.exit(0);
});
