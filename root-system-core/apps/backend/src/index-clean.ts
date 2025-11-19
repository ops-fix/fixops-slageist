import express from 'express';import express from 'express';

import cors from 'cors';import cors from 'cors';

import { createClient } from 'redis';import { createClient } from 'redis';

import { Pool } from 'pg';import { Pool } from 'pg';

import { createApiRoutes } from './routes/index';import { CodeScanner } from './code-scanner';

import { createScanRoutes } from './routes/scan-routes';

const app = express();import { createProjectRoutes } from './routes/project-routes';

const PORT = process.env.PORT || 3000;import { createDeploymentRoutes } from './routes/deployment-routes';

const REDIS_URL = process.env.REDIS_URL || 'redis://event-bus:6379';import { createWebhookRoutes } from './routes/webhook-routes';

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:postgres@database:5432/gitops';

const app = express();

app.use(cors());const PORT = process.env.PORT || 3000;

app.use(express.json());const REDIS_URL = process.env.REDIS_URL || 'redis://event-bus:6379';

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:postgres@database:5432/gitops';

// Redis 客戶端

let redisClient: ReturnType<typeof createClient> | null = null;app.use(cors());

app.use(express.json());

// PostgreSQL 連接池

const pool = new Pool({ connectionString: DATABASE_URL });// Redis 客戶端

let redisClient: ReturnType<typeof createClient> | null = null;

// 初始化 Redis

async function initRedis() {// PostgreSQL 連接池

  try {const pool = new Pool({ connectionString: DATABASE_URL });

    redisClient = createClient({ url: REDIS_URL });

    await redisClient.connect();// 初始化代碼掃描器

    console.log('✅ Connected to Redis');let codeScanner: CodeScanner;

  } catch (error) {

    console.error('❌ Redis connection error:', error);// 初始化 Redis 和服務

  }async function initServices() {

}  try {

    redisClient = createClient({ url: REDIS_URL });

// 啟動服務    await redisClient.connect();

async function startServer() {    console.log('✅ Connected to Redis');

  await initRedis();    

      // 初始化代碼掃描器r

  // 掛載 API 路由    codeScanner = new CodeScanner(pool, redisClient);

  app.use('/', createApiRoutes(pool, redisClient));    console.log('✅ Code Scanner initialized');

    } catch (error) {

  // 根路徑重定向到 API 信息    console.error('❌ Service initialization error:', error);

  app.get('/', (req, res) => {  }

    res.redirect('/api/info');}

  });

// 健康檢查

  app.listen(PORT, () => {app.get('/health', async (req, res) => {

    console.log(`🚀 Backend API listening on port ${PORT}`);  try {

    console.log(`📊 Health check: http://localhost:${PORT}/health`);    await pool.query('SELECT 1');

    console.log(`📖 API info: http://localhost:${PORT}/api/info`);    res.json({ 

  });      status: 'healthy', 

}      service: 'backend',

      database: 'connected',

startServer().catch(console.error);      redis: redisClient?.isReady ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(503).json({ 
      status: 'unhealthy', 
      error: 'Database connection failed' 
    });
  }
});

// API 信息
app.get('/', (req, res) => {
  res.json({
    service: 'GitOps Autopilot Backend API',
    version: '2.0.0',
    features: ['項目管理', '部署管理', '代碼掃描', 'GitHub集成'],
    endpoints: {
      health: '/health',
      projects: '/projects',
      deployments: '/deployments',
      codeScan: '/api/scan',
      scanHistory: '/api/scans',
      webhook: '/api/webhook'
    },
    timestamp: new Date().toISOString()
  });
});

// 等待服務初始化完成後註冊路由
initServices().then(() => {
  // ============================================
  // API 路由註冊
  // ============================================
  
  // 項目管理路由
  app.use('/projects', createProjectRoutes(pool, redisClient));
  
  // 部署管理路由
  app.use('/deployments', createDeploymentRoutes(pool));
  
  // 代碼掃描路由
  app.use('/api', createScanRoutes(codeScanner));
  
  // GitHub Webhook 路由
  app.use('/api/webhook', createWebhookRoutes(codeScanner));
  
  console.log('✅ All routes registered');
});

// 啟動伺服器
app.listen(PORT, () => {
  console.log(`🚀 Backend API listening on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔍 Code scanning: http://localhost:${PORT}/api/scan`);
});

// 優雅關閉處理
process.on('SIGTERM', async () => {
  console.log('🛑 Graceful shutdown initiated');
  if (redisClient) {
    await redisClient.quit();
  }
  await pool.end();
  process.exit(0);
});