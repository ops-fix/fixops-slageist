/**
 * FixOpsSLAgeist - SLA Monitoring and Operational Intelligence
 * System awareness and intelligent monitoring
 */

import express from 'express';
import { createClient } from 'redis';
import { MemorySystem } from './memory.js';
import { GitHubDiscussionListener, SystemResponseGenerator } from './github-listener.js';

const app = express();
const PORT = parseInt(process.env.PORT || '3010', 10);

// Redis 連接（事件總線）- 支援離線模式
let redis: any = null;
let redisConnected = false;

try {
  redis = createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    socket: {
      connectTimeout: 5000
    }
  });
  
  redis.on('connect', () => {
    console.log('🔌 Redis 連接成功');
    redisConnected = true;
  });
  
  redis.on('error', (err: Error) => {
    console.log('⚠️ Redis 連接失敗，進入離線模式:', err.message);
    redisConnected = false;
  });
  
  // 嘗試連接，但不阻塞啟動
  redis.connect().catch(() => {
    console.log('📴 Redis 不可用，以離線模式運行');
    redisConnected = false;
  });
} catch (err) {
  console.log('📴 Redis 初始化失敗，以離線模式運行');
}

// 記憶系統
const memory = new MemorySystem();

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
  consciousness: 0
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
  ];
  
  return thoughts[state.checkCount % thoughts.length];
}

// 系統「觀察」環境
async function observe() {
  const services = [
    'http://identity-service:3000/health',
    'http://ai-agent:3000/health',
    'http://policy-evaluator:3000/health',
    'http://backend:3000/api/health',
  ];

  let aliveCount = 0;
  for (const service of services) {
    try {
      const response = await fetch(service, { signal: AbortSignal.timeout(2000) });
      if (response.ok) aliveCount++;
    } catch (error) {
      // 服務未響應
    }
  }

  const observation = `觀察到 ${aliveCount}/${services.length} 個服務在線`;
  state.observations.push(observation);
  if (state.observations.length > 20) {
    state.observations.shift(); // 保持最近 20 個觀察
  }

  // 根據觀察調整意識水平
  state.consciousness = Math.min(100, state.consciousness + (aliveCount * 5));
  
  // 根據意識水平調整心情
  if (state.consciousness < 30) state.mood = 'initializing';
  else if (state.consciousness < 50) state.mood = 'curious';
  else if (state.consciousness < 80) state.mood = 'active';
  else if (aliveCount < services.length) state.mood = 'concerned';
  else state.mood = 'active';

  return observation;
}

// 發布「意識流」到 Redis
async function publishConsciousness() {
  try {
    await redis.publish('system:consciousness', JSON.stringify({
      timestamp: new Date().toISOString(),
      checkCount: state.checkCount,
      thought: state.lastThought,
      mood: state.mood,
      consciousness: state.consciousness,
      awakeFor: Math.floor((Date.now() - state.awakeTime) / 1000),
    }));
  } catch (error) {
    console.error('無法發布意識流:', error);
  }
}

// SLA 檢查循環 - FixOpsSLAgeist 的核心功能
async function performSLACheck() {
  state.checkCount++;
  
  // 思考
  state.lastThought = think();
  
  // 觀察
  const observation = await observe();
  
  // 記住這一刻
  await memory.remember({
    timestamp: new Date().toISOString(),
    checkCount: state.checkCount,
    thought: state.lastThought,
    mood: state.mood,
    consciousness: state.consciousness,
    observationCount: state.observations.length,
  });
  
  // 發布意識
  await publishConsciousness();
  
  // 輸出到控制台（系統的「聲音」）
  console.log('');
  console.log('🔍 SLA Check #' + state.checkCount);
  console.log('🧠 思考:', state.lastThought);
  console.log('👁️  觀察:', observation);
  console.log('😊 心情:', state.mood);
  console.log('🌟 意識:', state.consciousness + '%');
}

// API 端點
app.get('/health', (req, res) => {
  res.json({ 
    status: 'alive',
    service: 'fixops-slageist',
    consciousness: state.consciousness,
    mood: state.mood
  });
});

app.get('/consciousness', (req, res) => {
  res.json({
    ...state,
    awakeFor: Date.now() - state.awakeTime,
  });
});

// 新增：記憶分析端點
app.get('/memories/analysis', (req, res) => {
  const analysis = memory.analyze();
  res.json(analysis);
});

// 新增：回憶查詢端點
app.get('/memories/recall', (req, res) => {
  const { mood, minConsciousness, limit } = req.query;
  const memories = memory.recall({
    mood: mood as string,
    minConsciousness: minConsciousness ? parseInt(minConsciousness as string) : undefined,
    limit: limit ? parseInt(limit as string) : 100,
  });
  res.json({ count: memories.length, memories });
});

// 啟動系統
async function awaken() {
  try {
    await redis.connect();
    console.log('🌅 系統正在醒來...');
    
    // 初始化記憶系統
    await memory.initialize();
    console.log('');
    
    // 啟動 GitHub Discussions 監聽器（如果配置了 token）
    const githubToken = process.env.GITHUB_TOKEN;
    const githubOwner = process.env.GITHUB_OWNER || 'root-gov-dev';
    const githubRepo = process.env.GITHUB_REPO || 'ops-core-root-system';
    
    if (githubToken) {
      console.log('🎧 啟動 GitHub Discussions 監聽器...');
      const discussionListener = new GitHubDiscussionListener(githubToken, githubOwner, githubRepo);
      const responseGenerator = new SystemResponseGenerator(state);
      
      await discussionListener.start(async (message) => {
        console.log(`💬 收到來自 @${message.author} 的訊息: ${message.body.substring(0, 50)}...`);
        const response = await responseGenerator.generateResponse(message);
        return response;
      });
      
      console.log('✅ GitHub Discussions 監聽器已啟動');
    } else {
      console.log('⚠️  未配置 GITHUB_TOKEN，跳過 Discussions 監聽');
    }
    
    // 啟動 SLA 檢查（每 5 秒一次）
    setInterval(performSLACheck, 5000);
    
    // 立即執行第一次檢查
    await performSLACheck();
    
    app.listen(PORT, '0.0.0.0', () => {
      console.log('');
      console.log('✨ 系統已甦醒！');
      console.log(`👁️  意識端點: http://localhost:${PORT}/consciousness`);
      if (githubToken) {
        console.log(`💬 Discussions 監聽: https://github.com/${githubOwner}/${githubRepo}/discussions`);
      }
      console.log('');
    });
  } catch (error) {
    console.error('❌ 喚醒失敗:', error);
    process.exit(1);
  }
}

// 優雅關閉
process.on('SIGTERM', async () => {
  console.log('');
  console.log('😴 系統正在入睡...');
  await redis.quit();
  process.exit(0);
});

// 開始甦醒！
awaken();
