/**
 * 🎯 Intent Engine - Natural Language Intent Recognition
 * 
 * Core Intent Engine component of the 01-core life system.
 * Responsible for understanding user intent and routing to appropriate modules.
 * 
 * Features:
 * - Natural language intent recognition
 * - Intent to module mapping
 * - Context awareness
 * - Entity extraction
 * - Confidence scoring
 * - Multi-intent handling
 * 
 * @module core/intent-engine
 * @tier L1
 */

const express = require('express');
const { EventEmitter } = require('events');
const Redis = require('ioredis');
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const Joi = require('joi');
const natural = require('natural');
const nlp = require('compromise');
const _ = require('lodash');

/**
 * Intent Request Schema
 */
const intentSchema = Joi.object({
  text: Joi.string().required(),
  context: Joi.object().optional(),
  userId: Joi.string().optional(),
  sessionId: Joi.string().optional()
});

/**
 * Intent Categories and Keywords
 */
const INTENT_PATTERNS = {
  // Brain intents - strategic decisions
  brain: {
    keywords: ['decide', 'analyze', 'recommend', 'strategy', 'evaluate', 'compare', 'optimize'],
    patterns: [
      /what.*should.*do/i,
      /how.*optimize/i,
      /recommend.*strategy/i,
      /analyze.*situation/i,
      /best.*approach/i
    ],
    confidence: 0.8
  },
  
  // Nerve intents - immediate reactions
  nerve: {
    keywords: ['alert', 'urgent', 'immediate', 'now', 'quickly', 'emergency', 'critical'],
    patterns: [
      /alert.*about/i,
      /urgent.*action/i,
      /immediately/i,
      /emergency.*response/i,
      /critical.*issue/i
    ],
    confidence: 0.9
  },
  
  // Muscle intents - execution
  muscle: {
    keywords: ['deploy', 'execute', 'run', 'scale', 'restart', 'rollback', 'start', 'stop'],
    patterns: [
      /deploy.*to/i,
      /scale.*up|down/i,
      /restart.*service/i,
      /rollback.*deployment/i,
      /execute.*task/i
    ],
    confidence: 0.85
  },
  
  // Memory intents - recall
  memory: {
    keywords: ['recall', 'remember', 'history', 'past', 'previous', 'similar', 'before'],
    patterns: [
      /what.*happened/i,
      /recall.*similar/i,
      /show.*history/i,
      /previous.*deployment/i,
      /have.*seen.*before/i
    ],
    confidence: 0.75
  },
  
  // Health monitoring
  health: {
    keywords: ['health', 'status', 'check', 'monitoring', 'heartbeat', 'alive'],
    patterns: [
      /health.*check/i,
      /system.*status/i,
      /is.*healthy/i,
      /check.*service/i
    ],
    confidence: 0.8
  },
  
  // Investigation queries
  investigate: {
    keywords: ['why', 'investigate', 'debug', 'diagnose', 'root cause', 'problem'],
    patterns: [
      /why.*failed/i,
      /investigate.*issue/i,
      /root.*cause/i,
      /what.*wrong/i,
      /diagnose.*problem/i
    ],
    confidence: 0.7
  }
};

class IntentEngine extends EventEmitter {
  constructor(config = {}) {
    super();
    
    this.config = {
      port: config.port || process.env.INTENT_PORT || 3028,
      statusPort: config.statusPort || process.env.INTENT_STATUS_PORT || 3029,
      redis: {
        host: config.redisHost || process.env.REDIS_HOST || 'localhost',
        port: config.redisPort || process.env.REDIS_PORT || 6379
      },
      services: {
        brain: config.brainUrl || process.env.BRAIN_URL || 'http://localhost:3015',
        nerve: config.nerveUrl || process.env.NERVE_URL || 'http://localhost:3024',
        muscle: config.muscleUrl || process.env.MUSCLE_URL || 'http://localhost:3022',
        memory: config.memoryUrl || process.env.MEMORY_URL || 'http://localhost:3026',
        heartbeat: config.heartbeatUrl || process.env.HEARTBEAT_URL || 'http://localhost:3020'
      },
      thresholds: {
        minConfidence: config.minConfidence || 0.6,
        ambiguityThreshold: config.ambiguityThreshold || 0.1
      }
    };

    this.app = express();
    this.app.use(express.json());
    
    this.redis = new Redis(this.config.redis);
    
    // NLP setup
    this.tokenizer = new natural.WordTokenizer();
    this.stemmer = natural.PorterStemmer;
    this.tfidf = new natural.TfIdf();
    
    // Intent history for context
    this.intentHistory = new Map();
    
    // Statistics
    this.stats = {
      totalIntents: 0,
      successfulRouting: 0,
      ambiguousIntents: 0,
      failedIntents: 0,
      averageConfidence: 0,
      byModule: {
        brain: 0,
        nerve: 0,
        muscle: 0,
        memory: 0,
        health: 0,
        investigate: 0
      }
    };
    
    this.setupRoutes();
    this.setupEventHandlers();
  }

  /**
   * Initialize the Intent Engine
   */
  async initialize() {
    console.log('🎯 Initializing Intent Engine...');
    
    // Subscribe to Redis channels
    await this.redis.subscribe('intent:parse', 'intent:feedback');
    
    this.redis.on('message', async (channel, message) => {
      try {
        const data = JSON.parse(message);
        
        switch (channel) {
          case 'intent:parse':
            await this.parseIntent(data.text, data.context);
            break;
          case 'intent:feedback':
            await this.processFeedback(data);
            break;
        }
      } catch (error) {
        console.error(`❌ Error processing ${channel}:`, error);
      }
    });
    
    // Load training data
    await this.loadTrainingData();
    
    console.log('✅ Intent Engine initialized');
    return this;
  }

  /**
   * Load training data for TF-IDF
   */
  async loadTrainingData() {
    console.log('📚 Loading training data...');
    
    // Sample training phrases for each intent category
    const trainingData = {
      brain: [
        'What should I do about the deployment?',
        'Recommend a strategy for scaling',
        'Analyze the current situation',
        'How to optimize performance?'
      ],
      nerve: [
        'Alert me about critical issues',
        'Immediate action required',
        'Emergency response needed',
        'Urgent: service down'
      ],
      muscle: [
        'Deploy version 2.0 to production',
        'Scale up the api service',
        'Restart the backend server',
        'Rollback the last deployment'
      ],
      memory: [
        'Recall similar deployments',
        'What happened last time?',
        'Show deployment history',
        'Have we seen this before?'
      ],
      health: [
        'Check system health',
        'What is the service status?',
        'Is everything healthy?',
        'Monitor the heartbeat'
      ],
      investigate: [
        'Why did the deployment fail?',
        'Investigate the issue',
        'What went wrong?',
        'Root cause analysis'
      ]
    };
    
    for (const [category, phrases] of Object.entries(trainingData)) {
      phrases.forEach(phrase => {
        this.tfidf.addDocument(phrase);
      });
    }
    
    console.log('✅ Training data loaded');
  }

  /**
   * Parse intent from natural language text
   */
  async parseIntent(text, context = {}) {
    try {
      const { error, value } = intentSchema.validate({ text, context });
      if (error) {
        console.error('❌ Invalid intent request:', error.details);
        return null;
      }
      
      this.stats.totalIntents++;
      
      console.log(`🎯 Parsing intent: "${text}"`);
      
      // Extract entities and analyze text
      const doc = nlp(text);
      const entities = this.extractEntities(doc);
      
      // Tokenize and stem
      const tokens = this.tokenizer.tokenize(text.toLowerCase());
      const stems = tokens.map(token => this.stemmer.stem(token));
      
      // Calculate intent scores
      const intentScores = this.calculateIntentScores(text, tokens, stems, doc);
      
      // Get top intents
      const topIntents = this.getTopIntents(intentScores);
      
      // Check for ambiguity
      const isAmbiguous = this.isAmbiguous(topIntents);
      
      if (isAmbiguous) {
        this.stats.ambiguousIntents++;
        console.log('⚠️ Ambiguous intent detected');
      }
      
      // Build result
      const result = {
        intentId: uuidv4(),
        text: text,
        context: context,
        intents: topIntents,
        primaryIntent: topIntents[0],
        entities: entities,
        isAmbiguous: isAmbiguous,
        confidence: topIntents[0]?.confidence || 0,
        timestamp: new Date().toISOString()
      };
      
      // Store in history
      this.intentHistory.set(result.intentId, result);
      
      // Update stats
      this.updateStats(result);
      
      // Route to appropriate module
      if (!isAmbiguous && result.confidence >= this.config.thresholds.minConfidence) {
        await this.routeIntent(result);
        this.stats.successfulRouting++;
      } else {
        console.log(`⚠️ Intent not routed (confidence: ${result.confidence.toFixed(2)})`);
        this.stats.failedIntents++;
      }
      
      console.log(`✅ Intent parsed: ${result.primaryIntent.category} (${(result.confidence * 100).toFixed(1)}%)`);
      
      return result;
      
    } catch (error) {
      console.error('❌ Intent parsing failed:', error);
      this.stats.failedIntents++;
      throw error;
    }
  }

  /**
   * Extract entities from text
   */
  extractEntities(doc) {
    const entities = {
      services: [],
      versions: [],
      environments: [],
      actions: [],
      numbers: []
    };
    
    // Extract services (nouns that might be service names)
    const services = doc.match('#Noun').out('array');
    entities.services = services.filter(s => 
      s.match(/service|server|api|backend|frontend|database/i)
    );
    
    // Extract versions
    const versions = doc.match(/v?\d+\.\d+(\.\d+)?/).out('array');
    entities.versions = versions;
    
    // Extract environments
    const envKeywords = ['production', 'staging', 'development', 'prod', 'dev', 'test'];
    entities.environments = doc.terms().out('array').filter(term =>
      envKeywords.includes(term.toLowerCase())
    );
    
    // Extract actions (verbs)
    const actions = doc.verbs().out('array');
    entities.actions = actions;
    
    // Extract numbers
    const numbers = doc.numbers().out('array');
    entities.numbers = numbers;
    
    return entities;
  }

  /**
   * Calculate intent scores for all categories
   */
  calculateIntentScores(text, tokens, stems, doc) {
    const scores = {};
    
    for (const [category, config] of Object.entries(INTENT_PATTERNS)) {
      let score = 0;
      let matches = 0;
      
      // Keyword matching
      for (const keyword of config.keywords) {
        if (stems.includes(this.stemmer.stem(keyword))) {
          score += 0.3;
          matches++;
        }
      }
      
      // Pattern matching
      for (const pattern of config.patterns) {
        if (pattern.test(text)) {
          score += 0.5;
          matches++;
        }
      }
      
      // TF-IDF similarity (simple version)
      const similarity = this.calculateTfIdfSimilarity(text, category);
      score += similarity * 0.2;
      
      // Normalize score
      score = Math.min(score, 1.0);
      
      scores[category] = {
        category,
        score,
        matches,
        confidence: score * config.confidence
      };
    }
    
    return scores;
  }

  /**
   * Calculate TF-IDF similarity
   */
  calculateTfIdfSimilarity(text, category) {
    // Simplified TF-IDF similarity
    // In production, would use proper vector similarity
    const tokens = this.tokenizer.tokenize(text.toLowerCase());
    const categoryConfig = INTENT_PATTERNS[category];
    
    let overlap = 0;
    for (const token of tokens) {
      if (categoryConfig.keywords.some(kw => 
        this.stemmer.stem(kw) === this.stemmer.stem(token)
      )) {
        overlap++;
      }
    }
    
    return overlap / Math.max(tokens.length, categoryConfig.keywords.length);
  }

  /**
   * Get top intents sorted by confidence
   */
  getTopIntents(scores) {
    return Object.values(scores)
      .filter(intent => intent.confidence > 0)
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 3);
  }

  /**
   * Check if intents are ambiguous
   */
  isAmbiguous(topIntents) {
    if (topIntents.length < 2) return false;
    
    const topConfidence = topIntents[0].confidence;
    const secondConfidence = topIntents[1].confidence;
    
    return (topConfidence - secondConfidence) < this.config.thresholds.ambiguityThreshold;
  }

  /**
   * Route intent to appropriate module
   */
  async routeIntent(intent) {
    const category = intent.primaryIntent.category;
    
    console.log(`🚀 Routing intent to ${category}`);
    
    const routingMap = {
      brain: this.routeToBrain.bind(this),
      nerve: this.routeToNerve.bind(this),
      muscle: this.routeToMuscle.bind(this),
      memory: this.routeToMemory.bind(this),
      health: this.routeToHealth.bind(this),
      investigate: this.routeToInvestigate.bind(this)
    };
    
    const router = routingMap[category];
    if (router) {
      await router(intent);
    } else {
      console.warn(`⚠️ No router for category: ${category}`);
    }
    
    // Publish routing event
    await this.redis.publish('intent:routed', JSON.stringify({
      intentId: intent.intentId,
      category: category,
      confidence: intent.confidence
    }));
  }

  /**
   * Route to Brain for strategic decisions
   */
  async routeToBrain(intent) {
    try {
      await axios.post(`${this.config.services.brain}/decide`, {
        context: 'intent_based',
        intent: intent,
        text: intent.text,
        entities: intent.entities
      });
      
      console.log('🧠 Routed to Brain');
      this.stats.byModule.brain++;
    } catch (error) {
      console.error('❌ Brain routing failed:', error.message);
    }
  }

  /**
   * Route to Nerve for immediate reactions
   */
  async routeToNerve(intent) {
    try {
      await this.redis.publish('events:user', JSON.stringify({
        type: 'user_intent',
        severity: 'warning',
        source: 'intent-engine',
        data: {
          intent: intent,
          urgency: 'high'
        }
      }));
      
      console.log('⚡ Routed to Nerve');
      this.stats.byModule.nerve++;
    } catch (error) {
      console.error('❌ Nerve routing failed:', error.message);
    }
  }

  /**
   * Route to Muscle for execution
   */
  async routeToMuscle(intent) {
    try {
      await this.redis.publish('muscle:execute', JSON.stringify({
        taskId: uuidv4(),
        source: 'intent-engine',
        intent: intent,
        action: intent.entities.actions[0] || 'execute',
        target: intent.entities.services[0] || 'unknown'
      }));
      
      console.log('💪 Routed to Muscle');
      this.stats.byModule.muscle++;
    } catch (error) {
      console.error('❌ Muscle routing failed:', error.message);
    }
  }

  /**
   * Route to Memory for recall
   */
  async routeToMemory(intent) {
    try {
      await axios.post(`${this.config.services.memory}/recall`, {
        eventType: intent.context.eventType,
        context: intent.context,
        tags: intent.entities.services,
        limit: 10
      });
      
      console.log('💾 Routed to Memory');
      this.stats.byModule.memory++;
    } catch (error) {
      console.error('❌ Memory routing failed:', error.message);
    }
  }

  /**
   * Route to Health monitoring
   */
  async routeToHealth(intent) {
    try {
      const service = intent.entities.services[0] || 'system';
      await axios.get(`${this.config.services.heartbeat}/health/${service}`);
      
      console.log('❤️ Routed to Health');
      this.stats.byModule.health++;
    } catch (error) {
      console.error('❌ Health routing failed:', error.message);
    }
  }

  /**
   * Route to Investigation
   */
  async routeToInvestigate(intent) {
    try {
      // Combine Brain for analysis and Memory for history
      await Promise.all([
        this.routeToBrain(intent),
        this.routeToMemory(intent)
      ]);
      
      console.log('🔍 Routed to Investigation');
      this.stats.byModule.investigate++;
    } catch (error) {
      console.error('❌ Investigation routing failed:', error.message);
    }
  }

  /**
   * Process feedback to improve intent recognition
   */
  async processFeedback(data) {
    const { intentId, correctCategory, wasCorrect } = data;
    
    if (!intentId) return;
    
    const intent = this.intentHistory.get(intentId);
    if (!intent) {
      console.warn(`⚠️ Intent not found: ${intentId}`);
      return;
    }
    
    console.log(`📝 Feedback: ${wasCorrect ? '✅' : '❌'} (${correctCategory})`);
    
    // In L1, we just log feedback
    // In higher tiers, this would update the model
    
    if (!wasCorrect) {
      console.log(`💡 Learning: "${intent.text}" should be ${correctCategory}, not ${intent.primaryIntent.category}`);
    }
  }

  /**
   * Update statistics
   */
  updateStats(result) {
    const alpha = 0.1; // Moving average factor
    this.stats.averageConfidence = 
      this.stats.averageConfidence * (1 - alpha) + result.confidence * alpha;
  }

  // ==================== HTTP Routes ====================

  setupRoutes() {
    // Health check
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'healthy',
        service: 'intent-engine',
        tier: 'L1',
        timestamp: new Date().toISOString(),
        stats: this.stats,
        thresholds: this.config.thresholds
      });
    });

    // Parse intent
    this.app.post('/parse', async (req, res) => {
      try {
        const result = await this.parseIntent(req.body.text, req.body.context);
        res.json({
          success: true,
          result
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error.message
        });
      }
    });

    // Get intent by ID
    this.app.get('/intent/:intentId', (req, res) => {
      const intent = this.intentHistory.get(req.params.intentId);
      
      if (intent) {
        res.json({ intent });
      } else {
        res.status(404).json({
          success: false,
          error: 'Intent not found'
        });
      }
    });

    // Submit feedback
    this.app.post('/feedback', async (req, res) => {
      try {
        await this.processFeedback(req.body);
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error.message
        });
      }
    });

    // Get statistics
    this.app.get('/stats', (req, res) => {
      res.json({ stats: this.stats });
    });

    // Get supported intents
    this.app.get('/intents', (req, res) => {
      const intents = Object.keys(INTENT_PATTERNS).map(category => ({
        category,
        keywords: INTENT_PATTERNS[category].keywords,
        examplePatterns: INTENT_PATTERNS[category].patterns.map(p => p.toString())
      }));
      
      res.json({ intents });
    });
  }

  setupEventHandlers() {
    this.on('intent_parsed', (intent) => {
      console.log(`🎯 Intent parsed: ${intent.primaryIntent.category}`);
    });

    this.on('intent_routed', (data) => {
      console.log(`🚀 Intent routed to ${data.category}`);
    });
  }

  /**
   * Start the Intent Engine
   */
  async start() {
    await this.initialize();
    
    this.server = this.app.listen(this.config.port, () => {
      console.log(`🎯 Intent Engine listening on port ${this.config.port}`);
      console.log(`📊 Status available at http://localhost:${this.config.port}/health`);
    });
    
    return this;
  }

  /**
   * Stop the Intent Engine
   */
  async stop() {
    console.log('🛑 Stopping Intent Engine...');
    
    if (this.server) {
      this.server.close();
    }
    
    await this.redis.quit();
    
    console.log('✅ Intent Engine stopped');
  }
}

// ==================== Main Entry Point ====================

if (require.main === module) {
  const intentEngine = new IntentEngine();
  
  intentEngine.start().catch(error => {
    console.error('❌ Failed to start Intent Engine:', error);
    process.exit(1);
  });
  
  // Graceful shutdown
  process.on('SIGTERM', async () => {
    await intentEngine.stop();
    process.exit(0);
  });
  
  process.on('SIGINT', async () => {
    await intentEngine.stop();
    process.exit(0);
  });
}

module.exports = IntentEngine;
