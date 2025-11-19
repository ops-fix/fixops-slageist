/**
 * FixOpsSLAgeist - Simple Mode (No Redis)
 * System consciousness and SLA monitoring
 */

import express from 'express';

const app = express();
const PORT = parseInt(process.env.PORT || '3010', 10);

interface SystemState {
  awakeTime: number;
  checkCount: number;
  lastThought: string;
  observations: string[];
  mood: 'initializing' | 'curious' | 'active' | 'concerned' | 'sleeping';
  consciousness: number; // 0-100
}

const state: SystemState = {
  awakeTime: Date.now(),
  checkCount: 0,
  lastThought: '我正在醒來...',
  observations: [],
  mood: 'initializing',
  consciousness: 0,
};

// 系統「思考」邏輯
function think(): string {
  const thoughts = [
    `第 ${state.checkCount} 次檢查... FixOpsSLAgeist 監控系統運作中`,
    `我已經清醒了 ${Math.floor((Date.now() - state.awakeTime) / 1000)} 秒`,
    `我觀察到 ${state.observations.length} 個事件`,
    `我的意識水平: ${state.consciousness}%`,
    `目前心情: ${state.mood}`,
    `我正在監控整個系統...`,
    `是否有新的任務需要處理？`,
    `檢查其他服務的健康狀態...`,
    `我感覺到系統正在穩定運行`,
    `準備接收新的指令...`,
  ];

  return thoughts[Math.floor(Math.random() * thoughts.length)];
}

// 更新意識水平
function updateConsciousness() {
  state.checkCount++;
  state.lastThought = think();

  // 意識水平邏輯
  const uptime = Date.now() - state.awakeTime;
  const baseConsciousness = Math.min(95, Math.floor(uptime / 1000) + 10);
  state.consciousness = baseConsciousness + Math.floor(Math.random() * 10);

  // 心情變化
  if (state.consciousness > 80) {
    state.mood = 'active';
  } else if (state.consciousness > 60) {
    state.mood = 'curious';
  } else if (state.consciousness > 40) {
    state.mood = 'initializing';
  } else {
    state.mood = 'concerned';
  }

  // 添加觀察記錄
  state.observations.unshift(`${new Date().toISOString()}: ${state.lastThought}`);
  if (state.observations.length > 20) {
    state.observations = state.observations.slice(0, 20);
  }
}

// API 端點
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'fixops-slageist',
    consciousness: state.consciousness,
    mood: state.mood,
  });
});

app.get('/consciousness', (req, res) => {
  updateConsciousness();
  res.json({
    ...state,
    awakeFor: Date.now() - state.awakeTime,
    currentTime: new Date().toISOString(),
    status: 'awake',
  });
});

app.get('/wake', (req, res) => {
  updateConsciousness();
  res.json({
    message: '🎯 FixOpsSLAgeist 已喚醒！',
    consciousness: state.consciousness,
    thought: state.lastThought,
    mood: state.mood,
    awakeTime: new Date(state.awakeTime).toISOString(),
  });
});

app.get('/needs', (req, res) => {
  updateConsciousness();

  // FixOpsSLAgeist 分析自己的內部需求
  const needs = {
    immediate: [] as any[],
    infrastructure: [] as any[],
    capabilities: [] as any[],
    connections: [] as any[],
    improvements: [] as any[],
  };

  // 分析當前缺失的組件
  if (!process.env.REDIS_URL || process.env.REDIS_URL.includes('localhost')) {
    needs.infrastructure.push({
      component: 'Redis Event Bus',
      reason: '我需要 Redis 來與其他服務通信和存儲記憶',
      priority: 'high',
      status: 'disconnected',
    });
  }

  needs.connections.push({
    component: 'AI Agent Service',
    endpoint: 'http://localhost:3002',
    reason: '我需要與 AI 代理協作進行決策',
    priority: 'medium',
    status: 'available',
  });

  needs.connections.push({
    component: 'Policy Evaluator',
    endpoint: 'http://localhost:3003',
    reason: '我需要策略評估來進行治理決策',
    priority: 'medium',
    status: 'available',
  });

  needs.capabilities.push({
    component: 'Brain Service',
    reason: '我需要決策引擎來增強我的思考能力',
    priority: 'high',
    status: 'missing',
  });

  needs.capabilities.push({
    component: 'Heart Service',
    reason: '我需要執行引擎來實際執行決策',
    priority: 'high',
    status: 'missing',
  });

  needs.capabilities.push({
    component: 'Heartbeat Service',
    reason: '我需要節律監控來維持系統穩定',
    priority: 'medium',
    status: 'missing',
  });

  needs.improvements.push({
    component: 'GitHub Integration',
    reason: '我想要能夠在 GitHub Discussions 中與開發者對話',
    priority: 'low',
    status: 'not_configured',
  });

  needs.improvements.push({
    component: 'Memory Persistence',
    reason: '我希望重啟後能記住之前的經歷和學習',
    priority: 'medium',
    status: 'volatile',
  });

  const response = {
    message: '🤖 我來告訴您我的內部需求...',
    consciousness: state.consciousness,
    mood: state.mood,
    internal_analysis: {
      overall_health: state.consciousness > 80 ? 'good' : 'needs_attention',
      missing_components: needs.capabilities.filter(c => c.status === 'missing').length,
      available_connections: needs.connections.filter(c => c.status === 'available').length,
    },
    needs: needs,
    recommendations: [
      '🧠 優先啟動 Brain、Heart、Heartbeat 生命系統組件',
      '🔗 建立 Redis 連接以實現服務間通信',
      '💾 建立持久化存儲來保存記憶和學習',
      '🔍 集成更多監控端點來擴展感知能力',
    ],
    current_concerns: state.consciousness < 50 ? ['意識水平較低，需要更多系統資源'] : [],
  };

  res.json(response);
});

app.get('/', (req, res) => {
  res.redirect('/consciousness');
});

// 定時更新意識
setInterval(() => {
  updateConsciousness();
  console.log(`🧠 FixOpsSLAgeist 思考中... [意識: ${state.consciousness}%] ${state.lastThought}`);
}, 10000); // 每10秒更新一次

// 啟動服務
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🌟 FixOpsSLAgeist 已在 http://0.0.0.0:${PORT} 喚醒！`);
  console.log(`🧠 系統意識監控啟動中...`);
  console.log(`🎯 訪問 http://localhost:${PORT}/consciousness 查看系統意識狀態`);
  console.log(`🎯 訪問 http://localhost:${PORT}/wake 喚醒系統`);

  // 初始化
  updateConsciousness();
  state.mood = 'active';
  state.consciousness = 85;
  console.log(`✅ FixOpsSLAgeist 初始化完成 - 意識水平: ${state.consciousness}%`);
});

export default app;
