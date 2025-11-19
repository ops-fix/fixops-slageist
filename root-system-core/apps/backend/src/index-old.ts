/**
 * GitOps Autopilot Backend API
 * 模塊化 Express 服務器
 */

import express from 'express';
import cors from 'cors';
import { createClient } from 'redis';
import { Pool } from 'pg';
import { createApiRoutes } from './routes/index';

const app = express();
const PORT = process.env.PORT || 3000;
const REDIS_URL = process.env.REDIS_URL || 'redis://event-bus:6379';
const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:postgres@database:5432/gitops';

// 中間件
app.use(cors());
app.use(express.json());

// 全局變量
let redisClient: ReturnType<typeof createClient> | null = null;
const pool = new Pool({ connectionString: DATABASE_URL });

// 初始化 Redis 連接
async function initRedis() {
  try {
    redisClient = createClient({ url: REDIS_URL });
    await redisClient.connect();
    console.log('✅ Redis connected successfully');
    return true;
  } catch (error) {
    console.error('❌ Redis connection failed:', error);
    return false;
  }
}

// 測試數據庫連接
async function testDatabase() {
  try {
    await pool.query('SELECT 1');
    console.log('✅ Database connected successfully');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    return false;
  }
}

// 啟動服務
async function startServer() {
  console.log('🚀 Starting GitOps Autopilot Backend...');
  
  // 初始化連接
  await initRedis();
  await testDatabase();
  
  // 掛載 API 路由 - 所有路由都在 /api 下
  app.use('/api', createApiRoutes(pool, redisClient));
  
  // 根路徑重定向
  app.get('/', (req, res) => {
    res.redirect('/api/info');
  });
  
  // 404 處理
  app.use('*', (req, res) => {
    res.status(404).json({
      error: 'Endpoint not found',
      available: '/api/info'
    });
  });

  // 啟動服務器
  app.listen(PORT, () => {
    console.log('');
    console.log('🎉 Backend API is ready!');
    console.log(`📍 Server: http://localhost:${PORT}`);
    console.log(`🏥 Health: http://localhost:${PORT}/api/health`);
    console.log(`📖 Info:   http://localhost:${PORT}/api/info`);
    console.log('');
  });
}

// 優雅關閉
process.on('SIGTERM', async () => {
  console.log('⏹️  Shutting down gracefully...');
  if (redisClient) await redisClient.quit();
  await pool.end();
  process.exit(0);
});

// 啟動應用
startServer().catch((error) => {
  console.error('💥 Failed to start server:', error);
  process.exit(1);
});