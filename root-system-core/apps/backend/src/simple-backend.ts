import express, { Express, Request, Response } from 'express';
import http from 'http';
import https from 'https';
import { URL } from 'url';

const app: Express = express();
const port = parseInt(process.env.BACKEND_PORT || '3004', 10);

app.use(express.json());

// Core Services API集成
const coreServices = {
  identity: 'http://localhost:3001',
  brain: 'http://localhost:3011',
  heart: 'http://localhost:3012',
  heartbeat: 'http://localhost:3013',
  fixops: 'http://localhost:3010',
};

// 健康檢查
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    service: 'backend-api',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    coreServices: coreServices,
  });
});

// 核心服務狀態聚合API
app.get('/api/core/status', async (_req: Request, res: Response) => {
  const statusPromises = Object.entries(coreServices).map(async ([name, url]) => {
    try {
      const response = await fetch(`${url}/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(2000),
      });
      const data = (await response.json()) as { status?: string };
      return { name, status: data.status || 'unknown', url };
    } catch {
      return { name, status: 'offline', url };
    }
  });

  try {
    const statuses = await Promise.all(statusPromises);
    const overall = statuses.every(
      s =>
        s.status === 'healthy' ||
        s.status === 'loving' ||
        s.status === 'beating' ||
        s.status === 'ok'
    )
      ? 'healthy'
      : 'degraded';

    res.json({
      overall,
      services: statuses,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to fetch core services status',
      timestamp: new Date().toISOString(),
    });
  }
});

// 系統意識API
app.get('/api/consciousness', async (_req: Request, res: Response) => {
  try {
    const response = await fetch('http://localhost:3010/consciousness', {
      signal: AbortSignal.timeout(3000),
    });
    const consciousness = await response.json();
    res.json(consciousness);
  } catch {
    res.status(503).json({
      error: 'Consciousness service unavailable',
      timestamp: new Date().toISOString(),
    });
  }
});

// Brain決策API
app.post('/api/brain/decide', async (req: Request, res: Response) => {
  try {
    const response = await fetch('http://localhost:3011/decide', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body),
      signal: AbortSignal.timeout(5000),
    });
    const decision = await response.json();
    res.json(decision);
  } catch {
    res.status(503).json({
      error: 'Brain service unavailable',
      timestamp: new Date().toISOString(),
    });
  }
});

// Heart情感API
app.get('/api/heart/emotion', async (_req: Request, res: Response) => {
  try {
    const response = await fetch('http://localhost:3012/emotion', {
      signal: AbortSignal.timeout(3000),
    });
    const emotion = await response.json();
    res.json(emotion);
  } catch {
    res.status(503).json({
      error: 'Heart service unavailable',
      timestamp: new Date().toISOString(),
    });
  }
});

// 根路径
app.get('/', (_req: Request, res: Response) => {
  res.json({
    name: 'AI Architect Backend API',
    version: '2.0.0',
    status: 'running',
    coreServicesIntegrated: Object.keys(coreServices).length,
    endpoints: [
      'GET /health',
      'GET /api/core/status',
      'GET /api/consciousness',
      'POST /api/brain/decide',
      'GET /api/heart/emotion',
    ],
  });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 Backend API running on http://0.0.0.0:${port}`);
  console.log('🎯 Core Services Integration: ACTIVE');
  console.log(`📊 Monitoring: ${Object.keys(coreServices).length} core services`);
});
