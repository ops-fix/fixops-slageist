// Core Heartbeat - System Vital Signs Monitoring Engine
// 整合 66-development-area 的監控能力與系統節律協調

const express = require('express');
const { Kafka } = require('kafkajs');
const Redis = require('ioredis');
const { Pool } = require('pg');
const WebSocket = require('ws');
const axios = require('axios');
const { register, Gauge, Counter, Histogram } = require('prom-client');

// ==================== 心跳配置 ====================
const HEARTBEAT_CONFIG = {
  server: {
    port: process.env.HEARTBEAT_PORT || 3020,
    host: process.env.HEARTBEAT_HOST || '0.0.0.0',
    metrics_port: process.env.HEARTBEAT_METRICS_PORT || 9091,
  },
  consciousness: {
    brain_url: process.env.BRAIN_URL || 'http://localhost:3015',
    heart_url: process.env.HEART_URL || 'http://localhost:3018',
    fixops_slageist_url: process.env.FIXOPS_SLAGEIST_URL || 'http://localhost:3010',
  },
  monitoring: {
    pulse_interval: parseInt(process.env.PULSE_INTERVAL || '5000'),
    health_check_interval: parseInt(process.env.HEALTH_CHECK_INTERVAL || '10000'),
    vital_signs_interval: parseInt(process.env.VITAL_SIGNS_INTERVAL || '2000'),
  },
  database: {
    host: process.env.DB_HOST || 'postgres',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'ops_core',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
  },
  redis: {
    host: process.env.REDIS_HOST || 'redis',
    port: process.env.REDIS_PORT || 6379,
  },
  alerting: {
    critical_threshold: 0.9,
    warning_threshold: 0.7,
    recovery_threshold: 0.5,
  },
};

// ==================== Prometheus 指標 ====================
const metrics = {
  heartbeat_pulse: new Gauge({
    name: 'heartbeat_pulse_total',
    help: 'Total heartbeat pulses',
    labelNames: ['component'],
  }),
  
  system_health: new Gauge({
    name: 'system_health_score',
    help: 'Overall system health score (0-1)',
    labelNames: ['component'],
  }),
  
  consciousness_level: new Gauge({
    name: 'consciousness_level',
    help: 'System consciousness level (0-100)',
  }),
  
  vital_signs: new Gauge({
    name: 'vital_signs',
    help: 'System vital signs metrics',
    labelNames: ['type', 'component'],
  }),
  
  alert_count: new Counter({
    name: 'alerts_total',
    help: 'Total number of alerts generated',
    labelNames: ['severity', 'component'],
  }),
  
  response_time: new Histogram({
    name: 'heartbeat_response_time_seconds',
    help: 'Response time for heartbeat checks',
    labelNames: ['endpoint'],
    buckets: [0.1, 0.5, 1, 2, 5, 10],
  }),
};

// ==================== 核心心跳類 ====================
class CoreHeartbeat {
  constructor() {
    this.app = express();
    this.db = new Pool(HEARTBEAT_CONFIG.database);
    this.redis = new Redis(HEARTBEAT_CONFIG.redis);
    this.wss = null;
    
    this.monitoring_state = 'initializing';
    this.pulse_count = 0;
    this.vital_signs = {
      brain: { status: 'unknown', response_time: 0, last_check: null },
      heart: { status: 'unknown', response_time: 0, last_check: null },
      fixops_slageist: { status: 'unknown', response_time: 0, last_check: null },
      system: { cpu: 0, memory: 0, disk: 0, network: 0 },
    };
    
    this.alert_history = [];
    this.health_trends = new Map();
    this.rhythm_patterns = {
      normal: { interval: HEARTBEAT_CONFIG.monitoring.pulse_interval, active: false },
      stressed: { interval: HEARTBEAT_CONFIG.monitoring.pulse_interval / 2, active: false },
      relaxed: { interval: HEARTBEAT_CONFIG.monitoring.pulse_interval * 2, active: false },
    };
    
    this.setupRoutes();
    this.setupWebSocket();
    this.initializeMonitoring();
  }

  // ==================== 監控系統初始化 ====================
  async initializeMonitoring() {
    console.log('💓 Heartbeat: Initializing vital signs monitoring...');
    
    try {
      // 檢查所有核心組件的連通性
      await this.performInitialHealthCheck();
      
      this.monitoring_state = 'active';
      
      // 開始各種監控循環
      this.startPulseMonitoring();
      this.startVitalSignsMonitoring();
      this.startHealthTrendAnalysis();
      this.startRhythmCoordination();
      
      console.log('💓 Heartbeat: All monitoring systems activated');
      
    } catch (error) {
      console.error('💓 Heartbeat: Failed to initialize monitoring:', error.message);
      this.monitoring_state = 'degraded';
    }
  }

  // ==================== 脈搏監控 ====================
  startPulseMonitoring() {
    const currentRhythm = this.getCurrentRhythm();
    
    setInterval(async () => {
      this.pulse_count++;
      
      try {
        // 檢查所有核心組件的心跳
        const pulseResults = await this.performPulseCheck();
        
        // 更新 Prometheus 指標
        metrics.heartbeat_pulse.labels('system').inc();
        
        // 計算整體健康分數
        const healthScore = this.calculateHealthScore(pulseResults);
        metrics.system_health.labels('system').set(healthScore);
        
        // 檢查是否需要調整心率
        await this.adjustHeartRate(healthScore);
        
        // 廣播心跳資訊到 WebSocket 客戶端
        this.broadcastPulse({
          pulse_count: this.pulse_count,
          health_score: healthScore,
          vital_signs: this.vital_signs,
          timestamp: new Date().toISOString(),
        });
        
      } catch (error) {
        console.error('💓 Heartbeat: Pulse check failed:', error.message);
        this.generateAlert('error', 'pulse_failure', error.message);
      }
      
    }, currentRhythm.interval);
  }

  // ==================== 生命體徵監控 ====================
  startVitalSignsMonitoring() {
    setInterval(async () => {
      try {
        // 腦部健康檢查
        await this.checkBrainVitals();
        
        // 心臟健康檢查
        await this.checkHeartVitals();
        
        // 意識狀態檢查
        await this.checkConsciousnessVitals();
        
        // 系統資源檢查
        await this.checkSystemVitals();
        
        // 分析生命體徵趨勢
        this.analyzVitalTrends();
        
      } catch (error) {
        console.error('💓 Heartbeat: Vital signs check failed:', error.message);
      }
      
    }, HEARTBEAT_CONFIG.monitoring.vital_signs_interval);
  }

  // ==================== 腦部生命體徵檢查 ====================
  async checkBrainVitals() {
    const startTime = Date.now();
    
    try {
      const response = await axios.get(
        `${HEARTBEAT_CONFIG.consciousness.brain_url}/health`,
        { timeout: 5000 }
      );
      
      const responseTime = Date.now() - startTime;
      
      this.vital_signs.brain = {
        status: response.data.reasoning_state === 'conscious' ? 'healthy' : 'warning',
        response_time: responseTime,
        last_check: new Date().toISOString(),
        reasoning_state: response.data.reasoning_state,
        decisions_made: response.data.decisions_made || 0,
        consciousness_level: response.data.consciousness_level || 0,
      };
      
      metrics.vital_signs.labels('response_time', 'brain').set(responseTime);
      metrics.vital_signs.labels('decisions', 'brain').set(response.data.decisions_made || 0);
      metrics.consciousness_level.set(response.data.consciousness_level || 0);
      
    } catch (error) {
      this.vital_signs.brain = {
        status: 'critical',
        response_time: Date.now() - startTime,
        last_check: new Date().toISOString(),
        error: error.message,
      };
      
      this.generateAlert('critical', 'brain_unreachable', error.message);
    }
  }

  // ==================== 心臟生命體徵檢查 ====================
  async checkHeartVitals() {
    const startTime = Date.now();
    
    try {
      const response = await axios.get(
        `${HEARTBEAT_CONFIG.consciousness.heart_url}/health`,
        { timeout: 5000 }
      );
      
      const responseTime = Date.now() - startTime;
      
      this.vital_signs.heart = {
        status: response.data.orchestration_state === 'synchronized' ? 'healthy' : 'warning',
        response_time: responseTime,
        last_check: new Date().toISOString(),
        orchestration_state: response.data.orchestration_state,
        active_orchestrations: response.data.active_orchestrations || 0,
        resource_utilization: response.data.resource_pools || {},
      };
      
      metrics.vital_signs.labels('response_time', 'heart').set(responseTime);
      metrics.vital_signs.labels('orchestrations', 'heart').set(response.data.active_orchestrations || 0);
      
    } catch (error) {
      this.vital_signs.heart = {
        status: 'critical',
        response_time: Date.now() - startTime,
        last_check: new Date().toISOString(),
        error: error.message,
      };
      
      this.generateAlert('critical', 'heart_unreachable', error.message);
    }
  }

  // ==================== 意識狀態檢查 ====================
  async checkConsciousnessVitals() {
    const startTime = Date.now();
    
    try {
      const response = await axios.get(
        `${HEARTBEAT_CONFIG.consciousness.fixops_slageist_url}/consciousness`,
        { timeout: 5000 }
      );
      
      const responseTime = Date.now() - startTime;
      
      this.vital_signs.fixops_slageist = {
        status: response.data.consciousness > 70 ? 'healthy' : 
               response.data.consciousness > 40 ? 'warning' : 'critical',
        response_time: responseTime,
        last_check: new Date().toISOString(),
        consciousness_level: response.data.consciousness,
        mood: response.data.mood,
        awake_time: response.data.awakeFor || 0,
        observations: response.data.observations || {},
      };
      
      metrics.vital_signs.labels('response_time', 'consciousness').set(responseTime);
      metrics.consciousness_level.set(response.data.consciousness || 0);
      
    } catch (error) {
      this.vital_signs.fixops_slageist = {
        status: 'critical',
        response_time: Date.now() - startTime,
        last_check: new Date().toISOString(),
        error: error.message,
      };
      
      this.generateAlert('critical', 'consciousness_unreachable', error.message);
    }
  }

  // ==================== 系統資源檢查 ====================
  async checkSystemVitals() {
    try {
      // 這裡可以整合系統資源監控
      // 例如：CPU、內存、磁盤、網絡等
      
      const systemMetrics = {
        cpu: Math.random() * 0.8, // 模擬 CPU 使用率
        memory: Math.random() * 0.7, // 模擬內存使用率
        disk: Math.random() * 0.6, // 模擬磁盤使用率
        network: Math.random() * 0.5, // 模擬網絡使用率
      };
      
      this.vital_signs.system = systemMetrics;
      
      // 更新 Prometheus 指標
      for (const [type, value] of Object.entries(systemMetrics)) {
        metrics.vital_signs.labels(type, 'system').set(value);
      }
      
      // 檢查是否超過警戒線
      for (const [type, value] of Object.entries(systemMetrics)) {
        if (value > HEARTBEAT_CONFIG.alerting.critical_threshold) {
          this.generateAlert('critical', `high_${type}`, `${type} usage is ${(value * 100).toFixed(1)}%`);
        } else if (value > HEARTBEAT_CONFIG.alerting.warning_threshold) {
          this.generateAlert('warning', `elevated_${type}`, `${type} usage is ${(value * 100).toFixed(1)}%`);
        }
      }
      
    } catch (error) {
      console.error('💓 Heartbeat: System vitals check failed:', error.message);
    }
  }

  // ==================== 健康分數計算 ====================
  calculateHealthScore(pulseResults) {
    let totalScore = 0;
    let componentCount = 0;

    // 計算各組件健康分數
    for (const [component, vitals] of Object.entries(this.vital_signs)) {
      if (component === 'system') continue;
      
      let componentScore = 0;
      
      switch (vitals.status) {
        case 'healthy':
          componentScore = 1.0;
          break;
        case 'warning':
          componentScore = 0.7;
          break;
        case 'critical':
          componentScore = 0.3;
          break;
        default:
          componentScore = 0.5;
      }
      
      // 響應時間影響
      if (vitals.response_time > 2000) {
        componentScore *= 0.8;
      } else if (vitals.response_time > 1000) {
        componentScore *= 0.9;
      }
      
      totalScore += componentScore;
      componentCount++;
    }

    return componentCount > 0 ? totalScore / componentCount : 0;
  }

  // ==================== 心率調節 ====================
  async adjustHeartRate(healthScore) {
    let targetRhythm = 'normal';
    
    if (healthScore < 0.5) {
      targetRhythm = 'stressed'; // 加快心率
    } else if (healthScore > 0.9) {
      targetRhythm = 'relaxed'; // 減慢心率
    }
    
    // 如果需要調整心率
    if (!this.rhythm_patterns[targetRhythm].active) {
      console.log(`💓 Heartbeat: Adjusting rhythm to ${targetRhythm} (health score: ${healthScore.toFixed(2)})`);
      
      // 停用所有節律
      for (const rhythm of Object.values(this.rhythm_patterns)) {
        rhythm.active = false;
      }
      
      // 啟用目標節律
      this.rhythm_patterns[targetRhythm].active = true;
      
      // 通知其他組件心率變化
      this.notifyRhythmChange(targetRhythm, healthScore);
    }
  }

  // ==================== 告警生成 ====================
  generateAlert(severity, type, message) {
    const alert = {
      id: `alert-${Date.now()}`,
      timestamp: new Date().toISOString(),
      severity: severity,
      type: type,
      message: message,
      component: 'heartbeat',
    };
    
    this.alert_history.push(alert);
    
    // 保持告警歷史在合理範圍內
    if (this.alert_history.length > 1000) {
      this.alert_history = this.alert_history.slice(-500);
    }
    
    // 更新 Prometheus 指標
    metrics.alert_count.labels(severity, 'heartbeat').inc();
    
    // 廣播告警
    this.broadcastAlert(alert);
    
    console.log(`💓 Heartbeat: [${severity.toUpperCase()}] ${type}: ${message}`);
  }

  // ==================== WebSocket 設置 ====================
  setupWebSocket() {
    this.wss = new WebSocket.Server({ port: HEARTBEAT_CONFIG.server.port + 1 });
    
    this.wss.on('connection', (ws) => {
      console.log('💓 Heartbeat: WebSocket client connected');
      
      // 發送當前狀態
      ws.send(JSON.stringify({
        type: 'status',
        data: {
          monitoring_state: this.monitoring_state,
          pulse_count: this.pulse_count,
          vital_signs: this.vital_signs,
        },
      }));
      
      ws.on('close', () => {
        console.log('💓 Heartbeat: WebSocket client disconnected');
      });
    });
  }

  // ==================== 廣播方法 ====================
  broadcastPulse(pulseData) {
    this.broadcast({
      type: 'pulse',
      data: pulseData,
    });
  }

  broadcastAlert(alert) {
    this.broadcast({
      type: 'alert',
      data: alert,
    });
  }

  broadcast(message) {
    if (this.wss) {
      this.wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify(message));
        }
      });
    }
  }

  // ==================== API 路由 ====================
  setupRoutes() {
    this.app.use(express.json());

    // 健康檢查
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'healthy',
        monitoring_state: this.monitoring_state,
        pulse_count: this.pulse_count,
        vital_signs: this.vital_signs,
        active_rhythm: Object.keys(this.rhythm_patterns).find(r => this.rhythm_patterns[r].active) || 'normal',
        recent_alerts: this.alert_history.slice(-5),
      });
    });

    // 生命體徵
    this.app.get('/vitals', (req, res) => {
      res.json(this.vital_signs);
    });

    // 告警歷史
    this.app.get('/alerts', (req, res) => {
      const limit = parseInt(req.query.limit) || 50;
      const severity = req.query.severity;
      
      let alerts = this.alert_history;
      if (severity) {
        alerts = alerts.filter(alert => alert.severity === severity);
      }
      
      res.json(alerts.slice(-limit));
    });

    // 心率同步
    this.app.post('/sync', (req, res) => {
      const { component, status, ...data } = req.body;
      
      console.log(`💓 Heartbeat: Sync from ${component}: ${status}`);
      
      // 記錄組件同步信息
      if (this.vital_signs[component]) {
        this.vital_signs[component].sync_data = data;
        this.vital_signs[component].last_sync = new Date().toISOString();
      }
      
      res.json({ status: 'synced', heartbeat_pulse: this.pulse_count });
    });

    // Prometheus 指標端點
    this.app.get('/metrics', async (req, res) => {
      res.set('Content-Type', register.contentType);
      res.end(await register.metrics());
    });
  }

  // ==================== 啟動心跳 ====================
  async start() {
    await this.initializeDatabase();
    
    this.app.listen(HEARTBEAT_CONFIG.server.port, HEARTBEAT_CONFIG.server.host, () => {
      console.log(`💓 Core Heartbeat started on port ${HEARTBEAT_CONFIG.server.port}`);
      console.log(`💓 Monitoring state: ${this.monitoring_state}`);
      console.log(`💓 WebSocket server on port ${HEARTBEAT_CONFIG.server.port + 1}`);
    });
  }

  async initializeDatabase() {
    try {
      await this.db.query(`
        CREATE TABLE IF NOT EXISTS heartbeat_vitals (
          id SERIAL PRIMARY KEY,
          timestamp TIMESTAMP DEFAULT NOW(),
          component VARCHAR NOT NULL,
          status VARCHAR NOT NULL,
          response_time INTEGER,
          metrics JSONB
        )
      `);
      
      await this.db.query(`
        CREATE TABLE IF NOT EXISTS heartbeat_alerts (
          id SERIAL PRIMARY KEY,
          timestamp TIMESTAMP DEFAULT NOW(),
          severity VARCHAR NOT NULL,
          type VARCHAR NOT NULL,
          message TEXT,
          component VARCHAR NOT NULL
        )
      `);
      
      console.log('💓 Heartbeat: Database initialized');
    } catch (error) {
      console.error('💓 Heartbeat: Database initialization failed:', error.message);
    }
  }
}

// ==================== 啟動腳本 ====================
if (require.main === module) {
  const heartbeat = new CoreHeartbeat();
  heartbeat.start().catch(error => {
    console.error('💓 Heartbeat startup failed:', error);
    process.exit(1);
  });
}

module.exports = CoreHeartbeat;