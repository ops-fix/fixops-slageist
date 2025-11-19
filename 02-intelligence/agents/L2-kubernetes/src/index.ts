import express, { Request, Response } from 'express';
import { createClient } from 'redis';

const app = express();
const PORT = process.env.PORT || 3000;
const REDIS_URL = process.env.REDIS_URL || 'redis://event-bus:6379';

app.use(express.json());

let redisClient: ReturnType<typeof createClient> | null = null;

// 初始化 Redis 連接
async function initRedis() {
  try {
    redisClient = createClient({ url: REDIS_URL });
    await redisClient.connect();
    console.log('Connected to Redis event bus');
  } catch (err) {
    console.error('Redis connection error:', err);
  }
}

initRedis();

// 健康檢查
app.get('/health', (_req: Request, res: Response) => {
  const isRedisConnected = redisClient?.isReady || false;
  res.json({
    status: 'healthy',
    service: 'ai-agent',
    redis: isRedisConnected ? 'connected' : 'disconnected',
  });
});

// AI 查詢端點（mock 實現）
app.post('/query', async (req: Request, res: Response) => {
  try {
    const { prompt, model = 'mock-llm' } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt required' });
    }

    // Mock AI 回應
    const response = {
      model,
      prompt,
      response: `Mock AI response to: ${prompt}`,
      timestamp: new Date().toISOString(),
    };

    // 發布到 Redis 事件總線
    if (redisClient?.isReady) {
      await redisClient.publish(
        'ai-events',
        JSON.stringify({
          type: 'query',
          data: response,
        })
      );
    }

    res.json(response);
  } catch (err) {
    console.error('Query error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 流式回應端點
app.post('/stream', (req: Request, res: Response) => {
  const { prompt } = req.body;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  // Mock 流式輸出
  const words = `Mock streaming response to: ${prompt}`.split(' ');
  let index = 0;

  const interval = setInterval(() => {
    if (index < words.length) {
      res.write(`data: ${JSON.stringify({ token: words[index] })}\n\n`);
      index++;
    } else {
      res.write('data: [DONE]\n\n');
      res.end();
      clearInterval(interval);
    }
  }, 100);
});

app.listen(PORT, () => {
  console.log(`AI agent service listening on port ${PORT}`);
});
