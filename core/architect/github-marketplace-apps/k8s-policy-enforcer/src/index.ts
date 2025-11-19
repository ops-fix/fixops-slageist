/**
 * Smart Kubernetes Policy Enforcer
 */

import express from 'express';
import { App } from 'octokit';
import { logger } from './utils/logger';
import { PolicyEngine } from './engines/policy-engine';
import { OptimizationEngine } from './engines/optimization-engine';
import { config } from './config';

const app = new App({
  appId: config.github.appId,
  privateKey: config.github.privateKey,
  webhooks: { secret: config.github.webhookSecret },
});

const policyEngine = new PolicyEngine();
const optimizationEngine = new OptimizationEngine();

const server = express();
server.use(express.json());

server.get('/health', (req, res) => {
  res.json({ status: 'healthy', version: '1.0.0' });
});

server.post('/api/validate', async (req, res) => {
  try {
    const { manifest } = req.body;
    const violations = await policyEngine.validate(manifest);
    res.json({ success: true, violations });
  } catch (error) {
    res.status(500).json({ error: 'Validation failed' });
  }
});

server.post('/api/optimize', async (req, res) => {
  try {
    const { manifest } = req.body;
    const optimized = await optimizationEngine.optimize(manifest);
    res.json({ success: true, optimized });
  } catch (error) {
    res.status(500).json({ error: 'Optimization failed' });
  }
});

const PORT = config.server.port;
server.listen(PORT, () => {
  logger.info(`K8s Policy Enforcer running on port ${PORT}`);
});
