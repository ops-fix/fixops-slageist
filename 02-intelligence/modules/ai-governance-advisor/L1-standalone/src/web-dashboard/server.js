const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const API_URL = process.env.API_URL || 'http://localhost:8080';

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Inject API URL into frontend
app.get('/config.js', (req, res) => {
  res.type('application/javascript');
  res.send(`window.API_URL = '${API_URL}';`);
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});

// Serve index.html for all routes (SPA)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console$'
'  console.log(`✓ AI Governance Advisor Dashboard listening on port ${PORT}`);
  // eslint-disable-next-line no-console$'
'  console.log(`✓ API endpoint: ${API_URL}`);
});
