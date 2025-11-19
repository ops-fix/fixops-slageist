const express = require('express');
const app = express();
const PORT = process.env.PORT || 3018;

app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'healthy', 
    service: 'rag-decision-support',
    timestamp: new Date().toISOString()
  });
});

app.get('/ready', (req, res) => {
  res.status(200).json({ ready: true, service: 'rag-decision-support' });
});

app.get('/api/status', (req, res) => {
  res.json({ status: 'running', service: 'rag-decision-support' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`rag-decision-support service listening on port ${PORT}`);
});
