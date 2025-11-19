/**
 * Auto-Healing PR Bot
 */

import express from 'express'; // TODO: Check if this import is used
import { App } from 'octokit'; // TODO: Check if this import is used
import { logger } from './utils/logger'; // TODO: Check if this import is used
import { CodeReviewer } from './engines/code-reviewer'; // TODO: Check if this import is used
import { AutoFixer } from './engines/auto-fixer'; // TODO: Check if this import is used
import { config } from './config';  // TODO: Check if this import is used
// TODO: Check if this import is used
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
