/**
 * API 路由主文件
 * Main API Routes Index
 */

import { Router } from 'express';
import { Pool } from 'pg';
// TODO: Uncomment when implementing these routes
// import { createScanRoutes } from './scan';
// import { createWebhookRoutes } from './webhook';
// import { createProjectRoutes } from './projects';
// import { createDeploymentRoutes } from './deployments';

export function createApiRoutes(pool: Pool, redisClient: any): Router {
  const router = Router();

  // 健康檢查
  router.get('/health', async (req, res) => {
    try {
      await pool.query('SELECT 1');
      res.json({
        status: 'healthy',
        service: 'backend',
        database: 'connected',
        redis: redisClient?.isReady ? 'connected' : 'disconnected',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      res.status(503).json({
        status: 'unhealthy',
        error: 'Database connection failed',
        timestamp: new Date().toISOString(),
      });
    }
  });

  // API 信息
  router.get('/info', (req, res) => {
    res.json({
      service: 'GitOps Autopilot Backend API',
      version: '1.0.0',
      features: ['Code Scanning', 'Project Management', 'Deployment Tracking', 'GitHub Webhooks'],
      endpoints: {
        health: '/api/health',
        info: '/api/info',
        scan: '/api/scan',
        scans: '/api/scans',
        projects: '/api/projects',
        deployments: '/api/deployments',
        webhook: '/api/webhook/github',
      },
    });
  });

  // 掛載子路由 - TODO: Uncomment when implementing these routes
  // router.use('/', createScanRoutes(pool, redisClient));      // /api/scan, /api/scans
  // router.use('/webhook', createWebhookRoutes(pool, redisClient)); // /api/webhook/github
  // router.use('/projects', createProjectRoutes(pool, redisClient)); // /api/projects
  // router.use('/deployments', createDeploymentRoutes(pool));   // /api/deployments

  return router;
}
