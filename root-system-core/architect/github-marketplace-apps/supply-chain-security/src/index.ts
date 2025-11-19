/**
 * Supply Chain Security Automator - GitHub App
 *
 * Automated SBOM generation, signature verification, and vulnerability monitoring
 *
 * @author Architect Platform Team
 * @license Apache-2.0
 */

import express from 'express'; // TODO: Check if this import is used
import { App } from 'octokit'; // TODO: Check if this import is used
import { createNodeMiddleware } from '@octokit/webhooks'; // TODO: Check if this import is used
import dotenv from 'dotenv'; // TODO: Check if this import is used
import { logger } from './utils/logger'; // TODO: Check if this import is used
import { SBOMGenerator } from './engines/sbom-generator'; // TODO: Check if this import is used
import { SignatureVerifier } from './engines/signature-verifier'; // TODO: Check if this import is used
import { VulnerabilityScanner } from './engines/vulnerability-scanner'; // TODO: Check if this import is used
import { DependencyUpdater } from './engines/dependency-updater'; // TODO: Check if this import is used
import { setupWebhooks } from './webhooks'; // TODO: Check if this import is used
import { config } from './config';  // TODO: Check if this import is used
// TODO: Check if this import is used
dotenv.config();

/**
 * Initialize GitHub App
 */
const app = new App({
  appId: config.github.appId,
  privateKey: config.github.privateKey,
  webhooks: {
    secret: config.github.webhookSecret,
  },
});

/**
 * Initialize engines
 */
const sbomGenerator = new SBOMGenerator();
const signatureVerifier = new SignatureVerifier();
const vulnerabilityScanner = new VulnerabilityScanner();
const dependencyUpdater = new DependencyUpdater();

/**
 * Setup webhooks
 */
setupWebhooks(app, {
  sbomGenerator,
  signatureVerifier,
  vulnerabilityScanner,
  dependencyUpdater,
});

/**
 * Express server
 */
const server = express();
server.use(express.json());

// Health check
server.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    version: '1.0.0',
    uptime: process.uptime(),
  });
});

// Metrics
server.get('/metrics', async (req, res) => {
  try {
    const metrics = {
      sboms_generated: await sbomGenerator.getTotalGenerated(),
      vulnerabilities_found: await vulnerabilityScanner.getTotalVulnerabilities(),
      signatures_verified: await signatureVerifier.getTotalVerified(),
      updates_created: await dependencyUpdater.getTotalUpdates(),
    };
    res.status(200).json(metrics);
  } catch (error) {
    logger.error('Error fetching metrics:', error);
    res.status(500).json({ error: 'Failed to fetch metrics' });
  }
});

// API: Generate SBOM
server.post('/api/sbom/generate', async (req, res) => {
  try {
    const { owner, repo, installationId, format = 'spdx' } = req.body;

    const octokit = await app.getInstallationOctokit(installationId);
    const sbom = await sbomGenerator.generate(octokit, owner, repo, format);

    res.status(200).json({
      success: true,
      sbom,
    });
  } catch (error) {
    logger.error('Error generating SBOM:', error);
    res.status(500).json({ error: 'SBOM generation failed' });
  }
});

// API: Scan vulnerabilities
server.post('/api/vulnerabilities/scan', async (req, res) => {
  try {
    const { owner, repo, installationId } = req.body;

    const octokit = await app.getInstallationOctokit(installationId);
    const vulnerabilities = await vulnerabilityScanner.scan(octokit, owner, repo);

    res.status(200).json({
      success: true,
      vulnerabilities,
    });
  } catch (error) {
    logger.error('Error scanning vulnerabilities:', error);
    res.status(500).json({ error: 'Vulnerability scan failed' });
  }
});

// API: Verify signatures
server.post('/api/signatures/verify', async (req, res) => {
  try {
    const { owner, repo, installationId } = req.body;

    const octokit = await app.getInstallationOctokit(installationId);
    const results = await signatureVerifier.verify(octokit, owner, repo);

    res.status(200).json({
      success: true,
      results,
    });
  } catch (error) {
    logger.error('Error verifying signatures:', error);
    res.status(500).json({ error: 'Signature verification failed' });
  }
});

// GitHub webhooks
server.use(createNodeMiddleware(app.webhooks, { path: '/api/webhooks' }));

// Error handling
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
 * Start server
 */
const PORT = config.server.port;
server.listen(PORT, () => {
  logger.info(`Supply Chain Security Automator running on port ${PORT}`);
  logger.info(`Environment: ${config.server.env}`);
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
