import express, { Express, Request, Response } from 'express';

const app: Express = express();
const port = parseInt(process.env.HEART_PORT || '3012', 10);

app.use(express.json());

// 簡化的情感狀態
let mood = 'neutral';
let lastUpdate = new Date();

// 健康檢查端點
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'loving',
    service: 'heart',
    mood: mood,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    lastMoodUpdate: lastUpdate.toISOString(),
  });
});

// 狀態端點
app.get('/status', (_req: Request, res: Response) => {
  res.json({
    service: 'Heart Service L1',
    port: port,
    mood: mood,
    capabilities: ['Emotional Intelligence', 'System Wellness'],
    mode: 'offline',
  });
});

// 情緒端點
app.get('/emotion', (_req: Request, res: Response) => {
  res.json({
    mood: mood,
    energy: 80,
    wellness: 85,
    alerts: [],
    lastUpdate: lastUpdate,
  });
});

// 設定情緒
app.post('/emotion', (req: Request, res: Response) => {
  const { newMood } = req.body;
  if (newMood && ['happy', 'content', 'neutral', 'concerned', 'stressed'].includes(newMood)) {
    mood = newMood;
    lastUpdate = new Date();
    console.log(`💖 Heart mood changed to: ${mood}`);
    res.json({ success: true, mood, timestamp: lastUpdate });
  } else {
    res.status(400).json({ error: 'Invalid mood' });
  }
});

app.listen(port, '0.0.0.0', () => {
  console.log(`💖 Heart Service L1 running on http://0.0.0.0:${port}`);
  console.log('🎯 Capabilities: Emotional Intelligence, System Wellness');
  console.log(`💗 Current mood: ${mood}`);
  console.log('💖 Heart running in stable offline mode');
});
