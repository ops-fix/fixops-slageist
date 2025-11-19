const express = require('express');
const app = express();
const PORT = process.env.PORT || 3017;

app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'healthy', 
    service: 'auto-remediation',
    timestamp: new Date().toISOString()
  });
});

app.get('/ready', (req, res) => {
  res.status(200).json({ ready: true, service: 'auto-remediation' });
});

app.get('/api/status', (req, res) => {
  res.json({ status: 'running', service: 'auto-remediation' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`auto-remediation service listening on port ${PORT}`);
});
