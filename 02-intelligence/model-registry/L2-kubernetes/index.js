const express = require('express');
const app = express();
const PORT = process.env.PORT || 3014;

app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'healthy', 
    service: 'model-registry',
    timestamp: new Date().toISOString()
  });
});

// Ready check endpoint
app.get('/ready', (req, res) => {
  res.status(200).json({ 
    ready: true,
    service: 'model-registry'
  });
});

// Basic API endpoints
app.get('/api/models', (req, res) => {
  res.json({ models: [], message: 'Model registry service is running' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Model Registry service listening on port ${PORT}`);
});
