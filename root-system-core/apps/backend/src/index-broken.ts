/**
 * GitOps Autopilot Backend - 模塊化架構主入口
 * 按照 01-13 模塊設計的完整後端系統
 */

import express from 'express';
import cors from 'cors';
import { createClient } from 'redis';
import { Pool } from 'pg';
import { createModuleRegistry } from './modules/module-registry';

// Stub functions for broken file
const createCodeScannerRoutes = (_pool: Pool, _redis: any) => express.Router();
const createDeploymentRoutes = (_pool: Pool) => express.Router();

const app = express();
const PORT = process.env.PORT || 3000;
const REDIS_URL = process.env.REDIS_URL || 'redis://event-bus:6379';
const DATABASE_URL =
  process.env.DATABASE_URL || 'postgresql://postgres:postgres@database:5432/gitops';

// ==================== 中間件配置 ====================
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// 請求日誌中間件
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} - ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// ==================== 基礎設施初始化 ====================
let redisClient: ReturnType<typeof createClient>;
let pool: Pool;

async function initializeInfrastructure() {
  try {
    // 初始化 PostgreSQL
    pool = new Pool({
      connectionString: DATABASE_URL,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });

    await pool.query('SELECT NOW()');
    console.log('✅ PostgreSQL connected');

    // 初始化 Redis
    redisClient = createClient({ url: REDIS_URL });
    await redisClient.connect();
    console.log('✅ Redis connected');

    return { pool, redis: redisClient };
  } catch (error) {
    console.error('❌ Infrastructure initialization failed:', error);
    process.exit(1);
  }
}

// ============================================
// 基礎端點
// ============================================

// 健康檢查
app.get('/health', async (req: any, res: any) => {
  try {
    await pool.query('SELECT 1');
    res.json({
      status: 'healthy',
      service: 'backend',
      database: 'connected',
      redis: redisClient?.isReady ? 'connected' : 'disconnected',
    });
  } catch (error) {
    res.status(503).json({ status: 'unhealthy', error: 'Database connection failed' });
  }
});

// API 信息
app.get('/', (req: any, res: any) => {
  res.json({
    service: 'GitOps Autopilot Backend API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      projects: '/projects',
      deployments: '/deployments',
      scan: '/api/scan',
      scans: '/api/scans',
    },
  });
});

// ============================================
// 簡化的項目管理端點
// ============================================

// 獲取項目列表
app.get('/projects', async (req: any, res: any) => {
  try {
    const result = await pool.query('SELECT * FROM projects ORDER BY created_at DESC LIMIT 10');
    res.json({ projects: result.rows });
  } catch (error) {
    res.json({ projects: [] });
  }
});

// 創建新項目
app.post('/projects', async (req: any, res: any) => {
  try {
    const { name, description } = req.body;

    await pool.query(`
      CREATE TABLE IF NOT EXISTS projects (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    const result = await pool.query(
      'INSERT INTO projects (name, description) VALUES ($1, $2) RETURNING *',
      [name, description]
    );

    if (redisClient?.isReady) {
      await redisClient.publish(
        'project-events',
        JSON.stringify({
          type: 'project_created',
          data: result.rows[0],
        })
      );
    }

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating project:', error);
    res.status(500).json({ error: 'Failed to create project' });
  }
});

// ============================================
// 掛載路由模組
// ============================================

// 代碼掃描路由
app.use('/api', createCodeScannerRoutes(pool, redisClient));

// 部署管理路由
app.use('/deployments', createDeploymentRoutes(pool));

// ============================================
// 啟動服務器
// ============================================

app.listen(PORT, () => {
  console.log(`🚀 Backend API listening on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔍 Code scanner: http://localhost:${PORT}/api/scan`);
  9;
});
