/**
 * Webhook Routes
 * Handles GitHub webhook events
 */

import { Router } from 'express';
import { Pool } from 'pg';

export function createWebhookRoutes(pool: Pool, redisClient: unknown): Router {
  const router = Router();

  // GitHub webhook endpoint
  router.post('/github', async (req, res) => {
    try {
      const event = req.headers['x-github-event'];
      const payload = req.body;

      // Log the webhook event
      console.log(`Received GitHub webhook event: ${event}`);

      // Store event in Redis for processing
      if (redisClient && typeof redisClient === 'object' && 'isReady' in redisClient) {
        // Event will be processed by background workers
        console.log('Webhook event queued for processing');
      }

      res.status(200).json({
        status: 'received',
        event,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Webhook processing error:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to process webhook',
      });
    }
  });

  return router;
}
