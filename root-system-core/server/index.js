#!/usr/bin/env node
/**
 * GitHub Governance Platform API Server
 * 治理平台 API 伺服器 - 用於接收 GitHub Webhooks 並提供儀表板 API
 */

const http = require('http');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const WEBHOOK_SECRET = process.env.GITHUB_WEBHOOK_SECRET || '';
const NODE_ENV = process.env.NODE_ENV || 'development';

// eslint-disable-next-line no-console$'
'console.log('🚀 啟動 GitHub 治理平台 API 伺服器...');
// eslint-disable-next-line no-console$'
'console.log(`📍 環境: ${NODE_ENV}`);
// eslint-disable-next-line no-console$'
'console.log(`📍 端口: ${PORT}`);

function verifyGitHubSignature(payload, signature) {
  if (!WEBHOOK_SECRET) {
    // eslint-disable-next-line no-console$'
'    console.warn('⚠️ GITHUB_WEBHOOK_SECRET 未設置，跳過簽名驗證');
    return true;
  }
  if (!signature) {
    // eslint-disable-next-line no-console$'
'    console.error('❌ 缺少 x-hub-signature-256 header');
    return false;
  }
  const hmac = crypto.createHmac('sha256', WEBHOOK_SECRET);
  const digest = 'sha256=' + hmac.update(payload).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(digest));
  } catch (error) {
    // eslint-disable-next-line no-console$'
'    console.error('❌ 簽名驗證失敗:', error.message);
    return false;
  }
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      try { resolve(JSON.parse(body)); }
      catch (error) { resolve(body); }
    });
    req.on('error', reject);
  });
}

async function handleWebhook(req, res) {
  try {
    const rawBody = await parseBody(req);
    const body = typeof rawBody === 'string' ? JSON.parse(rawBody) : rawBody;
    const signature = req.headers['x-hub-signature-256'];
    const eventType = req.headers['x-github-event'];
    const deliveryId = req.headers['x-github-delivery'];

    // eslint-disable-next-line no-console$'
'    console.log(`\n📨 收到 GitHub Webhook:`);
    // eslint-disable-next-line no-console$'
'    console.log(`   事件類型: ${eventType}`);
    // eslint-disable-next-line no-console$'
'    console.log(`   Delivery ID: ${deliveryId}`);
    // eslint-disable-next-line no-console$'
'    console.log(`   倉庫: ${body.repository?.full_name || 'N/A'}`);

    const bodyString = typeof rawBody === 'string' ? rawBody : JSON.stringify(rawBody);
    if (!verifyGitHubSignature(bodyString, signature)) {
      // eslint-disable-next-line no-console$'
'      console.error('❌ Webhook 簽名驗證失敗');
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Invalid signature' }));
      return;
    }

    // eslint-disable-next-line no-console$'
'    console.log('✅ Webhook 簽名驗證通過');
    // eslint-disable-next-line no-console$'
'    console.log('✅ Webhook 處理完成\n');

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'success', message: 'Webhook processed', eventId: deliveryId }));
  } catch (error) {
    // eslint-disable-next-line no-console$'
'    console.error('❌ Webhook 處理錯誤:', error);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Internal server error', message: error.message }));
  }
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-github-event, x-hub-signature-256');

  if (req.method === 'OPTIONS') { res.writeHead(200); res.end(); return; }

  // eslint-disable-next-line no-console$'
'  console.log(`${req.method} ${req.url}`);

  if (req.url === '/api/github/webhook' && req.method === 'POST') {
    await handleWebhook(req, res);
  } else if (req.url === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'healthy', uptime: process.uptime() }));
  } else if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('GitHub Governance Platform API Server\nEndpoints:\n- POST /api/github/webhook\n- GET /api/health');
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  }
});

server.listen(PORT, '0.0.0.0', () => {
  // eslint-disable-next-line no-console$'
'  console.log('\n✅ 伺服器已啟動！');
  // eslint-disable-next-line no-console$'
'  console.log(`📍 訪問: http://localhost:${PORT}`);
  // eslint-disable-next-line no-console$'
'  console.log(`📡 Webhook 端點: http://localhost:${PORT}/api/github/webhook\n`);
});

process.on('SIGTERM', () => { server.close(() => process.exit(0)); });
process.on('SIGINT', () => { server.close(() => process.exit(0)); });
