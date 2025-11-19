const express = require('express');
const app = express();
const PORT = process.env.PORT || 3015;

app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'healthy', 
    service: 'prompt-policies',
    timestamp: new Date().toISOString()
  });
});

app.get('/ready', (req, res) => {
  res.status(200).json({ ready: true, service: 'prompt-policies' });
});

app.get('/api/status', (req, res) => {
  res.json({ status: 'running', service: 'prompt-policies' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`prompt-policies service listening on port ${PORT}`);
});
