const express = require('express');
const app = express();
const PORT = process.env.PORT || 3019;

app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'healthy', 
    service: 'sbom-tools',
    timestamp: new Date().toISOString()
  });
});

app.get('/ready', (req, res) => {
  res.status(200).json({ ready: true, service: 'sbom-tools' });
});

app.get('/api/status', (req, res) => {
  res.json({ status: 'running', service: 'sbom-tools' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`sbom-tools service listening on port ${PORT}`);
});
