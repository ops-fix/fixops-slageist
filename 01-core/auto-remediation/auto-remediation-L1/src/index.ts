#!/usr/bin/env ts-node
/**
 * Auto-Remediation Engine - L1 Standalone
 * 
 * Autonomous PR creator and self-healing system
 * Zero agent dependency, cost-free automation
 * 
 * @version 1.0.0
 * @tier L1-standalone
 */

import express from 'express';
import { AutonomousRemediationEngine } from './remediation-engine';
import { RemediationConfig } from './types';

const app = express();
app.use(express.json());

// Load configuration from environment
const config: RemediationConfig = {
  githubToken: process.env.GITHUB_TOKEN || '',
  owner: process.env.GITHUB_REPOSITORY?.split('/')[0] || 'root-gov-dev',
  repo: process.env.GITHUB_REPOSITORY?.split('/')[1] || 'ops-core-root-system',
  confidenceThreshold: parseFloat(process.env.CONFIDENCE_THRESHOLD || '0.85'),
  autoMergeEnabled: process.env.AUTO_MERGE_ENABLED === 'true',
  automationLevel: (process.env.AUTOMATION_LEVEL || 'B') as 'A' | 'B' | 'C',
  dryRun: process.env.DRY_RUN === 'true',
  port: parseInt(process.env.PORT || '3015', 10),
};

// Validate configuration
if (!config.githubToken) {
  console.error('❌ GITHUB_TOKEN environment variable is required');
  process.exit(1);
}

const engine = new AutonomousRemediationEngine(config);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    component: 'auto-remediation',
    tier: 'L1',
    config: {
      automationLevel: config.automationLevel,
      autoMergeEnabled: config.autoMergeEnabled,
      confidenceThreshold: config.confidenceThreshold,
      dryRun: config.dryRun,
    },
    capabilities: {
      issueDetection: true,
      fixGeneration: true,
      prAutomation: true,
      agentFree: true,
    },
  });
});

// Status endpoint
app.get('/api/remediation/status', async (req, res) => {
  try {
    const stats = await engine.getStatistics();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get status' });
  }
});

// Trigger remediation endpoint
app.post('/api/remediation/trigger', async (req, res) => {
  try {
    console.log('🔧 Manual remediation triggered');
    const result = await engine.run();
    res.json({
      success: true,
      result,
    });
  } catch (error) {
    console.error('❌ Remediation failed:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : String(error),
    });
  }
});

// Start server
const PORT = config.port;
app.listen(PORT, () => {
  console.log('🤖 Auto-Remediation Engine Started');
  console.log(`📍 Port: ${PORT}`);
  console.log(`🎯 Automation Level: ${config.automationLevel}`);
  console.log(`🔄 Auto-merge: ${config.autoMergeEnabled ? 'Enabled' : 'Disabled'}`);
  console.log(`📊 Confidence Threshold: ${(config.confidenceThreshold * 100).toFixed(0)}%`);
  console.log(`🧪 Dry Run: ${config.dryRun ? 'Yes' : 'No'}`);
  console.log(`💰 Cost: $0/month (Agent-free)`);
  console.log('');
  console.log('Endpoints:');
  console.log(`  GET  http://localhost:${PORT}/health`);
  console.log(`  GET  http://localhost:${PORT}/api/remediation/status`);
  console.log(`  POST http://localhost:${PORT}/api/remediation/trigger`);
  console.log('');
  
  // Auto-run on startup if configured
  if (process.env.AUTO_RUN_ON_STARTUP === 'true') {
    console.log('🚀 Running initial remediation...');
    engine.run().catch(error => {
      console.error('❌ Initial remediation failed:', error);
    });
  }
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('👋 Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('👋 Shutting down gracefully...');
  process.exit(0);
});
