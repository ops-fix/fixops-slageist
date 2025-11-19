/**
 * GitOps Autopilot Backend - 模塊化架構主入口
 * 按照 01-13 模塊設計的完整後端系統
 */

import express from 'express';
import cors from 'cors';
import { createClient } from 'redis';
import { Pool } from 'pg';
import { createModuleRegistry } from './modules/module-registry';

const app = express();
const PORT = process.env.PORT || 3000;
const REDIS_URL = process.env.REDIS_URL || 'redis://event-bus:6379';
const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:postgres@database:5432/gitops';
const NODE_ENV = process.env.NODE_ENV || 'development';
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

// ==================== 中間件配置 ====================

// Security headers middleware
app.use((req, res, next) => {
  // Security headers for enterprise deployment
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Content Security Policy
  if (NODE_ENV === 'production') {
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'"
    );
  }
  
  next();
});

// CORS configuration with environment-based origin
app.use(
  cors({
    origin: CORS_ORIGIN === '*' ? '*' : CORS_ORIGIN.split(','),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    exposedHeaders: ['X-Total-Count', 'X-Page-Number'],
    maxAge: 86400, // 24 hours
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging middleware with IP tracking
app.use((req, res, next) => {
  const start = Date.now();
  const ip = req.ip || req.socket.remoteAddress;
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    const logLevel = res.statusCode >= 500 ? '❌' : res.statusCode >= 400 ? '⚠️' : '✅';
    console.log(`${logLevel} ${req.method} ${req.path} - ${res.statusCode} (${duration}ms) [${ip}]`);
  });
  
  next();
});

// ==================== 基礎設施初始化 ====================
async function initializeInfrastructure() {
  try {
    // 初始化 PostgreSQL
    const pool = new Pool({ 
      connectionString: DATABASE_URL,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000
    });

    await pool.query('SELECT NOW()');
    console.log('✅ PostgreSQL connected');

    // 初始化 Redis
    const redisClient = createClient({ url: REDIS_URL });
    await redisClient.connect();
    console.log('✅ Redis connected');

    return { pool, redis: redisClient };
  } catch (error) {
    console.error('❌ Infrastructure initialization failed:', error);
    process.exit(1);
  }
}

// ==================== 應用啟動 ====================
async function startApplication() {
  try {
    console.log('🚀 Starting GitOps Autopilot Backend...');
    
    // 初始化基礎設施
    const { pool, redis } = await initializeInfrastructure();
    
    // 創建並初始化模塊註冊器
    console.log('📦 Initializing module registry...');
    const moduleRegistry = await createModuleRegistry(pool, redis);
    
    // 註冊模塊化路由
    const moduleRouter = moduleRegistry.createRouter();
    app.use('/api', moduleRouter);
    
    // ==================== 基礎路由 ====================
    
    // 根端點 - 系統信息
    app.get('/', (req, res) => {
      res.json({
        service: 'GitOps Autopilot Backend',
        version: '2.0.0',
        architecture: 'modular',
        features: [
          '01-core: Identity & Lifecycle Management',
          '02-intelligence: AI Agents & Model Registry', 
          '03-ai-governance: Policy & Decision Support',
          '04-platform: Gateway & Runtime',
          '05-applications: Services & Apps'
        ],
        endpoints: {
          systemHealth: '/api/system/health',
          modules: '/api/system/modules',
          dependencies: '/api/system/dependencies',
          identity: '/api/core/identity',
          lifecycle: '/api/core/lifecycle', 
          agents: '/api/intelligence/agents'
        },
        timestamp: new Date().toISOString()
      });
    });

    // 簡化的健康檢查
    app.get('/health', async (req, res) => {
      try {
        await pool.query('SELECT 1');
        res.json({
          status: 'healthy',
          service: 'backend',
          database: 'connected',
          redis: redis.isReady ? 'connected' : 'disconnected',
          modules: 'initialized',
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        res.status(503).json({
          status: 'unhealthy',
          error: 'Database connection failed'
        });
      }
    });

    // ==================== 啟動服務器 ====================
    const server = app.listen(PORT, () => {
      console.log(`🌟 GitOps Autopilot Backend running on port ${PORT}`);
      console.log(`📊 System health: http://localhost:${PORT}/health`);
      console.log(`🔍 System status: http://localhost:${PORT}/api/system/health`);
      console.log(`👤 Identity API: http://localhost:${PORT}/api/core/identity`);
      console.log(`🤖 Agents API: http://localhost:${PORT}/api/intelligence/agents`);
      console.log(`📋 Module list: http://localhost:${PORT}/api/system/modules`);
    });

    // 優雅關閉處理
    const gracefulShutdown = async (signal: string) => {
      console.log(`\n🔔 Received ${signal}, shutting down gracefully...`);
      
      server.close(async () => {
        console.log('🔒 HTTP server closed');
        
        try {
          await moduleRegistry.shutdown();
          await redis.quit();
          await pool.end();
          console.log('✅ All connections closed');
          process.exit(0);
        } catch (error) {
          console.error('❌ Error during shutdown:', error);
          process.exit(1);
        }
      });
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    process.on('SIGUSR2', () => gracefulShutdown('SIGUSR2'));

  } catch (error) {
    console.error('💥 Failed to start application:', error);
    process.exit(1);
  }
}

// 啟動應用
startApplication();