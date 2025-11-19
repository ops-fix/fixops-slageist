import express from 'express';

const app = express();
const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'ai-agent', port });
});

app.get('/api/agents/ping', (_req, res) => {
  res.json({ pong: true, timestamp: Date.now() });
});

app.listen(port, () => {
   
  console.log(`AI Agent placeholder listening on http://0.0.0.0:${port}`);
});

export default app;
