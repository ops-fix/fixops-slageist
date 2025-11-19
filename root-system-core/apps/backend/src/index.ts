import express from 'express';
import cors from 'cors';
import { createClient } from 'redis';
import { Pool } from 'pg';

const app = express();
const PORT = process.env.PORT || 3000;
const REDIS_URL = process.env.REDIS_URL || 'redis://event-bus:6379';
const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:postgres@database:5432/gitops';

app.use(cors());
app.use(express.json());

// Redis 客戶端
let redisClient: ReturnType<typeof createClient> | null = null;

// PostgreSQL 連接池
const pool = new Pool({ connectionString: DATABASE_URL });

// 初始化 Redis
async function initRedis() {
  try {
    redisClient = createClient({ url: REDIS_URL });
    await redisClient.connect();
    console.log('Connected to Redis');
  } catch (error) {
    console.error('Redis connection error:', error);
  }
}

initRedis();

// 健康檢查
app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ 
      status: 'healthy', 
      service: 'backend',
      database: 'connected',
      redis: redisClient?.isReady ? 'connected' : 'disconnected'
    });
  } catch (error) {
    res.status(503).json({ status: 'unhealthy', error: 'Database connection failed' });
  }
});

// API 信息
app.get('/', (req, res) => {
  res.json({
    service: 'GitOps Autopilot Backend API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      projects: '/projects',
      deployments: '/deployments'
    }
  });
});

// 項目管理
app.get('/projects', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM projects ORDER BY created_at DESC LIMIT 10');
    res.json({ projects: result.rows });
  } catch (error) {
    // 如果表不存在,返回空數組
    res.json({ projects: [] });
  }
});

app.post('/projects', async (req, res) => {
  try {
    const { name, description } = req.body;
    
    // 確保表存在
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
    
    // 發布事件到 Redis
    if (redisClient?.isReady) {
      await redisClient.publish('project-events', JSON.stringify({
        type: 'project_created',
        data: result.rows[0]
      }));
    }
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating project:', error);
    res.status(500).json({ error: 'Failed to create project' });
  }
});

// 部署管理
app.get('/deployments', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM deployments ORDER BY deployed_at DESC LIMIT 10');
    res.json({ deployments: result.rows });
  } catch (error) {
    res.json({ deployments: [] });
  }
});

app.post('/deployments', async (req, res) => {
  try {
    const { project_id, environment, status } = req.body;
    
    // 確保表存在
    await pool.query(`
      CREATE TABLE IF NOT EXISTS deployments (
        id SERIAL PRIMARY KEY,
        project_id INTEGER,
        environment VARCHAR(50),
        status VARCHAR(50),
        deployed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    const result = await pool.query(
      'INSERT INTO deployments (project_id, environment, status) VALUES ($1, $2, $3) RETURNING *',
      [project_id, environment, status]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating deployment:', error);
    res.status(500).json({ error: 'Failed to create deployment' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend API listening on port ${PORT}`);
});
