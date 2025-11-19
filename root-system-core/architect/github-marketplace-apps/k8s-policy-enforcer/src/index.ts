/**
 * Smart Kubernetes Policy Enforcer
 */

import express from 'express'; // TODO: Check if this import is used
import { App } from 'octokit'; // TODO: Check if this import is used
import { logger } from './utils/logger'; // TODO: Check if this import is used
import { PolicyEngine } from './engines/policy-engine'; // TODO: Check if this import is used
import { OptimizationEngine } from './engines/optimization-engine'; // TODO: Check if this import is used
import { config } from './config';  // TODO: Check if this import is used
// TODO: Check if this import is used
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
