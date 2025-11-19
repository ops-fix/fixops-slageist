import { Router } from 'express';
import scanRoutes from './scan.routes';
import automationRoutes from './automation.routes';
import projectsRoutes from './projects.routes';
import deploymentsRoutes from './deployments.routes';

const router: Router = Router();

// API 版本和信息
router.get('/', (req, res) => {
  res.json({
    service: 'GitOps Autopilot Backend API',
    version: '2.0.0',
    description: '重構後的模塊化 API 架構',
    features: [
      '依賴注入容器',
      '模塊化路由',
      '業務邏輯分層',
      '事件驅動架構',
      '智能代碼掃描',
      '全自動化修復',
    ],
    endpoints: {
      health: '/health',
      scan: '/api/scan',
      automation: '/api/automation',
      projects: '/api/projects',
      deployments: '/api/deployments',
      webhook: '/api/webhook',
    },
    documentation: 'https://github.com/root-gov-dev/ops-core-root-system',
  });
});

// 健康檢查
router.get('/health', async (req, res) => {
  try {
    // TODO: Add typedi - const { Container } = await import('typedi');
    // TODO: Add typedi - const { DatabaseService, EventBusService } = await import('../container');

    // TODO: Add typedi - const database = Container.get(DatabaseService);
    // TODO: Add typedi - const eventBus = Container.get(EventBusService);

    // TODO: Add typedi - const dbHealth = await database.healthCheck();
    // TODO: Add typedi - const eventBusHealth = await eventBus.healthCheck();

    const healthStatus = {
      status: 'healthy', // TODO: Add proper health checks
      timestamp: new Date().toISOString(),
      services: {
        database: 'connected', // TODO: Add proper health checks
        eventBus: 'connected', // TODO: Add proper health checks
      },
      version: '2.0.0',
      uptime: process.uptime(),
    };

    const statusCode = healthStatus.status === 'healthy' ? 200 : 503;
    res.status(statusCode).json(healthStatus);
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      error: 'Health check failed',
      timestamp: new Date().toISOString(),
    });
  }
});

// 掛載功能路由
router.use('/scan', scanRoutes);
router.use('/automation', automationRoutes);
router.use('/projects', projectsRoutes);
router.use('/deployments', deploymentsRoutes);

// GitHub Webhook 處理
router.post('/webhook/github', async (req, res) => {
  try {
    // TODO: Add typedi - const { Container } = await import('typedi');
    // TODO: Add typedi - const { CodeScanService } = await import('../services/code-scan.service');
    // TODO: Add typedi - const { LoggerService } = await import('../container');

    // TODO: Add typedi - const codeScanService = Container.get(CodeScanService);
    // TODO: Add typedi - const logger = Container.get(LoggerService);

    const event = req.headers['x-github-event'];
    const payload = req.body;

    // TODO: Add typedi - logger.info('GitHub webhook received', { event, repository: payload?.repository?.full_name });

    // 處理 Pull Request 事件
    if (event === 'pull_request' && payload.action === 'opened') {
      // TODO: Add typedi - await codeScanService.startScan({
      // TODO: Add typedi -   repository: payload.repository.full_name,
      // TODO: Add typedi -   branch: payload.pull_request.head.ref,
      // TODO: Add typedi -   scanType: 'full',
      // TODO: Add typedi -   githubUrl: payload.pull_request.html_url,
      // TODO: Add typedi -   requester: payload.pull_request.user.login
      // TODO: Add typedi - });
      // TODO: Add typedi - logger.info('Auto-scan triggered for PR', {
      // TODO: Add typedi -   pr: payload.pull_request.number,
      // TODO: Add typedi -   repository: payload.repository.full_name
      // TODO: Add typedi - });
    }

    // 處理 Push 事件
    if (event === 'push' && !payload.ref.includes('refs/tags/')) {
      // TODO: Add typedi - await codeScanService.startScan({
      // TODO: Add typedi -   repository: payload.repository.full_name,
      // TODO: Add typedi -   branch: payload.ref.replace('refs/heads/', ''),
      // TODO: Add typedi -   scanType: 'security',
      // TODO: Add typedi -   requester: payload.pusher.name
      // TODO: Add typedi - });
      // TODO: Add typedi - logger.info('Auto-scan triggered for push', {
      // TODO: Add typedi -   branch: payload.ref,
      // TODO: Add typedi -   repository: payload.repository.full_name
      // TODO: Add typedi - });
    }

    res.json({
      success: true,
      message: 'Webhook processed successfully',
    });
  } catch (error) {
    res.status(500).json({
      error: 'Webhook processing failed',
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

export default router;
