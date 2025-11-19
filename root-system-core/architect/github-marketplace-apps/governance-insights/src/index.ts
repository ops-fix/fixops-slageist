/**
 * Governance Insights Dashboard
 */

import express from 'express';
import { App } from 'octokit';
import { logger } from './utils/logger';
import { AnalyticsEngine } from './engines/analytics-engine';
import { ReportBuilder } from './engines/report-builder';
import { config } from './config';

const app = new App({
  appId: config.github.appId,
  privateKey: config.github.privateKey,
  webhooks: { secret: config.github.webhookSecret },
});

const analyticsEngine = new AnalyticsEngine();
const reportBuilder = new ReportBuilder();

const server = express();
server.use(express.json());

server.get('/health', (req, res) => {
  res.json({ status: 'healthy', version: '1.0.0' });
});

server.get('/api/dashboard', async (req, res) => {
  try {
    const { installationId } = req.query;
    const octokit = await app.getInstallationOctokit(Number(installationId));

    const insights = await analyticsEngine.generateInsights(octokit);
    res.json({ success: true, insights });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate insights' });
  }
});

server.post('/api/report/generate', async (req, res) => {
  try {
    const { installationId, reportType } = req.body;
    const octokit = await app.getInstallationOctokit(installationId);

    const report = await reportBuilder.generate(octokit, reportType);
    res.json({ success: true, report });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate report' });
  }
});

const PORT = config.server.port;
server.listen(PORT, () => {
  logger.info(`Governance Insights Dashboard running on port ${PORT}`);
});
