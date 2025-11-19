/**
 * FixOps Heart Engine - L1 Standalone
 * 核心執行引擎 - 基礎版本
 *
 * Responsibility:
 * - Deployment execution
 * - Kubernetes operations
 * - Health monitoring
 * - Rollback management
 * - Evidence attestation
 *
 * L1: Standalone Implementation
 * - Local development ready
 * - Docker/kubectl operations
 * - File-based state management
 * - Basic health checks
 */

const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const yaml = require('js-yaml');

// L1 Configuration - Local Development
const config = {
  port: parseInt(process.env.HEART_PORT || '3012'),
  env: 'development',
  kubectl: {
    configPath: process.env.KUBECONFIG || '~/.kube/config',
    namespace: process.env.K8S_NAMESPACE || 'default',
    timeout: 300000, // 5 minutes
  },
  deployment: {
    strategy: 'RollingUpdate',
    maxUnavailable: '25%',
    maxSurge: '25%',
    progressDeadlineSeconds: 600,
  },
  healthCheck: {
    initialDelaySeconds: 30,
    periodSeconds: 10,
    timeoutSeconds: 5,
    successThreshold: 1,
    failureThreshold: 3,
  },
  evidenceDir: path.join(__dirname, '../evidence'),
  manifestDir: path.join(__dirname, '../manifests'),
  rollback: {
    enabled: true,
    autoTrigger: true,
    healthCheckTimeout: 180000, // 3 minutes
  },
};

// Heart State - L1 File-Based
class HeartState {
  constructor() {
    this.stateFile = path.join(config.evidenceDir, 'heart-state.json');
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(this.stateFile)) {
        this.data = JSON.parse(fs.readFileSync(this.stateFile, 'utf8'));
      } else {
        this.data = {
          deployments: {},
          history: [],
          rollbacks: {},
          health: {},
        };
      }
    } catch (error) {
      console.error(`❤️ Failed to load heart state:`, error.message);
      this.data = { deployments: {}, history: [], rollbacks: {}, health: {} };
    }
  }

  save() {
    try {
      fs.writeFileSync(this.stateFile, JSON.stringify(this.data, null, 2));
    } catch (error) {
      console.error(`❤️ Failed to save heart state:`, error.message);
    }
  }

  addDeployment(deployment) {
    this.data.deployments[deployment.id] = deployment;
    this.data.history.push({
      id: deployment.id,
      action: 'deploy',
      timestamp: new Date().toISOString(),
      status: deployment.status,
    });
    this.save();
  }

  updateDeployment(id, updates) {
    if (this.data.deployments[id]) {
      this.data.deployments[id] = { ...this.data.deployments[id], ...updates };
      this.save();
    }
  }

  getDeployment(id) {
    return this.data.deployments[id];
  }

  addRollback(rollback) {
    this.data.rollbacks[rollback.id] = rollback;
    this.data.history.push({
      id: rollback.id,
      action: 'rollback',
      timestamp: new Date().toISOString(),
      status: rollback.status,
    });
    this.save();
  }

  updateHealth(service, status) {
    this.data.health[service] = {
      ...status,
      lastCheck: new Date().toISOString(),
    };
    this.save();
  }

  getHistory(limit = 10) {
    return this.data.history.slice(-limit).reverse();
  }
}

// Initialize Heart
const heartState = new HeartState();
const app = express();

// Middleware
app.use(express.json());

// Heart Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'beating',
    component: 'heart',
    tier: 'L1',
    timestamp: new Date().toISOString(),
    memory: process.memoryUsage(),
    uptime: process.uptime(),
    deployment: {
      activeDeployments: Object.keys(heartState.data.deployments).length,
      totalHistory: heartState.data.history.length,
      rollbacks: Object.keys(heartState.data.rollbacks).length,
    },
    kubectl: checkKubectlConnection(),
  });
});

// Heart Status Dashboard
app.get('/status', (req, res) => {
  const activeDeployments = Object.values(heartState.data.deployments).filter(d =>
    ['running', 'deploying', 'pending'].includes(d.status)
  );

  res.json({
    heart: {
      component: 'heart-engine',
      tier: 'L1',
      status: 'beating',
      timestamp: new Date().toISOString(),
    },
    statistics: {
      activeDeployments: activeDeployments.length,
      totalDeployments: Object.keys(heartState.data.deployments).length,
      successRate: calculateSuccessRate(),
      rollbacks: Object.keys(heartState.data.rollbacks).length,
    },
    activeDeployments,
    recentHistory: heartState.getHistory(),
    healthStatus: heartState.data.health,
  });
});

// Deploy Endpoint - Main Heart Function
app.post('/api/deploy', async (req, res) => {
  const { deploymentId, evidenceHash, manifests, prNumber } = req.body;

  if (!deploymentId || !evidenceHash) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  console.log(`❤️ Heart starting deployment: ${deploymentId}`);

  const deployment = {
    id: deploymentId,
    evidenceHash,
    prNumber,
    status: 'pending',
    startedAt: new Date().toISOString(),
    namespace: config.kubectl.namespace,
    strategy: config.deployment.strategy,
    phase: 'validation',
  };

  heartState.addDeployment(deployment);

  try {
    // Phase 1: Validation
    console.log(`❤️ Phase 1: Validating deployment ${deploymentId}`);
    await validateDeployment(deployment);

    // Phase 2: Pre-deployment checks
    console.log(`❤️ Phase 2: Pre-deployment checks`);
    deployment.phase = 'pre-checks';
    heartState.updateDeployment(deploymentId, deployment);
    await runPreDeploymentChecks(deployment);

    // Phase 3: Execute deployment
    console.log(`❤️ Phase 3: Executing deployment`);
    deployment.phase = 'deploying';
    deployment.status = 'deploying';
    heartState.updateDeployment(deploymentId, deployment);
    await executeDeployment(deployment);

    // Phase 4: Health verification
    console.log(`❤️ Phase 4: Health verification`);
    deployment.phase = 'verification';
    heartState.updateDeployment(deploymentId, deployment);
    await verifyHealth(deployment);

    // Phase 5: Completion
    deployment.status = 'completed';
    deployment.phase = 'completed';
    deployment.completedAt = new Date().toISOString();
    heartState.updateDeployment(deploymentId, deployment);

    console.log(`❤️ Deployment ${deploymentId} completed successfully`);

    // Generate deployment evidence
    await generateDeploymentEvidence(deployment);

    res.json({
      success: true,
      deploymentId,
      status: deployment.status,
      evidence: {
        hash: deployment.evidenceHash,
        deploymentHash: await generateDeploymentHash(deployment),
      },
    });
  } catch (error) {
    console.error(`❤️ Deployment ${deploymentId} failed:`, error.message);

    deployment.status = 'failed';
    deployment.error = error.message;
    deployment.failedAt = new Date().toISOString();
    heartState.updateDeployment(deploymentId, deployment);

    // Auto rollback if enabled
    if (config.rollback.autoTrigger && config.rollback.enabled) {
      console.log(`❤️ Triggering auto-rollback for ${deploymentId}`);
      await triggerRollback(deployment);
    }

    res.status(500).json({
      success: false,
      deploymentId,
      error: error.message,
      rollbackTriggered: config.rollback.autoTrigger,
    });
  }
});

// Rollback Endpoint
app.post('/api/rollback', async (req, res) => {
  const { deploymentId, reason } = req.body;

  if (!deploymentId) {
    return res.status(400).json({ error: 'Deployment ID required' });
  }

  const deployment = heartState.getDeployment(deploymentId);
  if (!deployment) {
    return res.status(404).json({ error: 'Deployment not found' });
  }

  console.log(`❤️ Starting rollback for deployment: ${deploymentId}`);

  try {
    const rollback = await executeRollback(deployment, reason);
    res.json({
      success: true,
      rollbackId: rollback.id,
      status: rollback.status,
    });
  } catch (error) {
    console.error(`❤️ Rollback failed:`, error.message);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Validation Phase
async function validateDeployment(deployment) {
  // Check kubectl connectivity
  const kubectlStatus = checkKubectlConnection();
  if (!kubectlStatus.connected) {
    throw new Error(`Kubectl not available: ${kubectlStatus.error}`);
  }

  // Check namespace exists
  try {
    execSync(`kubectl get namespace ${config.kubectl.namespace}`, {
      encoding: 'utf8',
      timeout: 10000,
    });
  } catch (error) {
    throw new Error(`Namespace ${config.kubectl.namespace} not found`);
  }

  // Verify evidence hash
  if (!deployment.evidenceHash || deployment.evidenceHash.length !== 64) {
    throw new Error('Invalid evidence hash format');
  }

  console.log(`❤️ Validation passed for deployment ${deployment.id}`);
}

// Pre-deployment Checks
async function runPreDeploymentChecks(deployment) {
  // Dry-run deployment
  try {
    const dryRunCommand = `kubectl apply --dry-run=server -f ${config.manifestDir}/ -n ${config.kubectl.namespace}`;
    execSync(dryRunCommand, { encoding: 'utf8', timeout: 30000 });
    console.log(`❤️ Dry-run successful for deployment ${deployment.id}`);
  } catch (error) {
    throw new Error(`Dry-run failed: ${error.message}`);
  }

  // Check resource quotas
  try {
    const quotaCommand = `kubectl describe quota -n ${config.kubectl.namespace}`;
    execSync(quotaCommand, { encoding: 'utf8', timeout: 10000 });
  } catch (error) {
    console.log(`❤️ Warning: Could not check resource quotas: ${error.message}`);
  }
}

// Execute Deployment
async function executeDeployment(deployment) {
  const startTime = Date.now();

  try {
    // Apply manifests
    const deployCommand = `kubectl apply -f ${config.manifestDir}/ -n ${config.kubectl.namespace}`;
    const output = execSync(deployCommand, {
      encoding: 'utf8',
      timeout: config.kubectl.timeout,
    });

    console.log(`❤️ Kubectl apply output:`, output.trim());

    // Wait for rollout
    const rolloutCommand = `kubectl rollout status deployment -n ${config.kubectl.namespace} --timeout=300s`;
    const rolloutOutput = execSync(rolloutCommand, {
      encoding: 'utf8',
      timeout: config.deployment.progressDeadlineSeconds * 1000,
    });

    console.log(`❤️ Rollout status:`, rolloutOutput.trim());

    deployment.deploymentDuration = Date.now() - startTime;
    deployment.kubectlOutput = output.trim();
    deployment.rolloutOutput = rolloutOutput.trim();
  } catch (error) {
    deployment.deploymentDuration = Date.now() - startTime;
    throw new Error(`Deployment execution failed: ${error.message}`);
  }
}

// Health Verification
async function verifyHealth(deployment) {
  const maxWaitTime = config.rollback.healthCheckTimeout;
  const startTime = Date.now();

  console.log(`❤️ Starting health verification for deployment ${deployment.id}`);

  while (Date.now() - startTime < maxWaitTime) {
    try {
      // Check pod status
      const podsCommand = `kubectl get pods -n ${config.kubectl.namespace} -o json`;
      const podsOutput = execSync(podsCommand, { encoding: 'utf8', timeout: 10000 });
      const pods = JSON.parse(podsOutput);

      const healthyPods = pods.items.filter(
        pod =>
          pod.status.phase === 'Running' &&
          pod.status.conditions?.some(
            condition => condition.type === 'Ready' && condition.status === 'True'
          )
      );

      const totalPods = pods.items.length;
      const healthRatio = totalPods > 0 ? healthyPods.length / totalPods : 0;

      console.log(`❤️ Health check: ${healthyPods.length}/${totalPods} pods ready`);

      // Update health status
      heartState.updateHealth(`deployment-${deployment.id}`, {
        healthyPods: healthyPods.length,
        totalPods: totalPods,
        healthRatio: healthRatio,
        status: healthRatio >= 0.8 ? 'healthy' : 'degraded',
      });

      // Consider healthy if 80% of pods are ready
      if (healthRatio >= 0.8) {
        console.log(`❤️ Health verification passed for deployment ${deployment.id}`);
        return;
      }

      // Wait before next check
      await sleep(config.healthCheck.periodSeconds * 1000);
    } catch (error) {
      console.error(`❤️ Health check error:`, error.message);
    }
  }

  throw new Error(`Health verification timeout after ${maxWaitTime}ms`);
}

// Rollback Functions
async function triggerRollback(deployment) {
  const rollback = {
    id: crypto.randomUUID(),
    deploymentId: deployment.id,
    reason: 'auto-rollback-on-failure',
    status: 'pending',
    startedAt: new Date().toISOString(),
  };

  heartState.addRollback(rollback);
  await executeRollback(deployment, rollback.reason, rollback.id);
}

async function executeRollback(deployment, reason = 'manual', rollbackId = null) {
  const rollback = rollbackId
    ? heartState.data.rollbacks[rollbackId]
    : {
        id: crypto.randomUUID(),
        deploymentId: deployment.id,
        reason,
        status: 'pending',
        startedAt: new Date().toISOString(),
      };

  if (!rollbackId) {
    heartState.addRollback(rollback);
  }

  try {
    console.log(`❤️ Executing rollback ${rollback.id} for deployment ${deployment.id}`);

    // Get previous revision
    const historyCommand = `kubectl rollout history deployment -n ${config.kubectl.namespace}`;
    const historyOutput = execSync(historyCommand, { encoding: 'utf8', timeout: 10000 });

    // Rollback to previous revision
    const rollbackCommand = `kubectl rollout undo deployment -n ${config.kubectl.namespace}`;
    const rollbackOutput = execSync(rollbackCommand, {
      encoding: 'utf8',
      timeout: config.kubectl.timeout,
    });

    console.log(`❤️ Rollback command output:`, rollbackOutput.trim());

    // Wait for rollback completion
    const rolloutCommand = `kubectl rollout status deployment -n ${config.kubectl.namespace} --timeout=300s`;
    const rolloutOutput = execSync(rolloutCommand, {
      encoding: 'utf8',
      timeout: 300000,
    });

    rollback.status = 'completed';
    rollback.completedAt = new Date().toISOString();
    rollback.kubectlOutput = rollbackOutput.trim();
    rollback.rolloutOutput = rolloutOutput.trim();

    heartState.data.rollbacks[rollback.id] = rollback;
    heartState.save();

    console.log(`❤️ Rollback ${rollback.id} completed successfully`);
    return rollback;
  } catch (error) {
    rollback.status = 'failed';
    rollback.error = error.message;
    rollback.failedAt = new Date().toISOString();

    heartState.data.rollbacks[rollback.id] = rollback;
    heartState.save();

    throw new Error(`Rollback execution failed: ${error.message}`);
  }
}

// Utility Functions
function checkKubectlConnection() {
  try {
    const output = execSync('kubectl cluster-info', {
      encoding: 'utf8',
      timeout: 5000,
    });
    return {
      connected: true,
      cluster: output.trim(),
    };
  } catch (error) {
    return {
      connected: false,
      error: error.message,
    };
  }
}

function calculateSuccessRate() {
  const total = Object.keys(heartState.data.deployments).length;
  if (total === 0) return 100;

  const successful = Object.values(heartState.data.deployments).filter(
    d => d.status === 'completed'
  ).length;

  return Math.round((successful / total) * 100);
}

async function generateDeploymentEvidence(deployment) {
  const evidence = {
    deployment: {
      id: deployment.id,
      evidenceHash: deployment.evidenceHash,
      status: deployment.status,
      startedAt: deployment.startedAt,
      completedAt: deployment.completedAt,
      duration: deployment.deploymentDuration,
    },
    kubernetes: {
      namespace: deployment.namespace,
      strategy: deployment.strategy,
      kubectlOutput: deployment.kubectlOutput,
      rolloutOutput: deployment.rolloutOutput,
    },
    health: heartState.data.health[`deployment-${deployment.id}`],
    timestamp: new Date().toISOString(),
    tier: 'L1',
    component: 'heart',
  };

  const evidenceFile = path.join(config.evidenceDir, `heart-deployment-${deployment.id}.json`);
  fs.writeFileSync(evidenceFile, JSON.stringify(evidence, null, 2));

  console.log(`❤️ Deployment evidence saved: ${evidenceFile}`);
}

async function generateDeploymentHash(deployment) {
  const deploymentData = {
    id: deployment.id,
    evidenceHash: deployment.evidenceHash,
    status: deployment.status,
    completedAt: deployment.completedAt,
  };

  return crypto.createHash('sha256').update(JSON.stringify(deploymentData)).digest('hex');
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// API Endpoints for Brain/Heartbeat Integration
app.get('/api/heart/status', (req, res) => {
  const activeDeployments = Object.values(heartState.data.deployments).filter(d =>
    ['pending', 'deploying', 'verification'].includes(d.status)
  );

  res.json({
    status: 'beating',
    activeDeployments: activeDeployments.length,
    totalDeployments: Object.keys(heartState.data.deployments).length,
    successRate: calculateSuccessRate(),
    lastHeartbeat: new Date().toISOString(),
  });
});

app.post('/api/heart/execute', async (req, res) => {
  const { action, payload } = req.body;

  switch (action) {
    case 'deploy':
      await handleDeploy(req, res);
      break;
    case 'rollback':
      await handleRollback(req, res);
      break;
    case 'health-check':
      await handleHealthCheck(req, res);
      break;
    default:
      res.status(400).json({ error: 'Unknown action' });
  }
});

// Start Heart Engine
function startHeart() {
  // Ensure directories exist
  [config.evidenceDir, config.manifestDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });

  app.listen(config.port, () => {
    console.log(`❤️ Heart Engine (L1) started on port ${config.port}`);
    console.log(`❤️ Environment: ${config.env}`);
    console.log(`❤️ Kubectl namespace: ${config.kubectl.namespace}`);
    console.log(`❤️ Evidence directory: ${config.evidenceDir}`);
    console.log(`❤️ Manifest directory: ${config.manifestDir}`);

    const kubectlStatus = checkKubectlConnection();
    console.log(
      `❤️ Kubectl status: ${kubectlStatus.connected ? '✅ Connected' : '❌ Disconnected'}`
    );
  });
}

// Error handling
process.on('uncaughtException', error => {
  console.error('❤️ Heart Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❤️ Heart Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('❤️ Heart shutting down gracefully...');
  heartState.save();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('❤️ Heart shutting down gracefully...');
  heartState.save();
  process.exit(0);
});

// Start the heart
if (require.main === module) {
  startHeart();
}

module.exports = { app, heartState, config, startHeart };
