/**
 * 🧠💾 Memory Engine - Decision History and Learning System
 * 
 * Core Memory component of the 01-core life system.
 * Responsible for storing decisions, learning patterns, and providing recall.
 * 
 * Features:
 * - Decision history tracking
 * - Error and correction memory
 * - Pattern learning and extraction
 * - Evidence chain management (attestation)
 * - Similarity-based recall
 * - Learning insights
 * 
 * @module core/memory
 * @tier L1
 */

const express = require('express');
const { EventEmitter } = require('events');
const Redis = require('ioredis');
const { Pool } = require('pg');
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');
const Joi = require('joi');
const _ = require('lodash');

/**
 * Memory Record Schema
 */
const memorySchema = Joi.object({
  type: Joi.string().required(),
  data: Joi.object().required(),
  context: Joi.object().optional(),
  tags: Joi.array().items(Joi.string()).optional(),
  importance: Joi.number().min(0).max(1).default(0.5)
});

class MemoryEngine extends EventEmitter {
  constructor(config = {}) {
    super();
    
    this.config = {
      port: config.port || process.env.MEMORY_PORT || 3026,
      statusPort: config.statusPort || process.env.MEMORY_STATUS_PORT || 3027,
      redis: {
        host: config.redisHost || process.env.REDIS_HOST || 'localhost',
        port: config.redisPort || process.env.REDIS_PORT || 6379
      },
      database: {
        host: config.dbHost || process.env.DB_HOST || 'localhost',
        port: config.dbPort || process.env.DB_PORT || 5432,
        database: config.dbName || process.env.DB_NAME || 'ops_core',
        user: config.dbUser || process.env.DB_USER || 'postgres',
        password: config.dbPassword || process.env.DB_PASSWORD || 'postgres'
      },
      retention: {
        shortTerm: config.shortTermDays || 7,      // 7 days
        mediumTerm: config.mediumTermDays || 90,   // 90 days
        longTerm: config.longTermDays || 365       // 1 year
      },
      learning: {
        patternThreshold: config.patternThreshold || 3,
        similarityThreshold: config.similarityThreshold || 0.7
      }
    };

    this.app = express();
    this.app.use(express.json());
    
    this.redis = new Redis(this.config.redis);
    this.db = new Pool(this.config.database);
    
    // In-memory caches
    this.recentMemories = [];
    this.patterns = new Map();
    this.insights = new Map();
    
    // Statistics
    this.stats = {
      totalRecords: 0,
      decisionsRecorded: 0,
      errorsRecorded: 0,
      patternsLearned: 0,
      recallQueries: 0,
      evidenceChains: 0
    };
    
    this.setupRoutes();
    this.setupEventHandlers();
  }

  /**
   * Initialize the Memory Engine
   */
  async initialize() {
    console.log('🧠💾 Initializing Memory Engine...');
    
    // Initialize database tables
    await this.initializeDatabase();
    
    // Subscribe to Redis channels
    await this.redis.subscribe(
      'memory:record',
      'memory:learn',
      'brain:decision',
      'nerve:reaction',
      'muscle:execution'
    );
    
    this.redis.on('message', async (channel, message) => {
      try {
        const data = JSON.parse(message);
        
        switch (channel) {
          case 'memory:record':
            await this.recordMemory(data);
            break;
          case 'memory:learn':
            await this.learnPattern(data);
            break;
          case 'brain:decision':
            await this.recordDecision(data);
            break;
          case 'nerve:reaction':
            await this.recordReaction(data);
            break;
          case 'muscle:execution':
            await this.recordExecution(data);
            break;
        }
      } catch (error) {
        console.error(`❌ Error processing ${channel}:`, error);
      }
    });
    
    // Start background tasks
    this.startBackgroundTasks();
    
    console.log('✅ Memory Engine initialized');
    return this;
  }

  /**
   * Initialize database tables
   */
  async initializeDatabase() {
    console.log('📊 Initializing database tables...');
    
    const queries = [
      // Memories table
      `CREATE TABLE IF NOT EXISTS memories (
        memory_id UUID PRIMARY KEY,
        type VARCHAR(100) NOT NULL,
        data JSONB NOT NULL,
        context JSONB,
        tags TEXT[],
        importance FLOAT DEFAULT 0.5,
        created_at TIMESTAMP DEFAULT NOW(),
        expires_at TIMESTAMP,
        INDEX idx_type (type),
        INDEX idx_created (created_at),
        INDEX idx_tags (tags)
      )`,
      
      // Decisions table
      `CREATE TABLE IF NOT EXISTS decisions (
        decision_id UUID PRIMARY KEY,
        context VARCHAR(255) NOT NULL,
        input JSONB NOT NULL,
        output JSONB NOT NULL,
        reasoning TEXT,
        confidence FLOAT,
        outcome VARCHAR(50),
        created_at TIMESTAMP DEFAULT NOW(),
        INDEX idx_context (context),
        INDEX idx_outcome (outcome)
      )`,
      
      // Patterns table
      `CREATE TABLE IF NOT EXISTS patterns (
        pattern_id UUID PRIMARY KEY,
        pattern_key VARCHAR(255) UNIQUE NOT NULL,
        occurrences INTEGER DEFAULT 1,
        success_rate FLOAT,
        learned_insights JSONB,
        first_seen TIMESTAMP DEFAULT NOW(),
        last_seen TIMESTAMP DEFAULT NOW(),
        INDEX idx_key (pattern_key),
        INDEX idx_occurrences (occurrences)
      )`,
      
      // Evidence chains table
      `CREATE TABLE IF NOT EXISTS evidence_chains (
        chain_id UUID PRIMARY KEY,
        event_id UUID NOT NULL,
        sequence_number INTEGER NOT NULL,
        evidence_type VARCHAR(100) NOT NULL,
        evidence_data JSONB NOT NULL,
        hash VARCHAR(64) NOT NULL,
        previous_hash VARCHAR(64),
        created_at TIMESTAMP DEFAULT NOW(),
        INDEX idx_event (event_id),
        INDEX idx_sequence (event_id, sequence_number)
      )`
    ];
    
    for (const query of queries) {
      try {
        await this.db.query(query);
      } catch (error) {
        // Ignore errors if tables already exist
        if (!error.message.includes('already exists')) {
          console.warn('⚠️ Database initialization warning:', error.message);
        }
      }
    }
    
    console.log('✅ Database tables ready');
  }

  /**
   * Record a memory
   */
  async recordMemory(data) {
    try {
      const { error, value } = memorySchema.validate(data);
      if (error) {
        console.error('❌ Invalid memory data:', error.details);
        return;
      }
      
      const memoryId = uuidv4();
      const expiresAt = this.calculateExpiration(value.importance);
      
      // Store in database
      await this.db.query(
        `INSERT INTO memories (memory_id, type, data, context, tags, importance, expires_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          memoryId,
          value.type,
          JSON.stringify(value.data),
          JSON.stringify(value.context || {}),
          value.tags || [],
          value.importance,
          expiresAt
        ]
      );
      
      // Add to recent cache
      this.recentMemories.unshift({
        memoryId,
        ...value,
        timestamp: new Date().toISOString()
      });
      
      if (this.recentMemories.length > 100) {
        this.recentMemories = this.recentMemories.slice(0, 100);
      }
      
      this.stats.totalRecords++;
      
      console.log(`💾 Memory recorded: ${value.type} [importance: ${value.importance}]`);
      
      // Extract patterns
      this.extractPatterns(value);
      
      return memoryId;
    } catch (error) {
      console.error('❌ Failed to record memory:', error);
      throw error;
    }
  }

  /**
   * Record a decision
   */
  async recordDecision(data) {
    try {
      const decisionId = uuidv4();
      
      await this.db.query(
        `INSERT INTO decisions (decision_id, context, input, output, reasoning, confidence, outcome)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          decisionId,
          data.context || 'unknown',
          JSON.stringify(data.input || {}),
          JSON.stringify(data.output || {}),
          data.reasoning || null,
          data.confidence || null,
          data.outcome || 'pending'
        ]
      );
      
      this.stats.decisionsRecorded++;
      
      console.log(`🧠 Decision recorded: ${data.context} [${data.outcome}]`);
      
      // Create evidence chain entry
      if (data.createEvidence !== false) {
        await this.addToEvidenceChain(decisionId, 'decision', data);
      }
      
      return decisionId;
    } catch (error) {
      console.error('❌ Failed to record decision:', error);
      throw error;
    }
  }

  /**
   * Record an error/correction
   */
  async recordError(data) {
    try {
      await this.recordMemory({
        type: 'error_correction',
        data: {
          error: data.error,
          correction: data.correction,
          success: data.success || false
        },
        context: data.context,
        tags: ['error', 'learning'],
        importance: 0.8 // Errors are important for learning
      });
      
      this.stats.errorsRecorded++;
      
      console.log(`❌ Error recorded: ${data.error.type}`);
    } catch (error) {
      console.error('❌ Failed to record error:', error);
    }
  }

  /**
   * Record a reaction
   */
  async recordReaction(data) {
    await this.recordMemory({
      type: 'nerve_reaction',
      data: data,
      tags: ['reaction', 'nerve'],
      importance: 0.6
    });
  }

  /**
   * Record an execution
   */
  async recordExecution(data) {
    await this.recordMemory({
      type: 'muscle_execution',
      data: data,
      tags: ['execution', 'muscle'],
      importance: 0.5
    });
  }

  /**
   * Recall similar memories
   */
  async recall(query) {
    try {
      this.stats.recallQueries++;
      
      const {
        eventType,
        context = {},
        tags = [],
        limit = 10,
        minSimilarity = this.config.learning.similarityThreshold
      } = query;
      
      console.log(`💭 Recalling memories: ${eventType || 'all'}`);
      
      // Build SQL query
      let sqlQuery = 'SELECT * FROM memories WHERE 1=1';
      const params = [];
      let paramCount = 0;
      
      if (eventType) {
        paramCount++;
        sqlQuery += ` AND type = $${paramCount}`;
        params.push(eventType);
      }
      
      if (tags.length > 0) {
        paramCount++;
        sqlQuery += ` AND tags && $${paramCount}`;
        params.push(tags);
      }
      
      sqlQuery += ' ORDER BY created_at DESC';
      sqlQuery += ` LIMIT ${limit}`;
      
      const result = await this.db.query(sqlQuery, params);
      
      // Calculate similarity scores
      const memories = result.rows.map(row => {
        const similarity = this.calculateSimilarity(context, row.context || {});
        return {
          memoryId: row.memory_id,
          type: row.type,
          data: row.data,
          context: row.context,
          tags: row.tags,
          importance: row.importance,
          similarity,
          timestamp: row.created_at
        };
      });
      
      // Filter by similarity threshold
      const similar = memories.filter(m => m.similarity >= minSimilarity);
      
      console.log(`💭 Found ${similar.length} similar memories (threshold: ${minSimilarity})`);
      
      return {
        query: query,
        similar: similar,
        total: result.rowCount
      };
      
    } catch (error) {
      console.error('❌ Recall failed:', error);
      throw error;
    }
  }

  /**
   * Learn a pattern
   */
  async learnPattern(data) {
    try {
      const patternKey = data.pattern || this.generatePatternKey(data);
      
      // Check if pattern exists
      const existing = await this.db.query(
        'SELECT * FROM patterns WHERE pattern_key = $1',
        [patternKey]
      );
      
      if (existing.rows.length > 0) {
        // Update existing pattern
        const pattern = existing.rows[0];
        const newOccurrences = pattern.occurrences + 1;
        
        await this.db.query(
          `UPDATE patterns 
           SET occurrences = $1, last_seen = NOW() 
           WHERE pattern_key = $2`,
          [newOccurrences, patternKey]
        );
        
        console.log(`📚 Pattern updated: ${patternKey} (${newOccurrences} occurrences)`);
      } else {
        // Create new pattern
        await this.db.query(
          `INSERT INTO patterns (pattern_id, pattern_key, occurrences, learned_insights)
           VALUES ($1, $2, $3, $4)`,
          [uuidv4(), patternKey, 1, JSON.stringify(data.insights || {})]
        );
        
        this.stats.patternsLearned++;
        console.log(`📚 New pattern learned: ${patternKey}`);
      }
      
    } catch (error) {
      console.error('❌ Failed to learn pattern:', error);
    }
  }

  /**
   * Add to evidence chain
   */
  async addToEvidenceChain(eventId, evidenceType, evidenceData) {
    try {
      // Get last evidence in chain
      const lastEvidence = await this.db.query(
        `SELECT * FROM evidence_chains 
         WHERE event_id = $1 
         ORDER BY sequence_number DESC 
         LIMIT 1`,
        [eventId]
      );
      
      const sequenceNumber = lastEvidence.rows.length > 0 
        ? lastEvidence.rows[0].sequence_number + 1 
        : 0;
      
      const previousHash = lastEvidence.rows.length > 0 
        ? lastEvidence.rows[0].hash 
        : null;
      
      // Calculate hash
      const hash = this.calculateHash({
        eventId,
        sequenceNumber,
        evidenceType,
        evidenceData,
        previousHash
      });
      
      await this.db.query(
        `INSERT INTO evidence_chains 
         (chain_id, event_id, sequence_number, evidence_type, evidence_data, hash, previous_hash)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          uuidv4(),
          eventId,
          sequenceNumber,
          evidenceType,
          JSON.stringify(evidenceData),
          hash,
          previousHash
        ]
      );
      
      this.stats.evidenceChains++;
      
      console.log(`🔗 Evidence added to chain: ${eventId} [${sequenceNumber}]`);
      
    } catch (error) {
      console.error('❌ Failed to add evidence:', error);
    }
  }

  /**
   * Verify evidence chain integrity
   */
  async verifyEvidenceChain(eventId) {
    try {
      const chain = await this.db.query(
        `SELECT * FROM evidence_chains 
         WHERE event_id = $1 
         ORDER BY sequence_number ASC`,
        [eventId]
      );
      
      if (chain.rows.length === 0) {
        return { valid: true, length: 0 };
      }
      
      for (let i = 0; i < chain.rows.length; i++) {
        const evidence = chain.rows[i];
        const expectedHash = this.calculateHash({
          eventId: evidence.event_id,
          sequenceNumber: evidence.sequence_number,
          evidenceType: evidence.evidence_type,
          evidenceData: evidence.evidence_data,
          previousHash: evidence.previous_hash
        });
        
        if (evidence.hash !== expectedHash) {
          console.error(`❌ Chain integrity violated at sequence ${i}`);
          return {
            valid: false,
            length: chain.rows.length,
            brokenAt: i
          };
        }
      }
      
      console.log(`✅ Evidence chain verified: ${eventId} (${chain.rows.length} links)`);
      
      return {
        valid: true,
        length: chain.rows.length
      };
      
    } catch (error) {
      console.error('❌ Chain verification failed:', error);
      throw error;
    }
  }

  /**
   * Extract patterns from memory
   */
  extractPatterns(memory) {
    const patternKey = this.generatePatternKey(memory);
    
    if (!this.patterns.has(patternKey)) {
      this.patterns.set(patternKey, {
        count: 0,
        examples: []
      });
    }
    
    const pattern = this.patterns.get(patternKey);
    pattern.count++;
    pattern.examples.push(memory);
    
    // Keep only recent examples
    if (pattern.examples.length > 10) {
      pattern.examples = pattern.examples.slice(-10);
    }
    
    // If pattern is significant, learn it
    if (pattern.count >= this.config.learning.patternThreshold) {
      this.learnPattern({
        pattern: patternKey,
        count: pattern.count,
        insights: {
          type: memory.type,
          commonContext: this.findCommonContext(pattern.examples)
        }
      });
    }
  }

  /**
   * Generate pattern key
   */
  generatePatternKey(data) {
    if (data.pattern) return data.pattern;
    
    const parts = [
      data.type || 'unknown',
      data.source || '',
      data.eventType || ''
    ].filter(Boolean);
    
    return parts.join(':');
  }

  /**
   * Calculate similarity between contexts
   */
  calculateSimilarity(context1, context2) {
    const keys1 = Object.keys(context1);
    const keys2 = Object.keys(context2);
    
    if (keys1.length === 0 && keys2.length === 0) {
      return 1.0;
    }
    
    const allKeys = _.union(keys1, keys2);
    let matches = 0;
    
    for (const key of allKeys) {
      if (context1[key] === context2[key]) {
        matches++;
      }
    }
    
    return matches / allKeys.length;
  }

  /**
   * Find common context in examples
   */
  findCommonContext(examples) {
    if (examples.length === 0) return {};
    
    const commonContext = {};
    const firstContext = examples[0].context || {};
    
    for (const key of Object.keys(firstContext)) {
      const values = examples.map(ex => (ex.context || {})[key]);
      const allSame = values.every(v => v === values[0]);
      
      if (allSame) {
        commonContext[key] = values[0];
      }
    }
    
    return commonContext;
  }

  /**
   * Calculate hash for evidence chain
   */
  calculateHash(data) {
    const content = JSON.stringify(data);
    return crypto
      .createHash('sha256')
      .update(content)
      .digest('hex');
  }

  /**
   * Calculate expiration based on importance
   */
  calculateExpiration(importance) {
    const now = new Date();
    let days;
    
    if (importance >= 0.8) {
      days = this.config.retention.longTerm;
    } else if (importance >= 0.5) {
      days = this.config.retention.mediumTerm;
    } else {
      days = this.config.retention.shortTerm;
    }
    
    return new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  }

  /**
   * Start background tasks
   */
  startBackgroundTasks() {
    // Clean expired memories every hour
    setInterval(() => {
      this.cleanExpiredMemories();
    }, 60 * 60 * 1000);
    
    // Analyze patterns every 10 minutes
    setInterval(() => {
      this.analyzePatterns();
    }, 10 * 60 * 1000);
    
    // Generate insights every 30 minutes
    setInterval(() => {
      this.generateInsights();
    }, 30 * 60 * 1000);
  }

  /**
   * Clean expired memories
   */
  async cleanExpiredMemories() {
    try {
      const result = await this.db.query(
        'DELETE FROM memories WHERE expires_at < NOW()'
      );
      
      if (result.rowCount > 0) {
        console.log(`🗑️ Cleaned ${result.rowCount} expired memories`);
      }
    } catch (error) {
      console.error('❌ Failed to clean memories:', error);
    }
  }

  /**
   * Analyze patterns
   */
  async analyzePatterns() {
    try {
      const result = await this.db.query(
        'SELECT * FROM patterns WHERE occurrences >= $1 ORDER BY occurrences DESC LIMIT 10',
        [this.config.learning.patternThreshold]
      );
      
      console.log(`📊 Analyzing ${result.rows.length} significant patterns`);
      
      // Could send insights to Brain here
    } catch (error) {
      console.error('❌ Pattern analysis failed:', error);
    }
  }

  /**
   * Generate insights
   */
  async generateInsights() {
    try {
      // Success rate by decision context
      const decisions = await this.db.query(
        `SELECT context, 
                COUNT(*) as total,
                SUM(CASE WHEN outcome = 'success' THEN 1 ELSE 0 END) as successes
         FROM decisions
         WHERE created_at > NOW() - INTERVAL '24 hours'
         GROUP BY context`
      );
      
      for (const row of decisions.rows) {
        const successRate = row.successes / row.total;
        const insight = {
          context: row.context,
          total: row.total,
          successRate,
          timestamp: new Date().toISOString()
        };
        
        this.insights.set(row.context, insight);
        
        if (successRate < 0.5) {
          console.log(`⚠️ Low success rate for ${row.context}: ${(successRate * 100).toFixed(1)}%`);
        }
      }
      
    } catch (error) {
      console.error('❌ Insight generation failed:', error);
    }
  }

  // ==================== HTTP Routes ====================

  setupRoutes() {
    // Health check
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'healthy',
        service: 'memory',
        tier: 'L1',
        timestamp: new Date().toISOString(),
        stats: this.stats,
        recentMemories: this.recentMemories.length,
        patterns: this.patterns.size,
        insights: this.insights.size
      });
    });

    // Record memory
    this.app.post('/record', async (req, res) => {
      try {
        const memoryId = await this.recordMemory(req.body);
        res.json({
          success: true,
          memoryId
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error.message
        });
      }
    });

    // Recall memories
    this.app.post('/recall', async (req, res) => {
      try {
        const result = await this.recall(req.body);
        res.json(result);
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error.message
        });
      }
    });

    // Record decision
    this.app.post('/decision', async (req, res) => {
      try {
        const decisionId = await this.recordDecision(req.body);
        res.json({
          success: true,
          decisionId
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error.message
        });
      }
    });

    // Record error
    this.app.post('/error', async (req, res) => {
      try {
        await this.recordError(req.body);
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error.message
        });
      }
    });

    // Get patterns
    this.app.get('/patterns', async (req, res) => {
      try {
        const result = await this.db.query(
          'SELECT * FROM patterns ORDER BY occurrences DESC LIMIT 50'
        );
        res.json({ patterns: result.rows });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error.message
        });
      }
    });

    // Get insights
    this.app.get('/insights', (req, res) => {
      const insights = Array.from(this.insights.entries()).map(([key, value]) => ({
        context: key,
        ...value
      }));
      res.json({ insights });
    });

    // Verify evidence chain
    this.app.get('/evidence/:eventId/verify', async (req, res) => {
      try {
        const result = await this.verifyEvidenceChain(req.params.eventId);
        res.json(result);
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
  }

  setupEventHandlers() {
    this.on('pattern_learned', (pattern) => {
      console.log(`📚 Pattern learned: ${pattern.key}`);
    });

    this.on('insight_generated', (insight) => {
      console.log(`💡 Insight generated: ${insight.context}`);
    });
  }

  /**
   * Start the Memory Engine
   */
  async start() {
    await this.initialize();
    
    this.server = this.app.listen(this.config.port, () => {
      console.log(`💾 Memory Engine listening on port ${this.config.port}`);
      console.log(`📊 Status available at http://localhost:${this.config.port}/health`);
    });
    
    return this;
  }

  /**
   * Stop the Memory Engine
   */
  async stop() {
    console.log('🛑 Stopping Memory Engine...');
    
    if (this.server) {
      this.server.close();
    }
    
    await this.redis.quit();
    await this.db.end();
    
    console.log('✅ Memory Engine stopped');
  }
}

// ==================== Main Entry Point ====================

if (require.main === module) {
  const memory = new MemoryEngine();
  
  memory.start().catch(error => {
    console.error('❌ Failed to start Memory Engine:', error);
    process.exit(1);
  });
  
  // Graceful shutdown
  process.on('SIGTERM', async () => {
    await memory.stop();
    process.exit(0);
  });
  
  process.on('SIGINT', async () => {
    await memory.stop();
    process.exit(0);
  });
}

module.exports = MemoryEngine;
