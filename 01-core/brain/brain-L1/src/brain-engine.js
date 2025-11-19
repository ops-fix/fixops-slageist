// Core Brain - AI Reasoning Engine  
// 從 66-development-area/controller.js 整合而來的智能決策中心

const express = require('express');
const { Kafka } = require('kafkajs');
const Redis = require('ioredis');
const { Pool } = require('pg');
const WebSocket = require('ws');
const axios = require('axios');
const { Octokit } = require('@octokit/rest');

// ==================== 大腦配置 ====================
const BRAIN_CONFIG = {
  server: {
    port: process.env.BRAIN_PORT || 3015,
    host: process.env.BRAIN_HOST || '0.0.0.0',
  },
  consciousness: {
    fixops_slageist_url: process.env.FIXOPS_SLAGEIST_URL || 'http://localhost:3010',
    heart_url: process.env.HEART_URL || 'http://localhost:3018',
    heartbeat_url: process.env.HEARTBEAT_URL || 'http://localhost:3020',
  },
  ai: {
    enabled: process.env.AI_ENABLED === 'true',
    apiEndpoint: process.env.AI_API_ENDPOINT,
    model: process.env.AI_MODEL || 'gpt-4',
    temperature: parseFloat(process.env.AI_TEMPERATURE || '0.7'),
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
};

// ==================== 核心大腦類 ====================
class CoreBrain {
  constructor() {
    this.app = express();
    this.db = new Pool(BRAIN_CONFIG.database);
    this.redis = new Redis(BRAIN_CONFIG.redis);
    this.consciousness = null;
    this.reasoning_state = 'initializing';
    this.decision_history = [];
    this.learning_patterns = new Map();
    
    this.setupRoutes();
    this.initializeConsciousness();
  }

  // ==================== 意識協調 ====================
  async initializeConsciousness() {
    console.log('🧠 Brain: Initializing consciousness coordination...');
    
    try {
      // 連接到 FixOps SLAgeist 意識系統
      const consciousnessResponse = await axios.get(
        `${BRAIN_CONFIG.consciousness.fixops_slageist_url}/consciousness`
      );
      
      this.consciousness = consciousnessResponse.data;
      this.reasoning_state = 'conscious';
      
      console.log('🧠 Brain: Consciousness coordination established');
      console.log(`🧠 Brain: Current consciousness level: ${this.consciousness.consciousness}%`);
      
      // 開始持續的意識協調
      this.startConsciousnessSync();
      
    } catch (error) {
      console.error('🧠 Brain: Failed to establish consciousness coordination:', error.message);
      this.reasoning_state = 'unconscious';
    }
  }

  // ==================== 智能推理引擎 ====================
  async makeDecision(context) {
    console.log('🧠 Brain: Processing decision request...', context.type);
    
    const decision = {
      id: `decision-${Date.now()}`,
      timestamp: new Date().toISOString(),
      context: context,
      reasoning_steps: [],
      confidence: 0,
      action: null,
      learning_applied: false,
    };

    try {
      // 步驟 1: 分析當前意識狀態
      await this.analyzeConsciousnessState(decision);
      
      // 步驟 2: 多模態推理分析
      await this.performMultiModalReasoning(decision);
      
      // 步驟 3: 應用學習模式
      await this.applyLearningPatterns(decision);
      
      // 步驟 4: 生成最終決策
      await this.generateFinalDecision(decision);
      
      // 步驟 5: 協調心臟執行
      await this.coordinateHeartExecution(decision);
      
      // 記錄決策歷史
      this.decision_history.push(decision);
      
      console.log(`🧠 Brain: Decision completed with ${decision.confidence}% confidence`);
      return decision;
      
    } catch (error) {
      console.error('🧠 Brain: Decision making failed:', error.message);
      decision.action = 'error';
      decision.error = error.message;
      return decision;
    }
  }

  // ==================== 意識狀態分析 ====================
  async analyzeConsciousnessState(decision) {
    decision.reasoning_steps.push({
      step: 'consciousness_analysis',
      description: 'Analyzing current system consciousness state',
    });

    try {
      const consciousnessData = await axios.get(
        `${BRAIN_CONFIG.consciousness.fixops_slageist_url}/consciousness`
      );
      
      const consciousness = consciousnessData.data;
      decision.consciousness_factor = consciousness.consciousness / 100;
      decision.system_mood = consciousness.mood;
      
      decision.reasoning_steps[0].result = {
        consciousness_level: consciousness.consciousness,
        mood: consciousness.mood,
        awareness: consciousness.aware_services || [],
        influence: decision.consciousness_factor,
      };
      
    } catch (error) {
      decision.reasoning_steps[0].result = { error: 'consciousness_unavailable' };
      decision.consciousness_factor = 0.5; // 默認值
    }
  }

  // ==================== 多模態推理 ====================
  async performMultiModalReasoning(decision) {
    decision.reasoning_steps.push({
      step: 'multimodal_reasoning',
      description: 'Performing multi-modal AI reasoning analysis',
    });

    const reasoningFactors = {
      system_load: await this.getSystemLoad(),
      resource_utilization: await this.getResourceUtilization(),
      historical_patterns: this.getHistoricalPatterns(decision.context),
      risk_assessment: this.assessRisk(decision.context),
    };

    // AI 推理（如果啟用）
    if (BRAIN_CONFIG.ai.enabled) {
      try {
        const aiResponse = await this.performAIReasoning(decision.context, reasoningFactors);
        decision.ai_reasoning = aiResponse;
        decision.confidence += 30;
      } catch (error) {
        console.warn('🧠 Brain: AI reasoning failed, using rule-based reasoning');
      }
    }

    // 基於規則的推理
    const ruleBasedReasoning = this.performRuleBasedReasoning(reasoningFactors);
    decision.rule_reasoning = ruleBasedReasoning;
    decision.confidence += 40;

    decision.reasoning_steps[1].result = {
      factors: reasoningFactors,
      ai_reasoning: decision.ai_reasoning || null,
      rule_reasoning: ruleBasedReasoning,
    };
  }

  // ==================== 學習模式應用 ====================
  async applyLearningPatterns(decision) {
    decision.reasoning_steps.push({
      step: 'learning_application',
      description: 'Applying learned patterns and optimizations',
    });

    const patternKey = this.generatePatternKey(decision.context);
    const learnedPattern = this.learning_patterns.get(patternKey);

    if (learnedPattern) {
      decision.confidence += learnedPattern.success_rate * 20;
      decision.learning_applied = true;
      decision.applied_pattern = learnedPattern;
      
      decision.reasoning_steps[2].result = {
        pattern_found: true,
        success_rate: learnedPattern.success_rate,
        confidence_boost: learnedPattern.success_rate * 20,
      };
    } else {
      decision.reasoning_steps[2].result = { pattern_found: false };
    }
  }

  // ==================== 最終決策生成 ====================
  async generateFinalDecision(decision) {
    decision.reasoning_steps.push({
      step: 'final_decision',
      description: 'Generating final decision and action plan',
    });

    // 基於所有分析結果生成決策
    const actions = this.evaluateActions(decision);
    decision.available_actions = actions;
    
    // 選擇最佳行動
    decision.action = this.selectBestAction(actions, decision);
    
    // 最終信心度調整
    decision.confidence = Math.min(decision.confidence * decision.consciousness_factor, 100);
    
    decision.reasoning_steps[3].result = {
      available_actions: actions.length,
      selected_action: decision.action,
      final_confidence: decision.confidence,
    };
  }

  // ==================== 心臟協調 ====================
  async coordinateHeartExecution(decision) {
    if (decision.action && decision.action.type !== 'no_action') {
      console.log('🧠 Brain: Coordinating heart execution...', decision.action.type);
      
      try {
        const heartResponse = await axios.post(
          `${BRAIN_CONFIG.consciousness.heart_url}/orchestrate`,
          {
            decision_id: decision.id,
            action: decision.action,
            confidence: decision.confidence,
            brain_approval: true,
          }
        );
        
        decision.heart_coordination = heartResponse.data;
        console.log('🧠 Brain: Heart coordination successful');
        
      } catch (error) {
        console.error('🧠 Brain: Heart coordination failed:', error.message);
        decision.heart_coordination = { error: error.message };
      }
    }
  }

  // ==================== 學習系統 ====================
  async recordDecisionOutcome(decisionId, outcome) {
    const decision = this.decision_history.find(d => d.id === decisionId);
    if (!decision) return;

    const patternKey = this.generatePatternKey(decision.context);
    const existingPattern = this.learning_patterns.get(patternKey) || {
      pattern: patternKey,
      total_attempts: 0,
      successful_attempts: 0,
      success_rate: 0,
    };

    existingPattern.total_attempts++;
    if (outcome.success) {
      existingPattern.successful_attempts++;
    }
    existingPattern.success_rate = existingPattern.successful_attempts / existingPattern.total_attempts;

    this.learning_patterns.set(patternKey, existingPattern);
    
    console.log(`🧠 Brain: Learning updated for pattern ${patternKey}: ${existingPattern.success_rate.toFixed(2)} success rate`);
  }

  // ==================== 輔助方法 ====================
  generatePatternKey(context) {
    return `${context.type}-${context.source || 'unknown'}-${context.severity || 'normal'}`;
  }

  async getSystemLoad() {
    try {
      const heartbeatResponse = await axios.get(
        `${BRAIN_CONFIG.consciousness.heartbeat_url}/metrics`
      );
      return heartbeatResponse.data.system_load || 0.5;
    } catch {
      return 0.5; // 默認值
    }
  }

  async getResourceUtilization() {
    // 實現資源使用率獲取邏輯
    return { cpu: 0.3, memory: 0.4, disk: 0.2 };
  }

  // ==================== API 路由 ====================
  setupRoutes() {
    this.app.use(express.json());

    // 健康檢查
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'healthy',
        reasoning_state: this.reasoning_state,
        consciousness_level: this.consciousness?.consciousness || 0,
        decisions_made: this.decision_history.length,
        learning_patterns: this.learning_patterns.size,
      });
    });

    // 決策請求
    this.app.post('/decide', async (req, res) => {
      try {
        const decision = await this.makeDecision(req.body);
        res.json(decision);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    // 學習回饋
    this.app.post('/learn/:decisionId', async (req, res) => {
      try {
        await this.recordDecisionOutcome(req.params.decisionId, req.body);
        res.json({ status: 'learned' });
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    // 意識狀態
    this.app.get('/consciousness', (req, res) => {
      res.json({
        reasoning_state: this.reasoning_state,
        consciousness: this.consciousness,
        recent_decisions: this.decision_history.slice(-5),
        learning_patterns_count: this.learning_patterns.size,
      });
    });
  }

  // ==================== 啟動大腦 ====================
  async start() {
    await this.initializeDatabase();
    
    this.app.listen(BRAIN_CONFIG.server.port, BRAIN_CONFIG.server.host, () => {
      console.log(`🧠 Core Brain started on port ${BRAIN_CONFIG.server.port}`);
      console.log(`🧠 Reasoning state: ${this.reasoning_state}`);
    });
  }

  async initializeDatabase() {
    try {
      await this.db.query(`
        CREATE TABLE IF NOT EXISTS brain_decisions (
          id VARCHAR PRIMARY KEY,
          timestamp TIMESTAMP,
          context JSONB,
          reasoning_steps JSONB,
          action JSONB,
          confidence FLOAT,
          consciousness_factor FLOAT
        )
      `);
      console.log('🧠 Brain: Database initialized');
    } catch (error) {
      console.error('🧠 Brain: Database initialization failed:', error.message);
    }
  }

  // ==================== 意識同步 ====================
  startConsciousnessSync() {
    setInterval(async () => {
      try {
        const response = await axios.get(
          `${BRAIN_CONFIG.consciousness.fixops_slageist_url}/consciousness`
        );
        this.consciousness = response.data;
        
        // 根據意識狀態調整推理參數
        if (this.consciousness.consciousness < 50) {
          console.log('🧠 Brain: Low consciousness detected, entering safe mode');
          this.reasoning_state = 'safe_mode';
        } else if (this.consciousness.consciousness > 80) {
          this.reasoning_state = 'high_performance';
        } else {
          this.reasoning_state = 'normal';
        }
        
      } catch (error) {
        console.warn('🧠 Brain: Consciousness sync failed:', error.message);
      }
    }, 5000); // 每5秒同步一次
  }
}

// ==================== 啟動腳本 ====================
if (require.main === module) {
  const brain = new CoreBrain();
  brain.start().catch(error => {
    console.error('🧠 Brain startup failed:', error);
    process.exit(1);
  });
}

module.exports = CoreBrain;