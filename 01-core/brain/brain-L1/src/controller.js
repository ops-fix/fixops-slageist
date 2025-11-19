/**
 * FixOps Brain Controller - L1 Standalone
 * 智能決策與協調引擎 - 基礎版本
 * 
 * Responsibility:
 * - PR automation decision logic
 * - Event coordination
 * - Gate validation management
 * - Evidence chain generation
 * 
 * L1: Standalone Implementation
 * - Local development ready
 * - Basic Express.js server
 * - In-memory state management
 * - Development webhooks
 */

const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const { execSync } = require('child_process');
const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

// L1 Configuration - Local Development
const config = {
  port: parseInt(process.env.BRAIN_PORT || '3011'),
  env: 'development',
  webhookSecret: process.env.GITHUB_WEBHOOK_SECRET || 'dev-secret',
  evidenceDir: path.join(__dirname, '../evidence'),
  gates: {
    lint: { enabled: true, timeout: 30000 },
    security: { enabled: true, timeout: 60000 },
    test: { enabled: true, timeout: 120000 },
    build: { enabled: true, timeout: 180000 },
    policy: { enabled: true, timeout: 45000 }
  },
  notifications: {
    console: true,
    slack: false,
    email: false
  }
};

// Brain State - L1 In-Memory
class BrainState {
  constructor() {
    this.prMap = new Map(); // PR tracking
    this.gateResults = new Map(); // Gate results
    this.evidenceChain = new Map(); // Evidence chains
    this.deploymentQueue = []; // Deployment queue
  }

  updatePR(prNumber, data) {
    this.prMap.set(prNumber, { ...this.prMap.get(prNumber), ...data });
  }

  getPR(prNumber) {
    return this.prMap.get(prNumber) || {};
  }

  setGateResult(prNumber, gate, result) {
    const key = `${prNumber}-${gate}`;
    this.gateResults.set(key, result);
  }

  getGateResults(prNumber) {
    const results = {};
    for (const gate of Object.keys(config.gates)) {
      const key = `${prNumber}-${gate}`;
      results[gate] = this.gateResults.get(key) || { status: 'pending' };
    }
    return results;
  }

  generateEvidenceChain(prNumber) {
    const gateResults = this.getGateResults(prNumber);
    const evidence = {
      prNumber,
      timestamp: new Date().toISOString(),
      gates: gateResults,
      hash: crypto.createHash('sha256')
        .update(JSON.stringify(gateResults))
        .digest('hex'),
      readyForDeployment: Object.values(gateResults)
        .every(result => result.status === 'success')
    };
    this.evidenceChain.set(prNumber, evidence);
    return evidence;
  }

  addToDeploymentQueue(deployment) {
    this.deploymentQueue.push({
      ...deployment,
      queuedAt: new Date().toISOString(),
      status: 'queued'
    });
  }

  getDeploymentQueue() {
    return this.deploymentQueue.filter(d => d.status === 'queued');
  }
}

// Initialize Brain
const brainState = new BrainState();
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Brain Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    component: 'brain',
    tier: 'L1',
    timestamp: new Date().toISOString(),
    memory: process.memoryUsage(),
    uptime: process.uptime(),
    gates: config.gates,
    prCount: brainState.prMap.size,
    queueLength: brainState.getDeploymentQueue().length
  });
});

// Brain Status Dashboard
app.get('/status', (req, res) => {
  const activePRs = Array.from(brainState.prMap.entries())
    .map(([pr, data]) => ({
      pr,
      ...data,
      gates: brainState.getGateResults(pr)
    }));

  res.json({
    brain: {
      component: 'brain-controller',
      tier: 'L1',
      status: 'active',
      timestamp: new Date().toISOString()
    },
    statistics: {
      activePRs: brainState.prMap.size,
      completedGates: brainState.gateResults.size,
      evidenceChains: brainState.evidenceChain.size,
      deploymentQueue: brainState.deploymentQueue.length
    },
    activePRs,
    deploymentQueue: brainState.getDeploymentQueue()
  });
});

// GitHub Webhook Handler - L1 Basic Implementation
app.post('/webhook/github', (req, res) => {
  const signature = req.headers['x-hub-signature-256'];
  const payload = JSON.stringify(req.body);
  
  // L1: Simple signature verification
  const expectedSignature = 'sha256=' + crypto
    .createHmac('sha256', config.webhookSecret)
    .update(payload)
    .digest('hex');

  if (signature !== expectedSignature) {
    return res.status(401).json({ error: 'Invalid signature' });
  }

  const event = req.headers['x-github-event'];
  const { action, pull_request } = req.body;

  console.log(`🧠 Brain received GitHub event: ${event}.${action}`);

  switch (event) {
    case 'pull_request':
      handlePullRequestEvent(action, pull_request);
      break;
    case 'push':
      handlePushEvent(req.body);
      break;
    default:
      console.log(`🧠 Unhandled event type: ${event}`);
  }

  res.status(200).json({ received: true });
});

// PR Event Handler
function handlePullRequestEvent(action, pr) {
  const prNumber = pr.number;
  
  switch (action) {
    case 'opened':
    case 'synchronize':
    case 'reopened':
      brainState.updatePR(prNumber, {
        action,
        title: pr.title,
        branch: pr.head.ref,
        sha: pr.head.sha,
        author: pr.user.login,
        updatedAt: new Date().toISOString(),
        status: 'processing'
      });
      
      console.log(`🧠 Processing PR #${prNumber}: ${pr.title}`);
      triggerGateValidation(prNumber, pr);
      break;
      
    case 'closed':
      if (pr.merged) {
        console.log(`🧠 PR #${prNumber} merged, triggering deployment pipeline`);
        handleMergedPR(prNumber, pr);
      }
      break;
  }
}

// Gate Validation Trigger - L1 Sequential Processing
async function triggerGateValidation(prNumber, pr) {
  console.log(`🧠 Starting gate validation for PR #${prNumber}`);
  
  const gateOrder = ['lint', 'security', 'test', 'build', 'policy'];
  
  for (const gate of gateOrder) {
    if (!config.gates[gate].enabled) {
      console.log(`🧠 Gate ${gate} disabled, skipping`);
      continue;
    }
    
    console.log(`🧠 Executing gate: ${gate} for PR #${prNumber}`);
    
    try {
      const result = await executeGate(gate, pr);
      brainState.setGateResult(prNumber, gate, result);
      
      console.log(`🧠 Gate ${gate} ${result.status} for PR #${prNumber}`);
      
      // L1: Stop on first failure
      if (result.status === 'failure') {
        console.log(`🧠 Gate validation failed at ${gate} for PR #${prNumber}`);
        brainState.updatePR(prNumber, { status: 'failed', failedGate: gate });
        break;
      }
    } catch (error) {
      console.error(`🧠 Gate ${gate} error:`, error.message);
      brainState.setGateResult(prNumber, gate, {
        status: 'error',
        error: error.message,
        timestamp: new Date().toISOString()
      });
      brainState.updatePR(prNumber, { status: 'error', failedGate: gate });
      break;
    }
  }
  
  // Generate evidence chain if all gates passed
  const gateResults = brainState.getGateResults(prNumber);
  const allPassed = gateOrder.every(gate => 
    !config.gates[gate].enabled || gateResults[gate].status === 'success'
  );
  
  if (allPassed) {
    const evidence = brainState.generateEvidenceChain(prNumber);
    console.log(`🧠 Evidence chain generated for PR #${prNumber}: ${evidence.hash}`);
    brainState.updatePR(prNumber, { 
      status: 'ready', 
      evidenceHash: evidence.hash,
      readyForDeployment: true 
    });
  }
}

// Gate Execution - L1 Local Commands
async function executeGate(gate, pr) {
  const startTime = Date.now();
  
  try {
    let command;
    
    switch (gate) {
      case 'lint':
        command = 'npm run lint';
        break;
      case 'security':
        command = 'npm audit --audit-level high';
        break;
      case 'test':
        command = 'npm test';
        break;
      case 'build':
        command = 'npm run build';
        break;
      case 'policy':
        command = 'conftest verify --policy ./conftest/policies ./';
        break;
      default:
        throw new Error(`Unknown gate: ${gate}`);
    }
    
    console.log(`🧠 Executing: ${command}`);
    const output = execSync(command, { 
      encoding: 'utf8', 
      timeout: config.gates[gate].timeout 
    });
    
    return {
      status: 'success',
      gate,
      duration: Date.now() - startTime,
      output: output.trim(),
      timestamp: new Date().toISOString()
    };
    
  } catch (error) {
    return {
      status: 'failure',
      gate,
      duration: Date.now() - startTime,
      error: error.message,
      output: error.stdout || '',
      stderr: error.stderr || '',
      timestamp: new Date().toISOString()
    };
  }
}

// Merged PR Handler - Trigger Deployment
function handleMergedPR(prNumber, pr) {
  const evidence = brainState.evidenceChain.get(prNumber);
  
  if (!evidence || !evidence.readyForDeployment) {
    console.log(`🧠 PR #${prNumber} not ready for deployment, skipping`);
    return;
  }
  
  const deployment = {
    id: crypto.randomUUID(),
    prNumber,
    sha: pr.merge_commit_sha,
    branch: pr.base.ref,
    evidenceHash: evidence.hash,
    status: 'queued',
    createdAt: new Date().toISOString()
  };
  
  brainState.addToDeploymentQueue(deployment);
  console.log(`🧠 Deployment queued: ${deployment.id} for PR #${prNumber}`);
  
  // L1: Immediate processing (no queue management)
  processDeployment(deployment);
}

// Deployment Processing - L1 Basic Implementation
async function processDeployment(deployment) {
  console.log(`🧠 Processing deployment: ${deployment.id}`);
  
  try {
    // L1: Simple kubectl apply simulation
    const command = `echo "kubectl apply -f k8s/ # Deployment ${deployment.id}"`;
    execSync(command);
    
    deployment.status = 'deployed';
    deployment.deployedAt = new Date().toISOString();
    
    console.log(`🧠 Deployment ${deployment.id} completed successfully`);
    
    // Save evidence
    await saveDeploymentEvidence(deployment);
    
  } catch (error) {
    console.error(`🧠 Deployment ${deployment.id} failed:`, error.message);
    deployment.status = 'failed';
    deployment.error = error.message;
    deployment.failedAt = new Date().toISOString();
  }
}

// Evidence Storage - L1 Local File System
async function saveDeploymentEvidence(deployment) {
  const evidenceFile = path.join(config.evidenceDir, `deployment-${deployment.id}.json`);
  
  // Ensure evidence directory exists
  if (!fs.existsSync(config.evidenceDir)) {
    fs.mkdirSync(config.evidenceDir, { recursive: true });
  }
  
  const evidence = {
    deployment,
    timestamp: new Date().toISOString(),
    tier: 'L1',
    component: 'brain'
  };
  
  fs.writeFileSync(evidenceFile, JSON.stringify(evidence, null, 2));
  console.log(`🧠 Evidence saved: ${evidenceFile}`);
}

// API Endpoints for Heart/Heartbeat Integration
app.get('/api/brain/decisions', (req, res) => {
  res.json({
    totalDecisions: brainState.prMap.size + brainState.deploymentQueue.length,
    activePRs: brainState.prMap.size,
    pendingDeployments: brainState.getDeploymentQueue().length,
    evidenceChains: brainState.evidenceChain.size
  });
});

app.post('/api/brain/evaluate', (req, res) => {
  const { prNumber, context } = req.body;
  
  if (!prNumber) {
    return res.status(400).json({ error: 'PR number required' });
  }
  
  const gateResults = brainState.getGateResults(prNumber);
  const evidence = brainState.evidenceChain.get(prNumber);
  
  res.json({
    prNumber,
    gateResults,
    evidence,
    recommendation: evidence?.readyForDeployment ? 'approve' : 'block',
    timestamp: new Date().toISOString()
  });
});

// Start Brain Controller
function startBrain() {
  // Ensure evidence directory exists
  if (!fs.existsSync(config.evidenceDir)) {
    fs.mkdirSync(config.evidenceDir, { recursive: true });
  }
  
  app.listen(config.port, () => {
    console.log(`🧠 Brain Controller (L1) started on port ${config.port}`);
    console.log(`🧠 Environment: ${config.env}`);
    console.log(`🧠 Evidence directory: ${config.evidenceDir}`);
    console.log(`🧠 Gates enabled: ${Object.entries(config.gates)
      .filter(([_, gate]) => gate.enabled)
      .map(([name, _]) => name)
      .join(', ')}`);
  });
}

// Error handling
process.on('uncaughtException', (error) => {
  console.error('🧠 Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('🧠 Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🧠 Brain shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🧠 Brain shutting down gracefully...');
  process.exit(0);
});

// Start the brain
if (require.main === module) {
  startBrain();
}

module.exports = { app, brainState, config, startBrain };