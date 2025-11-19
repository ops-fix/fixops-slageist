/**
 * FixOps Heartbeat Monitor - L1 Standalone
 * 節拍監控與工作流程引擎 - 基礎版本
 * 
 * Responsibility:
 * - Rhythmic system monitoring
 * - Workflow orchestration
 * - Component coordination
 * - Health pulse generation
 * - Event scheduling
 * 
 * L1: Standalone Implementation
 * - Local development ready
 * - Interval-based monitoring
 * - Event-driven coordination
 * - File-based workflow storage
 */

const express = require('express');
const { EventEmitter } = require('events');
const fs = require('fs');
const path = require('path');
const axios = require('axios');

// L1 Configuration - Local Development
const config = {
  port: parseInt(process.env.HEARTBEAT_PORT || '3013'),
  env: 'development',
  pulse: {
    interval: parseInt(process.env.PULSE_INTERVAL || '30000'), // 30 seconds
    healthCheckInterval: 60000, // 1 minute
    systemScanInterval: 300000, // 5 minutes
    evidenceInterval: 900000 // 15 minutes
  },
  components: {
    brain: { url: 'http://localhost:3011', enabled: true },
    heart: { url: 'http://localhost:3012', enabled: true },
    fixopsSlageist: { url: 'http://localhost:3010', enabled: true }
  },
  workflows: {
    enabled: true,
    directory: path.join(__dirname, '../workflows'),
    autoReload: true
  },
  monitoring: {
    retentionDays: 7,
    alertThreshold: 3, // consecutive failures
    recoveryThreshold: 2 // consecutive successes
  },
  evidenceDir: path.join(__dirname, '../evidence')
};

// Heartbeat State - L1 Event-Driven
class HeartbeatMonitor extends EventEmitter {
  constructor() {
    super();
    this.pulseCount = 0;
    this.startTime = new Date();
    this.componentHealth = new Map();
    this.alerts = [];
    this.workflows = new Map();
    this.schedules = new Map();
    this.stateFile = path.join(config.evidenceDir, 'heartbeat-state.json');
    
    this.load();
    this.setupWorkflows();
  }

  load() {
    try {
      if (fs.existsSync(this.stateFile)) {
        const data = JSON.parse(fs.readFileSync(this.stateFile, 'utf8'));
        this.pulseCount = data.pulseCount || 0;
        this.componentHealth = new Map(data.componentHealth || []);
        this.alerts = data.alerts || [];
      }
    } catch (error) {
      console.error('💓 Failed to load heartbeat state:', error.message);
    }
  }

  save() {
    try {
      const data = {
        pulseCount: this.pulseCount,
        componentHealth: Array.from(this.componentHealth.entries()),
        alerts: this.alerts.slice(-100), // Keep last 100 alerts
        timestamp: new Date().toISOString()
      };
      fs.writeFileSync(this.stateFile, JSON.stringify(data, null, 2));
    } catch (error) {
      console.error('💓 Failed to save heartbeat state:', error.message);
    }
  }

  setupWorkflows() {
    // Load workflows from filesystem
    this.loadWorkflowDefinitions();
    
    // Setup built-in workflows
    this.registerWorkflow('system-health-check', {
      name: 'System Health Check',
      schedule: config.pulse.healthCheckInterval,
      action: () => this.performHealthCheck()
    });

    this.registerWorkflow('component-sync', {
      name: 'Component Synchronization',
      schedule: config.pulse.systemScanInterval,
      action: () => this.syncComponents()
    });

    this.registerWorkflow('evidence-generation', {
      name: 'Evidence Generation',
      schedule: config.pulse.evidenceInterval,
      action: () => this.generateHeartbeatEvidence()
    });

    this.registerWorkflow('alert-cleanup', {
      name: 'Alert Cleanup',
      schedule: 24 * 60 * 60 * 1000, // Daily
      action: () => this.cleanupAlerts()
    });
  }

  loadWorkflowDefinitions() {
    if (!fs.existsSync(config.workflows.directory)) {
      fs.mkdirSync(config.workflows.directory, { recursive: true });
      this.createDefaultWorkflows();
    }

    try {
      const workflowFiles = fs.readdirSync(config.workflows.directory)
        .filter(file => file.endsWith('.json'));

      workflowFiles.forEach(file => {
        const filePath = path.join(config.workflows.directory, file);
        const workflow = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        this.registerWorkflow(workflow.id, workflow);
      });

      console.log(`💓 Loaded ${workflowFiles.length} workflow definitions`);
    } catch (error) {
      console.error('💓 Failed to load workflow definitions:', error.message);
    }
  }

  registerWorkflow(id, workflow) {
    this.workflows.set(id, workflow);
    
    if (workflow.schedule && workflow.action) {
      const intervalId = setInterval(async () => {
        try {
          console.log(`💓 Executing workflow: ${workflow.name || id}`);
          await workflow.action();
        } catch (error) {
          console.error(`💓 Workflow ${id} failed:`, error.message);
          this.addAlert({
            type: 'workflow-failure',
            workflow: id,
            error: error.message,
            timestamp: new Date().toISOString()
          });
        }
      }, workflow.schedule);

      this.schedules.set(id, intervalId);
      console.log(`💓 Registered workflow: ${workflow.name || id} (${workflow.schedule}ms)`);
    }
  }

  // Core Heartbeat Function
  async pulse() {
    this.pulseCount++;
    const pulseTime = new Date();
    
    console.log(`💓 Pulse #${this.pulseCount} - ${pulseTime.toISOString()}`);
    
    // Emit pulse event
    this.emit('pulse', {
      count: this.pulseCount,
      timestamp: pulseTime.toISOString(),
      uptime: Date.now() - this.startTime.getTime()
    });

    // Check component health
    await this.checkComponentsHealth();
    
    // Save state
    this.save();

    // Calculate next pulse
    const nextPulse = new Date(pulseTime.getTime() + config.pulse.interval);
    console.log(`💓 Next pulse scheduled: ${nextPulse.toISOString()}`);
  }

  async checkComponentsHealth() {
    const healthPromises = Object.entries(config.components)
      .filter(([_, component]) => component.enabled)
      .map(([name, component]) => this.checkComponentHealth(name, component.url));

    await Promise.allSettled(healthPromises);
  }

  async checkComponentHealth(name, url) {
    try {
      const response = await axios.get(`${url}/health`, { timeout: 5000 });
      const health = {
        status: 'healthy',
        response: response.data,
        lastCheck: new Date().toISOString(),
        consecutiveFailures: 0
      };

      const previousHealth = this.componentHealth.get(name);
      if (previousHealth && previousHealth.consecutiveFailures > 0) {
        console.log(`💓 Component ${name} recovered`);
        this.addAlert({
          type: 'component-recovered',
          component: name,
          timestamp: new Date().toISOString()
        });
      }

      this.componentHealth.set(name, health);
      
    } catch (error) {
      const previousHealth = this.componentHealth.get(name) || { consecutiveFailures: 0 };
      const consecutiveFailures = previousHealth.consecutiveFailures + 1;
      
      const health = {
        status: 'unhealthy',
        error: error.message,
        lastCheck: new Date().toISOString(),
        consecutiveFailures
      };

      this.componentHealth.set(name, health);
      
      console.error(`💓 Component ${name} unhealthy (${consecutiveFailures} failures):`, error.message);
      
      // Alert on threshold
      if (consecutiveFailures === config.monitoring.alertThreshold) {
        this.addAlert({
          type: 'component-failure',
          component: name,
          error: error.message,
          consecutiveFailures,
          timestamp: new Date().toISOString()
        });
      }
    }
  }

  // Health Check Workflow
  async performHealthCheck() {
    console.log('💓 Performing comprehensive health check');

    const healthReport = {
      timestamp: new Date().toISOString(),
      components: Object.fromEntries(this.componentHealth),
      system: {
        uptime: Date.now() - this.startTime.getTime(),
        pulseCount: this.pulseCount,
        memory: process.memoryUsage(),
        alerts: this.alerts.length
      },
      workflows: Array.from(this.workflows.keys())
    };

    // Save health report
    const reportFile = path.join(config.evidenceDir, `health-report-${Date.now()}.json`);
    fs.writeFileSync(reportFile, JSON.stringify(healthReport, null, 2));

    // Emit health check event
    this.emit('health-check', healthReport);

    return healthReport;
  }

  // Component Sync Workflow
  async syncComponents() {
    console.log('💓 Syncing component states');

    // Get brain decisions
    try {
      const brainResponse = await axios.get(`${config.components.brain.url}/api/brain/decisions`);
      console.log('💓 Brain decisions:', brainResponse.data);
    } catch (error) {
      console.error('💓 Failed to sync with brain:', error.message);
    }

    // Get heart status
    try {
      const heartResponse = await axios.get(`${config.components.heart.url}/api/heart/status`);
      console.log('💓 Heart status:', heartResponse.data);
    } catch (error) {
      console.error('💓 Failed to sync with heart:', error.message);
    }

    // Get FixOps consciousness
    try {
      const consciousnessResponse = await axios.get(`${config.components.fixopsSlageist.url}/consciousness`);
      console.log('💓 System consciousness:', consciousnessResponse.data.consciousness);
    } catch (error) {
      console.error('💓 Failed to sync with consciousness:', error.message);
    }
  }

  // Evidence Generation Workflow
  async generateHeartbeatEvidence() {
    console.log('💓 Generating heartbeat evidence');

    const evidence = {
      heartbeat: {
        pulseCount: this.pulseCount,
        startTime: this.startTime.toISOString(),
        uptime: Date.now() - this.startTime.getTime(),
        lastPulse: new Date().toISOString()
      },
      components: Object.fromEntries(this.componentHealth),
      workflows: Array.from(this.workflows.entries()).map(([id, workflow]) => ({
        id,
        name: workflow.name,
        schedule: workflow.schedule
      })),
      alerts: this.alerts.slice(-10), // Last 10 alerts
      timestamp: new Date().toISOString(),
      tier: 'L1',
      component: 'heartbeat'
    };

    const evidenceFile = path.join(config.evidenceDir, `heartbeat-evidence-${Date.now()}.json`);
    fs.writeFileSync(evidenceFile, JSON.stringify(evidence, null, 2));

    console.log(`💓 Heartbeat evidence saved: ${evidenceFile}`);
    return evidence;
  }

  addAlert(alert) {
    this.alerts.push(alert);
    console.log(`💓 Alert: ${alert.type} - ${alert.component || 'system'}`);
    
    // Emit alert event
    this.emit('alert', alert);
  }

  cleanupAlerts() {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - config.monitoring.retentionDays);
    
    const beforeCount = this.alerts.length;
    this.alerts = this.alerts.filter(alert => 
      new Date(alert.timestamp) > cutoffDate
    );
    
    const removedCount = beforeCount - this.alerts.length;
    if (removedCount > 0) {
      console.log(`💓 Cleaned up ${removedCount} old alerts`);
    }
  }

  createDefaultWorkflows() {
    const defaultWorkflows = [
      {
        id: 'pr-monitoring',
        name: 'PR Monitoring Workflow',
        description: 'Monitor PR processing and gate validation',
        schedule: 60000, // 1 minute
        action: 'checkPRStatus'
      },
      {
        id: 'deployment-monitoring',
        name: 'Deployment Monitoring',
        description: 'Monitor deployment health and rollback triggers',
        schedule: 120000, // 2 minutes
        action: 'checkDeploymentHealth'
      }
    ];

    defaultWorkflows.forEach(workflow => {
      const filePath = path.join(config.workflows.directory, `${workflow.id}.json`);
      fs.writeFileSync(filePath, JSON.stringify(workflow, null, 2));
    });
  }

  // Lifecycle methods
  start() {
    console.log('💓 Starting heartbeat monitor');
    
    // Start main pulse
    this.pulseInterval = setInterval(() => this.pulse(), config.pulse.interval);
    
    console.log(`💓 Heartbeat started with ${config.pulse.interval}ms interval`);
    console.log(`💓 Monitoring ${Object.keys(config.components).length} components`);
    console.log(`💓 Running ${this.workflows.size} workflows`);
  }

  stop() {
    console.log('💓 Stopping heartbeat monitor');
    
    if (this.pulseInterval) {
      clearInterval(this.pulseInterval);
    }
    
    // Clear all scheduled workflows
    this.schedules.forEach((intervalId, workflowId) => {
      clearInterval(intervalId);
      console.log(`💓 Stopped workflow: ${workflowId}`);
    });
    
    this.save();
    console.log('💓 Heartbeat stopped');
  }
}

// Express App for Heartbeat API
const heartbeat = new HeartbeatMonitor();
const app = express();

app.use(express.json());

// Heartbeat Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'beating',
    component: 'heartbeat',
    tier: 'L1',
    timestamp: new Date().toISOString(),
    pulse: {
      count: heartbeat.pulseCount,
      interval: config.pulse.interval,
      uptime: Date.now() - heartbeat.startTime.getTime()
    },
    components: Object.fromEntries(heartbeat.componentHealth),
    workflows: heartbeat.workflows.size,
    alerts: heartbeat.alerts.length
  });
});

// Heartbeat Status
app.get('/status', (req, res) => {
  const now = new Date();
  const uptime = now.getTime() - heartbeat.startTime.getTime();
  
  res.json({
    heartbeat: {
      component: 'heartbeat-monitor',
      tier: 'L1',
      status: 'beating',
      timestamp: now.toISOString()
    },
    pulse: {
      count: heartbeat.pulseCount,
      interval: config.pulse.interval,
      uptime: uptime,
      bpm: Math.round((heartbeat.pulseCount * 60000) / uptime) // beats per minute
    },
    components: Object.fromEntries(heartbeat.componentHealth),
    workflows: Array.from(heartbeat.workflows.entries()).map(([id, workflow]) => ({
      id,
      name: workflow.name,
      schedule: workflow.schedule
    })),
    alerts: {
      total: heartbeat.alerts.length,
      recent: heartbeat.alerts.slice(-5)
    }
  });
});

// Workflow Management
app.get('/api/workflows', (req, res) => {
  const workflows = Array.from(heartbeat.workflows.entries()).map(([id, workflow]) => ({
    id,
    name: workflow.name,
    description: workflow.description,
    schedule: workflow.schedule,
    enabled: heartbeat.schedules.has(id)
  }));

  res.json({ workflows });
});

app.post('/api/workflows/:id/trigger', async (req, res) => {
  const { id } = req.params;
  const workflow = heartbeat.workflows.get(id);

  if (!workflow) {
    return res.status(404).json({ error: 'Workflow not found' });
  }

  try {
    console.log(`💓 Manually triggering workflow: ${id}`);
    await workflow.action();
    res.json({ success: true, workflow: id });
  } catch (error) {
    console.error(`💓 Manual workflow trigger failed:`, error.message);
    res.status(500).json({ error: error.message });
  }
});

// Alert Management
app.get('/api/alerts', (req, res) => {
  const { limit = 20 } = req.query;
  const alerts = heartbeat.alerts.slice(-parseInt(limit)).reverse();
  
  res.json({
    alerts,
    total: heartbeat.alerts.length,
    summary: {
      componentFailures: heartbeat.alerts.filter(a => a.type === 'component-failure').length,
      workflowFailures: heartbeat.alerts.filter(a => a.type === 'workflow-failure').length,
      recoveries: heartbeat.alerts.filter(a => a.type === 'component-recovered').length
    }
  });
});

// Real-time Events (Server-Sent Events)
app.get('/events', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': '*'
  });

  const onPulse = (data) => {
    res.write(`event: pulse\ndata: ${JSON.stringify(data)}\n\n`);
  };

  const onAlert = (data) => {
    res.write(`event: alert\ndata: ${JSON.stringify(data)}\n\n`);
  };

  const onHealthCheck = (data) => {
    res.write(`event: health-check\ndata: ${JSON.stringify(data)}\n\n`);
  };

  heartbeat.on('pulse', onPulse);
  heartbeat.on('alert', onAlert);
  heartbeat.on('health-check', onHealthCheck);

  req.on('close', () => {
    heartbeat.removeListener('pulse', onPulse);
    heartbeat.removeListener('alert', onAlert);
    heartbeat.removeListener('health-check', onHealthCheck);
  });
});

// Start Heartbeat Server
function startHeartbeat() {
  // Ensure directories exist
  [config.evidenceDir, config.workflows.directory].forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });

  // Start heartbeat monitor
  heartbeat.start();

  // Start API server
  app.listen(config.port, () => {
    console.log(`💓 Heartbeat Monitor (L1) started on port ${config.port}`);
    console.log(`💓 Pulse interval: ${config.pulse.interval}ms`);
    console.log(`💓 Health check interval: ${config.pulse.healthCheckInterval}ms`);
    console.log(`💓 Evidence directory: ${config.evidenceDir}`);
    console.log(`💓 Real-time events: http://localhost:${config.port}/events`);
  });
}

// Error handling
process.on('uncaughtException', (error) => {
  console.error('💓 Heartbeat Uncaught Exception:', error);
  heartbeat.stop();
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('💓 Heartbeat Unhandled Rejection at:', promise, 'reason:', reason);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('💓 Heartbeat shutting down gracefully...');
  heartbeat.stop();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('💓 Heartbeat shutting down gracefully...');
  heartbeat.stop();
  process.exit(0);
});

// Start the heartbeat
if (require.main === module) {
  startHeartbeat();
}

module.exports = { app, heartbeat, config, startHeartbeat };