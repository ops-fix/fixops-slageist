import { Router } from 'express';
import scanRoutes from './scan.routes';
import automationRoutes from './automation.routes';
import projectsRoutes from './projects.routes';
import deploymentsRoutes from './deployments.routes';

const router = Router();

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
      '全自動化修復'
    ],
    endpoints: {
      health: '/health',
      scan: '/api/scan',
      automation: '/api/automation', 
      projects: '/api/projects',
      deployments: '/api/deployments',
      webhook: '/api/webhook'
    },
    documentation: 'https://github.com/root-gov-dev/ops-core-root-system'
  });
});

// 健康檢查
router.get('/health', async (req, res) => {
  try {
    const { Container } = await import('typedi');
    const { DatabaseService, EventBusService } = await import('../container');
    
    const database = Container.get(DatabaseService);
    const eventBus = Container.get(EventBusService);
    
    const dbHealth = await database.healthCheck();
    const eventBusHealth = await eventBus.healthCheck();
    
    const healthStatus = {
      status: dbHealth && eventBusHealth ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      services: {
        database: dbHealth ? 'connected' : 'disconnected',
        eventBus: eventBusHealth ? 'connected' : 'disconnected'
      },
      version: '2.0.0',
      uptime: process.uptime()
    };
    
    const statusCode = healthStatus.status === 'healthy' ? 200 : 503;
    res.status(statusCode).json(healthStatus);
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      error: 'Health check failed',
      timestamp: new Date().toISOString()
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
    const { Container } = await import('typedi');
    const { CodeScanService } = await import('../services/code-scan.service');
    const { LoggerService } = await import('../container');
    
    const codeScanService = Container.get(CodeScanService);
    const logger = Container.get(LoggerService);
    
    const event = req.headers['x-github-event'];
    const payload = req.body;
    
    logger.info('GitHub webhook received', { event, repository: payload?.repository?.full_name });
    
    // 處理 Pull Request 事件
    if (event === 'pull_request' && payload.action === 'opened') {
      await codeScanService.startScan({
        repository: payload.repository.full_name,
        branch: payload.pull_request.head.ref,
        scanType: 'full',
        githubUrl: payload.pull_request.html_url,
        requester: payload.pull_request.user.login
      });
      
      logger.info('Auto-scan triggered for PR', { 
        pr: payload.pull_request.number,
        repository: payload.repository.full_name 
      });
    }
    
    // 處理 Push 事件
    if (event === 'push' && !payload.ref.includes('refs/tags/')) {
      await codeScanService.startScan({
        repository: payload.repository.full_name,
        branch: payload.ref.replace('refs/heads/', ''),
        scanType: 'security',
        requester: payload.pusher.name
      });
      
      logger.info('Auto-scan triggered for push', { 
        branch: payload.ref,
        repository: payload.repository.full_name 
      });
    }
    
    res.json({ 
      success: true, 
      message: 'Webhook processed successfully' 
    });
  } catch (error) {
    res.status(500).json({
      error: 'Webhook processing failed',
      details: error.message
    });
  }
});

export default router;