/**
 * AI Compliance Guardian - GitHub App
 *
 * Automated compliance checking and remediation for GitHub repositories
 * Supports: SOC2, PCI-DSS, HIPAA, GDPR, ISO 27001, FedRAMP
 *
 * @author Architect Platform Team
 * @license Apache-2.0
 */

import express from 'express'; // TODO: Check if this import is used
import { App } from 'octokit'; // TODO: Check if this import is used
import { createNodeMiddleware } from '@octokit/webhooks'; // TODO: Check if this import is used
import dotenv from 'dotenv'; // TODO: Check if this import is used
import { logger } from './utils/logger'; // TODO: Check if this import is used
import { ComplianceEngine } from './engines/compliance-engine'; // TODO: Check if this import is used
import { AutoRemediationEngine } from './engines/auto-remediation-engine'; // TODO: Check if this import is used
import { ReportGenerator } from './services/report-generator'; // TODO: Check if this import is used
import { NotificationService } from './services/notification-service'; // TODO: Check if this import is used
import { setupWebhooks } from './webhooks'; // TODO: Check if this import is used
import { config } from './config';  // TODO: Check if this import is used
// TODO: Check if this import is used
dotenv.config();

/**
 * Initialize the GitHub App
 */
const app = new App({
  appId: config.github.appId,
  privateKey: config.github.privateKey,
  webhooks: {
    secret: config.github.webhookSecret,
  },
  oauth: {
    clientId: config.github.clientId,
    clientSecret: config.github.clientSecret,
  },
});

/**
 * Initialize services
 */
const complianceEngine = new ComplianceEngine();
const remediationEngine = new AutoRemediationEngine();
const reportGenerator = new ReportGenerator();
const notificationService = new NotificationService();

/**
 * Setup webhooks
 */
setupWebhooks(app, {
  complianceEngine,
  remediationEngine,
  reportGenerator,
  notificationService,
});

/**
 * Express server setup
 */
const server = express();
server.use(express.json());

// Health check endpoint
server.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    version: '1.0.0',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// Metrics endpoint
server.get('/metrics', async (req, res) => {
  try {
    const metrics = {
      scans_total: await complianceEngine.getTotalScans(),
      violations_found: await complianceEngine.getTotalViolations(),
      auto_fixes_applied: await remediationEngine.getTotalFixes(),
      reports_generated: await reportGenerator.getTotalReports(),
    };
    res.status(200).json(metrics);
  } catch (error) {
    logger.error('Error fetching metrics:', error);
    res.status(500).json({ error: 'Failed to fetch metrics' });
  }
});

// GitHub App webhook handler
server.use(createNodeMiddleware(app.webhooks, { path: '/api/webhooks' }));

// API endpoints
server.post('/api/scan', async (req, res) => {
  try {
    const { owner, repo, installationId } = req.body;

    logger.info(`Manual scan requested for ${owner}/${repo}`);

    const octokit = await app.getInstallationOctokit(installationId);
    const results = await complianceEngine.scanRepository(octokit, owner, repo);

    res.status(200).json({
      success: true,
      results,
    });
  } catch (error) {
    logger.error('Error during manual scan:', error);
    res.status(500).json({ error: 'Scan failed' });
  }
});

server.post('/api/remediate', async (req, res) => {
  try {
    const { owner, repo, installationId, violations } = req.body;

    logger.info(`Remediation requested for ${owner}/${repo}`);

    const octokit = await app.getInstallationOctokit(installationId);
    const fixes = await remediationEngine.autoRemediate(octokit, owner, repo, violations);

    res.status(200).json({
      success: true,
      fixes,
    });
  } catch (error) {
    logger.error('Error during remediation:', error);
    res.status(500).json({ error: 'Remediation failed' });
  }
});

server.post('/api/report', async (req, res) => {
  try {
    const { owner, repo, installationId, format = 'pdf' } = req.body;

    logger.info(`Report generation requested for ${owner}/${repo}`);

    const octokit = await app.getInstallationOctokit(installationId);
    const report = await reportGenerator.generate(octokit, owner, repo, format);

    res.status(200).json({
      success: true,
      report,
    });
  } catch (error) {
    logger.error('Error generating report:', error);
    res.status(500).json({ error: 'Report generation failed' });
  }
});

// Error handling middleware
server.use(
  (err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
    logger.error('Unhandled error:', err);
    res.status(500).json({
      error: 'Internal server error',
      message: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
  }
);

/**
 * Start the server
 */
const PORT = config.server.port;
server.listen(PORT, () => {
  logger.info(`AI Compliance Guardian is running on port ${PORT}`);
  logger.info(`Environment: ${config.server.env}`);
  logger.info(`Webhook URL: ${config.server.webhookUrl}/api/webhooks`);
});

/**
 * Graceful shutdown
 */
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully...');
  process.exit(0);
});
