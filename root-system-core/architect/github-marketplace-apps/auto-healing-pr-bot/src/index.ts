/**
 * Auto-Healing PR Bot
 */

import express from 'express';
import { App } from 'octokit';
import { logger } from './utils/logger';
import { CodeReviewer } from './engines/code-reviewer';
import { AutoFixer } from './engines/auto-fixer';
import { config } from './config';

const app = new App({
  appId: config.github.appId,
  privateKey: config.github.privateKey,
  webhooks: { secret: config.github.webhookSecret },
});

const codeReviewer = new CodeReviewer();
const autoFixer = new AutoFixer();

// Setup webhooks
app.webhooks.on('pull_request.opened', async ({ octokit, payload }) => {
  logger.info(`PR opened: ${payload.repository.full_name}#${payload.pull_request.number}`);

  const { owner, repo } = payload.repository;
  const prNumber = payload.pull_request.number;

  // Review PR
  const issues = await codeReviewer.review(octokit, owner.login, repo.name, prNumber);

  // Auto-fix issues
  if (issues.length > 0) {
    await autoFixer.fix(octokit, owner.login, repo.name, prNumber, issues);
  }
});

const server = express();
server.use(express.json());

server.get('/health', (req, res) => {
  res.json({ status: 'healthy', version: '1.0.0' });
});

const PORT = config.server.port;
server.listen(PORT, () => {
  logger.info(`Auto-Healing PR Bot running on port ${PORT}`);
});
