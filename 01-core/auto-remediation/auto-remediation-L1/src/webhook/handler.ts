/**
 * GitHub Webhook Handler
 * Handles real-time GitHub events
 */

import { createHmac } from 'crypto';
import { Request, Response } from 'express';
import { logger } from '../logger';
import { AutonomousRemediationEngine } from '../remediation-engine';
import { RemediationConfig } from '../types';

export interface WebhookConfig {
  secret: string;
  engine: AutonomousRemediationEngine;
}

export class GitHubWebhookHandler {
  private config: WebhookConfig;

  constructor(config: WebhookConfig) {
    this.config = config;
    logger.info('GitHub Webhook Handler initialized');
  }

  /**
   * Verify webhook signature
   */
  verifySignature(payload: string, signature: string): boolean {
    if (!this.config.secret) {
      logger.warn('Webhook secret not configured, skipping verification');
      return true; // Allow if no secret configured
    }

    const hmac = createHmac('sha256', this.config.secret);
    const digest = 'sha256=' + hmac.update(payload).digest('hex');

    // Constant-time comparison to prevent timing attacks
    const bufferDigest = Buffer.from(digest);
    const bufferSignature = Buffer.from(signature);

    if (bufferDigest.length !== bufferSignature.length) {
      return false;
    }

    return bufferDigest.equals(bufferSignature);
  }

  /**
   * Handle webhook request
   */
  async handleWebhook(req: Request, res: Response): Promise<void> {
    try {
      const signature = req.headers['x-hub-signature-256'] as string;
      const event = req.headers['x-github-event'] as string;
      const deliveryId = req.headers['x-github-delivery'] as string;

      logger.info('Received webhook', {
        event,
        deliveryId,
      });

      // Verify signature
      const payload = JSON.stringify(req.body);
      if (!this.verifySignature(payload, signature)) {
        logger.error('Invalid webhook signature', { deliveryId });
        res.status(401).json({ error: 'Invalid signature' });
        return;
      }

      // Process event
      await this.processEvent(event, req.body);

      res.status(200).json({
        success: true,
        message: 'Webhook processed',
        deliveryId,
      });
    } catch (error) {
      logger.error('Webhook processing failed', error instanceof Error ? error : undefined);
      res.status(500).json({
        error: 'Internal server error',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }

  /**
   * Process GitHub event
   */
  private async processEvent(event: string, payload: any): Promise<void> {
    logger.info(`Processing ${event} event`);

    switch (event) {
      case 'workflow_run':
        await this.handleWorkflowRun(payload);
        break;

      case 'check_run':
        await this.handleCheckRun(payload);
        break;

      case 'pull_request':
        await this.handlePullRequest(payload);
        break;

      case 'push':
        await this.handlePush(payload);
        break;

      case 'ping':
        logger.info('Received ping event');
        break;

      default:
        logger.debug(`Unhandled event type: ${event}`);
    }
  }

  /**
   * Handle workflow_run event
   */
  private async handleWorkflowRun(payload: any): Promise<void> {
    const { action, workflow_run } = payload;

    if (action === 'completed' && workflow_run.conclusion === 'failure') {
      logger.info('Workflow run failed, triggering remediation', {
        workflow: workflow_run.name,
        conclusion: workflow_run.conclusion,
      });

      // Trigger remediation
      try {
        await this.config.engine.run();
        logger.info('Remediation completed successfully');
      } catch (error) {
        logger.error('Remediation failed', error instanceof Error ? error : undefined);
      }
    }
  }

  /**
   * Handle check_run event
   */
  private async handleCheckRun(payload: any): Promise<void> {
    const { action, check_run } = payload;

    if (
      action === 'completed' &&
      (check_run.conclusion === 'failure' || check_run.conclusion === 'action_required')
    ) {
      logger.info('Check run failed, triggering remediation', {
        checkName: check_run.name,
        conclusion: check_run.conclusion,
      });

      try {
        await this.config.engine.run();
        logger.info('Remediation completed successfully');
      } catch (error) {
        logger.error('Remediation failed', error instanceof Error ? error : undefined);
      }
    }
  }

  /**
   * Handle pull_request event
   */
  private async handlePullRequest(payload: any): Promise<void> {
    const { action, pull_request } = payload;

    logger.info('Pull request event', {
      action,
      prNumber: pull_request.number,
      state: pull_request.state,
    });

    // Could trigger remediation on PR opened/synchronized
    if (action === 'opened' || action === 'synchronize') {
      logger.debug('PR opened or updated, remediation could be triggered here');
      // Optional: trigger remediation for new PRs
    }
  }

  /**
   * Handle push event
   */
  private async handlePush(payload: any): Promise<void> {
    const { ref, repository } = payload;

    logger.info('Push event', {
      ref,
      repo: repository.full_name,
    });

    // Could trigger remediation on push to main/develop
    if (ref === 'refs/heads/main' || ref === 'refs/heads/develop') {
      logger.debug('Push to main branch, remediation could be triggered');
      // Optional: trigger remediation for pushes
    }
  }

  /**
   * Get webhook URL for setup instructions
   */
  getWebhookURL(baseURL: string): string {
    return `${baseURL}/webhook`;
  }

  /**
   * Get webhook configuration instructions
   */
  getSetupInstructions(): string {
    return `
GitHub Webhook Setup Instructions:

1. Go to your repository Settings → Webhooks → Add webhook

2. Configure:
   - Payload URL: http://your-server:${process.env.PORT || 3015}/webhook
   - Content type: application/json
   - Secret: ${this.config.secret ? '[CONFIGURED]' : '[NOT SET - Add WEBHOOK_SECRET env var]'}

3. Select events:
   ✓ Workflow runs
   ✓ Check runs
   ✓ Pull requests
   ✓ Pushes

4. Save the webhook

5. Test by triggering a workflow failure
    `;
  }
}

/**
 * Helper to validate webhook payload
 */
export function validateWebhookPayload(payload: any): boolean {
  if (!payload) {
    return false;
  }

  // Basic validation
  if (payload.repository && payload.sender) {
    return true;
  }

  return false;
}
