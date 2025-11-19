// PR自動化系統 - 核心控制器
// 這是系統的大腦，負責協調所有自動化流程

const express = require('express');
const { Kafka } = require('kafkajs');
const Redis = require('ioredis');
const { Pool } = require('pg');
const WebSocket = require('ws');
const axios = require('axios');
const { Octokit } = require('@octokit/rest');

// ==================== 系統配置 ====================
const CONFIG = {
  server: {
    port: process.env.PORT || 8080,
    host: process.env.HOST || '0.0.0.0',
  },
  database: {
    host: process.env.DB_HOST || 'postgres',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'pr_automation',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
  },
  redis: {
    host: process.env.REDIS_HOST || 'redis',
    port: process.env.REDIS_PORT || 6379,
  },
  kafka: {
    brokers: (process.env.KAFKA_BROKERS || 'kafka:9092').split(','),
    clientId: 'pr-automation-controller',
  },
  github: {
    token: process.env.GITHUB_TOKEN,
    appId: process.env.GITHUB_APP_ID,
    privateKey: process.env.GITHUB_PRIVATE_KEY,
  },
  ai: {
    enabled: process.env.AI_ENABLED === 'true',
    apiEndpoint: process.env.AI_API_ENDPOINT,
    model: process.env.AI_MODEL || 'gpt-4',
  },
};

// ==================== 初始化組件 ====================
const app = express();
const db = new Pool(CONFIG.database);
const redis = new Redis(CONFIG.redis);
const kafka = new Kafka(CONFIG.kafka);
const octokit = new Octokit({ auth: CONFIG.github.token });

let wsServer;
const activeConnections = new Map();

// ==================== 數據庫初始化 ====================
async function initDatabase() {
  const client = await db.connect();
  try {
    // PR表
    await client.query(`
      CREATE TABLE IF NOT EXISTS prs (
        id SERIAL PRIMARY KEY,
        pr_number INTEGER NOT NULL,
        repository VARCHAR(255) NOT NULL,
        commit_sha VARCHAR(64) NOT NULL,
        author VARCHAR(255) NOT NULL,
        status VARCHAR(50) NOT NULL,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW(),
        attestation_hash VARCHAR(64),
        deployment_id VARCHAR(255),
        UNIQUE(repository, pr_number)
      )
    `);

    // Gate執行記錄表
    await client.query(`
      CREATE TABLE IF NOT EXISTS gate_executions (
        id SERIAL PRIMARY KEY,
        pr_id INTEGER REFERENCES prs(id),
        gate_id VARCHAR(50) NOT NULL,
        gate_name VARCHAR(255) NOT NULL,
        status VARCHAR(50) NOT NULL,
        started_at TIMESTAMP DEFAULT NOW(),
        completed_at TIMESTAMP,
        duration_ms INTEGER,
        error_message TEXT,
        evidence_url TEXT,
        metadata JSONB
      )
    `);

    // 部署記錄表
    await client.query(`
      CREATE TABLE IF NOT EXISTS deployments (
        id SERIAL PRIMARY KEY,
        pr_id INTEGER REFERENCES prs(id),
        environment VARCHAR(50) NOT NULL,
        deployment_id VARCHAR(255) UNIQUE NOT NULL,
        status VARCHAR(50) NOT NULL,
        started_at TIMESTAMP DEFAULT NOW(),
        completed_at TIMESTAMP,
        health_check_passed BOOLEAN,
        rollback_available BOOLEAN DEFAULT true,
        rollback_triggered BOOLEAN DEFAULT false,
        metadata JSONB
      )
    `);

    // 證據鏈表
    await client.query(`
      CREATE TABLE IF NOT EXISTS attestation_chains (
        id SERIAL PRIMARY KEY,
        pr_id INTEGER REFERENCES prs(id),
        chain_hash VARCHAR(64) UNIQUE NOT NULL,
        chain_data JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT NOW(),
        verified BOOLEAN DEFAULT false,
        signature TEXT
      )
    `);

    // AI決策記錄表
    await client.query(`
      CREATE TABLE IF NOT EXISTS ai_decisions (
        id SERIAL PRIMARY KEY,
        pr_id INTEGER REFERENCES prs(id),
        decision_type VARCHAR(100) NOT NULL,
        decision_result JSONB NOT NULL,
        confidence_score FLOAT,
        reasoning TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // 指標表
    await client.query(`
      CREATE TABLE IF NOT EXISTS metrics (
        id SERIAL PRIMARY KEY,
        metric_name VARCHAR(100) NOT NULL,
        metric_value FLOAT NOT NULL,
        labels JSONB,
        timestamp TIMESTAMP DEFAULT NOW()
      )
    `);

    console.log('✓ 數據庫初始化完成');
  } finally {
    client.release();
  }
}

// ==================== Kafka 事件處理 ====================
class EventProcessor {
  constructor() {
    this.producer = kafka.producer();
    this.consumer = kafka.consumer({ groupId: 'pr-automation-group' });
  }

  async start() {
    await this.producer.connect();
    await this.consumer.connect();
    
    await this.consumer.subscribe({ 
      topics: [
        'pr.opened',
        'pr.updated', 
        'gate.completed',
        'deployment.started',
        'deployment.completed',
        'health.check.failed',
      ],
      fromBeginning: false 
    });

    await this.consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        const data = JSON.parse(message.value.toString());
        await this.handleEvent(topic, data);
      },
    });

    console.log('✓ Kafka事件處理器啟動');
  }

  async handleEvent(topic, data) {
    console.log(`[Event] ${topic}:`, data);

    switch (topic) {
      case 'pr.opened':
        await this.handlePROpened(data);
        break;
      case 'gate.completed':
        await this.handleGateCompleted(data);
        break;
      case 'health.check.failed':
        await this.handleHealthCheckFailed(data);
        break;
      default:
        console.log(`未處理的事件類型: ${topic}`);
    }

    // 通知所有WebSocket客戶端
    this.broadcastToClients({ type: topic, data });
  }

  async handlePROpened(data) {
    const { pr_number, repository, commit_sha, author } = data;
    
    // 保存PR到數據庫
    const result = await db.query(
      `INSERT INTO prs (pr_number, repository, commit_sha, author, status) 
       VALUES ($1, $2, $3, $4, 'pending') 
       ON CONFLICT (repository, pr_number) 
       DO UPDATE SET commit_sha = $3, status = 'pending', updated_at = NOW()
       RETURNING id`,
      [pr_number, repository, commit_sha, author]
    );
    
    const prId = result.rows[0].id;

    // 自動觸發Gate驗證
    await this.triggerGateValidation(prId, data);
    
    // AI分析PR風險
    if (CONFIG.ai.enabled) {
      await this.analyzeRiskWithAI(prId, data);
    }
  }

  async triggerGateValidation(prId, prData) {
    const gates = ['gate-1', 'gate-2', 'gate-3', 'gate-4', 'gate-5'];
    
    for (const gateId of gates) {
      await this.producer.send({
        topic: 'gate.trigger',
        messages: [{
          key: `${prId}`,
          value: JSON.stringify({ prId, gateId, prData }),
        }],
      });
    }
  }

  async handleGateCompleted(data) {
    const { prId, gateId, status, duration, evidence } = data;
    
    // 記錄Gate執行結果
    await db.query(
      `INSERT INTO gate_executions 
       (pr_id, gate_id, gate_name, status, duration_ms, evidence_url, completed_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
      [prId, gateId, gateId, status, duration, evidence]
    );

    // 檢查所有Gates是否完成
    const allGates = await db.query(
      `SELECT gate_id, status FROM gate_executions WHERE pr_id = $1`,
      [prId]
    );

    if (allGates.rows.length === 5) {
      const allPassed = allGates.rows.every(g => g.status === 'passed');
      
      if (allPassed) {
        // 生成證據鏈
        await this.generateAttestationChain(prId);
        
        // 自動觸發部署
        await this.triggerAutoDeploy(prId);
      } else {
        // 更新PR狀態為失敗
        await db.query(
          `UPDATE prs SET status = 'failed', updated_at = NOW() WHERE id = $1`,
          [prId]
        );
        
        // 發送通知
        await this.notifyPRFailure(prId);
      }
    }
  }

  async handleHealthCheckFailed(data) {
    const { deploymentId, prId, reason } = data;
    
    console.log(`❌ 健康檢查失敗: ${deploymentId}, 原因: ${reason}`);
    
    // 自動觸發回滾
    await this.triggerAutoRollback(prId, deploymentId, reason);
  }

  async generateAttestationChain(prId) {
    const gates = await db.query(
      `SELECT * FROM gate_executions WHERE pr_id = $1 ORDER BY completed_at`,
      [prId]
    );

    const prInfo = await db.query(
      `SELECT * FROM prs WHERE id = $1`,
      [prId]
    );

    const chainData = {
      version: 'v1.0.0',
      pr_number: prInfo.rows[0].pr_number,
      commit_sha: prInfo.rows[0].commit_sha,
      gates_passed: gates.rows.map(g => g.gate_id),
      timestamp: new Date().toISOString(),
      ready_for_deployment: true,
    };

    const chainHash = require('crypto')
      .createHash('sha256')
      .update(JSON.stringify(chainData))
      .digest('hex');

    await db.query(
      `INSERT INTO attestation_chains (pr_id, chain_hash, chain_data, verified)
       VALUES ($1, $2, $3, true)`,
      [prId, chainHash, chainData]
    );

    await db.query(
      `UPDATE prs SET attestation_hash = $1, status = 'ready', updated_at = NOW()
       WHERE id = $2`,
      [chainHash, prId]
    );

    console.log(`✓ 證據鏈生成完成: ${chainHash}`);
  }

  async triggerAutoDeploy(prId) {
    const prInfo = await db.query(
      `SELECT * FROM prs WHERE id = $1`,
      [prId]
    );

    const pr = prInfo.rows[0];
    const deploymentId = `deploy-${Date.now()}-${pr.pr_number}`;

    // 創建部署記錄
    await db.query(
      `INSERT INTO deployments (pr_id, environment, deployment_id, status)
       VALUES ($1, 'staging', $2, 'pending')`,
      [prId, deploymentId]
    );

    // 觸發實際部署
    await this.producer.send({
      topic: 'deployment.trigger',
      messages: [{
        key: `${prId}`,
        value: JSON.stringify({
          prId,
          deploymentId,
          environment: 'staging',
          commitSha: pr.commit_sha,
          attestationHash: pr.attestation_hash,
        }),
      }],
    });

    console.log(`✓ 觸發自動部署: ${deploymentId}`);
  }

  async triggerAutoRollback(prId, deploymentId, reason) {
    // 更新部署狀態
    await db.query(
      `UPDATE deployments 
       SET status = 'failed', rollback_triggered = true, completed_at = NOW()
       WHERE deployment_id = $1`,
      [deploymentId]
    );

    // 觸發回滾
    await this.producer.send({
      topic: 'rollback.trigger',
      messages: [{
        key: `${prId}`,
        value: JSON.stringify({ prId, deploymentId, reason }),
      }],
    });

    // AI分析失敗原因
    if (CONFIG.ai.enabled) {
      await this.analyzeFailureWithAI(prId, deploymentId, reason);
    }

    console.log(`✓ 觸發自動回滾: ${deploymentId}`);
  }

  async analyzeRiskWithAI(prId, prData) {
    try {
      const response = await axios.post(
        `${CONFIG.ai.apiEndpoint}/analyze-risk`,
        {
          prData,
          model: CONFIG.ai.model,
        }
      );

      const { risk_score, risk_factors, recommendations } = response.data;

      await db.query(
        `INSERT INTO ai_decisions 
         (pr_id, decision_type, decision_result, confidence_score, reasoning)
         VALUES ($1, 'risk_analysis', $2, $3, $4)`,
        [
          prId,
          JSON.stringify({ risk_score, risk_factors, recommendations }),
          risk_score,
          JSON.stringify(risk_factors),
        ]
      );

      console.log(`✓ AI風險分析完成: 風險分數=${risk_score}`);
    } catch (error) {
      console.error('AI分析失敗:', error.message);
    }
  }

  async analyzeFailureWithAI(prId, deploymentId, reason) {
    try {
      const logs = await this.collectFailureLogs(deploymentId);
      
      const response = await axios.post(
        `${CONFIG.ai.apiEndpoint}/analyze-failure`,
        {
          deploymentId,
          reason,
          logs,
          model: CONFIG.ai.model,
        }
      );

      const { root_cause, fix_suggestions, preventive_measures } = response.data;

      await db.query(
        `INSERT INTO ai_decisions 
         (pr_id, decision_type, decision_result, reasoning)
         VALUES ($1, 'failure_analysis', $2, $3)`,
        [
          prId,
          JSON.stringify({ root_cause, fix_suggestions, preventive_measures }),
          root_cause,
        ]
      );

      console.log(`✓ AI失敗分析完成: ${root_cause}`);
    } catch (error) {
      console.error('AI分析失敗:', error.message);
    }
  }

  async collectFailureLogs(deploymentId) {
    // 從Kubernetes收集日誌
    // 實際實現會調用K8s API
    return {
      pod_logs: [],
      events: [],
      metrics: [],
    };
  }

  async notifyPRFailure(prId) {
    // 發送Slack/Email通知
    console.log(`發送PR失敗通知: PR ID=${prId}`);
  }

  broadcastToClients(message) {
    if (!wsServer) return;
    
    wsServer.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(message));
      }
    });
  }
}

// ==================== REST API ====================
app.use(express.json());

// 健康檢查
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// 就緒檢查
app.get('/ready', async (req, res) => {
  try {
    await db.query('SELECT 1');
    await redis.ping();
    res.json({ status: 'ready' });
  } catch (error) {
    res.status(503).json({ status: 'not_ready', error: error.message });
  }
});

// 獲取PR列表
app.get('/api/prs', async (req, res) => {
  try {
    const { status, limit = 50 } = req.query;
    
    let query = 'SELECT * FROM prs';
    const params = [];
    
    if (status) {
      query += ' WHERE status = $1';
      params.push(status);
    }
    
    query += ' ORDER BY created_at DESC LIMIT $' + (params.length + 1);
    params.push(limit);
    
    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 獲取PR詳情
app.get('/api/prs/:prId', async (req, res) => {
  try {
    const { prId } = req.params;
    
    const pr = await db.query('SELECT * FROM prs WHERE id = $1', [prId]);
    const gates = await db.query(
      'SELECT * FROM gate_executions WHERE pr_id = $1 ORDER BY started_at',
      [prId]
    );
    const deployments = await db.query(
      'SELECT * FROM deployments WHERE pr_id = $1 ORDER BY started_at DESC',
      [prId]
    );
    const attestation = await db.query(
      'SELECT * FROM attestation_chains WHERE pr_id = $1',
      [prId]
    );
    
    res.json({
      pr: pr.rows[0],
      gates: gates.rows,
      deployments: deployments.rows,
      attestation: attestation.rows[0],
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 手動觸發部署
app.post('/api/prs/:prId/deploy', async (req, res) => {
  try {
    const { prId } = req.params;
    const { environment = 'staging' } = req.body;
    
    const pr = await db.query('SELECT * FROM prs WHERE id = $1', [prId]);
    
    if (pr.rows.length === 0) {
      return res.status(404).json({ error: 'PR not found' });
    }
    
    if (pr.rows[0].status !== 'ready') {
      return res.status(400).json({ error: 'PR not ready for deployment' });
    }
    
    const deploymentId = `deploy-${Date.now()}-${pr.rows[0].pr_number}`;
    
    await eventProcessor.producer.send({
      topic: 'deployment.trigger',
      messages: [{
        key: `${prId}`,
        value: JSON.stringify({
          prId,
          deploymentId,
          environment,
          manual: true,
        }),
      }],
    });
    
    res.json({ deploymentId, status: 'triggered' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 手動觸發回滾
app.post('/api/deployments/:deploymentId/rollback', async (req, res) => {
  try {
    const { deploymentId } = req.params;
    const { reason = 'manual_trigger' } = req.body;
    
    const deployment = await db.query(
      'SELECT * FROM deployments WHERE deployment_id = $1',
      [deploymentId]
    );
    
    if (deployment.rows.length === 0) {
      return res.status(404).json({ error: 'Deployment not found' });
    }
    
    await eventProcessor.producer.send({
      topic: 'rollback.trigger',
      messages: [{
        key: deploymentId,
        value: JSON.stringify({
          deploymentId,
          prId: deployment.rows[0].pr_id,
          reason,
        }),
      }],
    });
    
    res.json({ status: 'rollback_triggered' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 獲取系統指標
app.get('/api/metrics', async (req, res) => {
  try {
    const { timeRange = '1h' } = req.query;
    
    const metrics = await db.query(
      `SELECT metric_name, AVG(metric_value) as avg_value, 
              MAX(metric_value) as max_value, MIN(metric_value) as min_value,
              COUNT(*) as count
       FROM metrics 
       WHERE timestamp > NOW() - INTERVAL '${timeRange}'
       GROUP BY metric_name`
    );
    
    res.json(metrics.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Prometheus 指標端點
app.get('/metrics', async (req, res) => {
  try {
    const metrics = await db.query(`
      SELECT metric_name, metric_value, labels 
      FROM metrics 
      WHERE timestamp > NOW() - INTERVAL '5m'
      ORDER BY timestamp DESC
      LIMIT 1000
    `);
    
    let output = '';
    metrics.rows.forEach(m => {
      const labels = m.labels ? 
        Object.entries(m.labels).map(([k,v]) => `${k}="${v}"`).join(',') : '';
      output += `${m.metric_name}{${labels}} ${m.metric_value}\n`;
    });
    
    res.set('Content-Type', 'text/plain');
    res.send(output);
  } catch (error) {
    res.status(500).send('');
  }
});

// ==================== WebSocket 服務器 ====================
function initWebSocket(server) {
  wsServer = new WebSocket.Server({ server, path: '/ws' });
  
  wsServer.on('connection', (ws, req) => {
    const clientId = `client-${Date.now()}`;
    activeConnections.set(clientId, ws);
    
    console.log(`WebSocket客戶端連接: ${clientId}`);
    
    ws.send(JSON.stringify({
      type: 'connected',
      clientId,
      message: 'Welcome to PR Automation System',
    }));
    
    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message);
        handleWebSocketMessage(clientId, data);
      } catch (error) {
        ws.send(JSON.stringify({ type: 'error', message: error.message }));
      }
    });
    
    ws.on('close', () => {
      activeConnections.delete(clientId);
      console.log(`WebSocket客戶端斷開: ${clientId}`);
    });
  });
  
  console.log('✓ WebSocket服務器啟動');
}

function handleWebSocketMessage(clientId, data) {
  const { type, payload } = data;
  
  switch (type) {
    case 'subscribe':
      // 訂閱特定PR的更新
      console.log(`${clientId} 訂閱: ${payload.prId}`);
      break;
    case 'ping':
      const ws = activeConnections.get(clientId);
      if (ws) {
        ws.send(JSON.stringify({ type: 'pong', timestamp: Date.now() }));
      }
      break;
    default:
      console.log(`未知消息類型: ${type}`);
  }
}

// ==================== 啟動系統 ====================
let eventProcessor;

async function startSystem() {
  console.log('🚀 啟動PR自動化系統...\n');
  
  // 1. 初始化數據庫
  console.log('[1/5] 初始化數據庫...');
  await initDatabase();
  
  // 2. 啟動事件處理器
  console.log('[2/5] 啟動事件處理器...');
  eventProcessor = new EventProcessor();
  await eventProcessor.start();
  
  // 3. 啟動HTTP服務器
  console.log('[3/5] 啟動HTTP服務器...');
  const server = app.listen(CONFIG.server.port, CONFIG.server.host, () => {
    console.log(`✓ HTTP服務器運行在 http://${CONFIG.server.host}:${CONFIG.server.port}`);
  });
  
  // 4. 啟動WebSocket服務器
  console.log('[4/5] 啟動WebSocket服務器...');
  initWebSocket(server);
  
  // 5. 啟動指標收集
  console.log('[5/5] 啟動指標收集...');
  startMetricsCollection();
  
  console.log('\n✅ 系統啟動完成！\n');
  console.log('📊 儀表板: http://localhost:8080');
  console.log('🔌 WebSocket: ws://localhost:8080/ws');
  console.log('📈 指標: http://localhost:8080/metrics');
  console.log('🏥 健康檢查: http://localhost:8080/health\n');
}

// ==================== 指標收集 ====================
function startMetricsCollection() {
  setInterval(async () => {
    try {
      // 收集系統指標
      const totalPRs = await db.query('SELECT COUNT(*) FROM prs');
      const pendingPRs = await db.query(
        "SELECT COUNT(*) FROM prs WHERE status = 'pending'"
      );
      const readyPRs = await db.query(
        "SELECT COUNT(*) FROM prs WHERE status = 'ready'"
      );
      
      await db.query(
        `INSERT INTO metrics (metric_name, metric_value)
         VALUES ('pr_total', $1), ('pr_pending', $2), ('pr_ready', $3)`,
        [totalPRs.rows[0].count, pendingPRs.rows[0].count, readyPRs.rows[0].count]
      );
    } catch (error) {
      console.error('指標收集錯誤:', error.message);
    }
  }, 30000); // 每30秒收集一次
}

// ==================== 優雅關閉 ====================
process.on('SIGTERM', async () => {
  console.log('收到SIGTERM信號，正在優雅關閉...');
  
  if (eventProcessor) {
    await eventProcessor.producer.disconnect();
    await eventProcessor.consumer.disconnect();
  }
  
  await db.end();
  await redis.quit();
  
  process.exit(0);
});

// ==================== 啟動 ====================
if (require.main === module) {
  startSystem().catch((error) => {
    console.error('系統啟動失敗:', error);
    process.exit(1);
  });
}

module.exports = { app, startSystem };
