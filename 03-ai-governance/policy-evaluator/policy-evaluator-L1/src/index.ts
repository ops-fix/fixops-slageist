import express from 'express';

const app = express();
const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3003;

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'policy-evaluator', port });
});

app.post('/api/policy/evaluate', (req, res) => {
  // Minimal placeholder: echo policy request and return allow by default
  const payload = req.body || {};
  res.json({ decision: 'allow', raw: payload });
});

app.listen(port, () => {
  console.log(`Policy Evaluator placeholder listening on http://0.0.0.0:${port}`);
});

export default app;
