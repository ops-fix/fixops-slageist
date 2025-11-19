/**
 * 🧠⚡ Nerve Engine - Fast Event Response System
 * 
 * Core Nerve component of the 01-core life system.
 * Responsible for rapid event processing and reflex actions.
 * 
 * Features:
 * - Four-tier reaction modes (instant, fast, considered, escalated)
 * - Event pattern recognition
 * - Reflex action library
 * - Automatic Brain escalation for complex decisions
 * - Event correlation and anomaly detection
 * 
 * @module core/nerve
 * @tier L1
 */

const express = require('express');
const { EventEmitter } = require('events');
const Redis = require('ioredis');
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const Joi = require('joi');

/**
 * Reaction Time Thresholds (milliseconds)
 */
const REACTION_THRESHOLDS = {
  INSTANT: 100,      // < 100ms - Immediate reflexes
  FAST: 1000,        // < 1s - Quick responses
  CONSIDERED: 5000,  // 1-5s - Thoughtful actions
  ESCALATED: 5000    // > 5s - Escalate to Brain
};

/**
 * Event Schema Validation
 */
const eventSchema = Joi.object({
  eventId: Joi.string().uuid().optional(),
  type: Joi.string().required(),
  source: Joi.string().required(),
  severity: Joi.string().valid('info', 'warning', 'error', 'critical').required(),
  data: Joi.object().required(),
  timestamp: Joi.date().iso().optional()
});

class NerveEngine extends EventEmitter {
  constructor(config = {}) {
    super();
    
    this.config = {
      port: config.port || process.env.NERVE_PORT || 3024,
      statusPort: config.statusPort || process.env.NERVE_STATUS_PORT || 3025,
      redis: {
        host: config.redisHost || process.env.REDIS_HOST || 'localhost',
        port: config.redisPort || process.env.REDIS_PORT || 6379
      },
      services: {
        brain: config.brainUrl || process.env.BRAIN_URL || 'http://localhost:3015',
        muscle: config.muscleUrl || process.env.MUSCLE_URL || 'http://localhost:3022',
        memory: config.memoryUrl || process.env.MEMORY_URL || 'http://localhost:3026',
        heartbeat: config.heartbeatUrl || process.env.HEARTBEAT_URL || 'http://localhost:3020'
      },
      thresholds: {
        instant: config.instantThreshold || REACTION_THRESHOLDS.INSTANT,
        fast: config.fastThreshold || REACTION_THRESHOLDS.FAST,
        considered: config.consideredThreshold || REACTION_THRESHOLDS.CONSIDERED
      }
    };

    this.app = express();
    this.app.use(express.json());
    
    this.redis = new Redis(this.config.redis);
    
    // Event tracking
    this.events = new Map(); // eventId -> event data
    this.patterns = new Map(); // pattern -> occurrences
    this.reflexActions = this.initializeReflexActions();
    
    // Statistics
    this.stats = {
      totalEvents: 0,
      instantReactions: 0,
      fastReactions: 0,
      consideredActions: 0,
      escalatedDecisions: 0,
      averageResponseTime: 0,
      patternMatches: 0
    };
    
    this.setupRoutes();
    this.setupEventHandlers();
  }

  /**
   * Initialize reflex action library
   */
  initializeReflexActions() {
    return {
      // Instant reflexes (< 100ms)
      instant: {
        'alert_notification': this.sendAlert.bind(this),
        'circuit_breaker': this.triggerCircuitBreaker.bind(this),
        'cache_invalidate': this.invalidateCache.bind(this)
      },
      
      // Fast responses (< 1s)
      fast: {
        'resource_scale': this.scaleResource.bind(this),
        'service_restart': this.restartService.bind(this),
        'auto_rollback': this.triggerRollback.bind(this),
        'traffic_reroute': this.rerouteTraffic.bind(this)
      },
      
      // Considered actions (1-5s)
      considered: {
        'config_reload': this.reloadConfiguration.bind(this),
        'health_check': this.performHealthCheck.bind(this),
        'log_analysis': this.analyzeRecentLogs.bind(this)
      },
      
      // Escalated to Brain (> 5s)
      escalated: {
        'incident_creation': this.createIncident.bind(this),
        'brain_consultation': this.consultBrain.bind(this),
        'human_notification': this.notifyHumans.bind(this),
        'emergency_shutdown': this.emergencyShutdown.bind(this)
      }
    };
  }

  /**
   * Initialize the Nerve Engine
   */
  async initialize() {
    console.log('🧠⚡ Initializing Nerve Engine...');
    
    // Subscribe to Redis event channels
    await this.redis.subscribe(
      'events:system',
      'events:health',
      'events:resource',
      'events:deployment',
      'events:security',
      'events:user'
    );
    
    this.redis.on('message', async (channel, message) => {
      try {
        const event = JSON.parse(message);
        await this.processEvent(event, channel);
      } catch (error) {
        console.error(`❌ Error processing event from ${channel}:`, error);
      }
    });
    
    // Start pattern learning
    this.startPatternLearning();
    
    console.log('✅ Nerve Engine initialized');
    console.log(`⚡ Reaction thresholds: instant=${this.config.thresholds.instant}ms, fast=${this.config.thresholds.fast}ms`);
    
    return this;
  }

  /**
   * Process incoming event
   */
  async processEvent(event, source) {
    const startTime = Date.now();
    
    try {
      // Validate event
      const { error, value } = eventSchema.validate(event);
      if (error) {
        console.error('❌ Invalid event:', error.details);
        return;
      }
      
      const validEvent = {
        ...value,
        eventId: value.eventId || uuidv4(),
        timestamp: value.timestamp || new Date().toISOString(),
        source: source
      };
      
      this.stats.totalEvents++;
      this.events.set(validEvent.eventId, validEvent);
      
      console.log(`⚡ Event received: ${validEvent.type} [${validEvent.severity}] from ${validEvent.source}`);
      
      // Determine reaction type based on severity and type
      const reactionType = this.determineReactionType(validEvent);
      
      // Execute appropriate reaction
      await this.executeReaction(validEvent, reactionType);
      
      // Pattern recognition
      this.recognizePattern(validEvent);
      
      // Update statistics
      const responseTime = Date.now() - startTime;
      this.updateStats(reactionType, responseTime);
      
      // Store in memory
      await this.recordEventInMemory(validEvent, reactionType, responseTime);
      
      console.log(`✅ Event processed in ${responseTime}ms as ${reactionType} reaction`);
      
    } catch (error) {
      console.error('❌ Error processing event:', error);
      this.emit('error', { event, error });
    }
  }

  /**
   * Determine reaction type based on event characteristics
   */
  determineReactionType(event) {
    const { type, severity, data } = event;
    
    // Critical events need instant response
    if (severity === 'critical') {
      return 'instant';
    }
    
    // High-priority event types
    const instantTypes = ['circuit_breaker_trigger', 'auth_failure', 'ddos_detected'];
    if (instantTypes.includes(type)) {
      return 'instant';
    }
    
    // Fast response types
    const fastTypes = ['resource_threshold', 'health_degraded', 'deployment_failed'];
    if (fastTypes.includes(type) || severity === 'error') {
      return 'fast';
    }
    
    // Considered action types
    const consideredTypes = ['config_change', 'maintenance_window', 'optimization_needed'];
    if (consideredTypes.includes(type) || severity === 'warning') {
      return 'considered';
    }
    
    // Complex scenarios need Brain consultation
    if (data.complexity === 'high' || data.requiresAnalysis === true) {
      return 'escalated';
    }
    
    return 'fast'; // Default to fast response
  }

  /**
   * Execute reaction based on type
   */
  async executeReaction(event, reactionType) {
    console.log(`⚡ Executing ${reactionType} reaction for event ${event.type}`);
    
    const actionMap = {
      'instant': this.executeInstantReflex.bind(this),
      'fast': this.executeFastResponse.bind(this),
      'considered': this.executeConsideredAction.bind(this),
      'escalated': this.escalateToBrain.bind(this)
    };
    
    const handler = actionMap[reactionType];
    if (handler) {
      await handler(event);
    } else {
      console.warn(`⚠️ Unknown reaction type: ${reactionType}`);
    }
  }

  /**
   * Execute instant reflex (< 100ms)
   */
  async executeInstantReflex(event) {
    this.stats.instantReactions++;
    
    // Determine which reflex action to take
    const action = this.selectReflexAction(event, 'instant');
    
    if (action) {
      console.log(`⚡ Instant reflex: ${action.name}`);
      await action.handler(event);
    }
    
    // Publish reflex action
    await this.redis.publish('nerve:reflex', JSON.stringify({
      eventId: event.eventId,
      action: action?.name || 'none',
      timestamp: new Date().toISOString()
    }));
  }

  /**
   * Execute fast response (< 1s)
   */
  async executeFastResponse(event) {
    this.stats.fastReactions++;
    
    const action = this.selectReflexAction(event, 'fast');
    
    if (action) {
      console.log(`⚡ Fast response: ${action.name}`);
      await action.handler(event);
    }
    
    // Notify Muscle for execution
    await this.redis.publish('muscle:execute', JSON.stringify({
      taskId: uuidv4(),
      action: action?.name || 'default',
      event: event,
      priority: 'high'
    }));
  }

  /**
   * Execute considered action (1-5s)
   */
  async executeConsideredAction(event) {
    this.stats.consideredActions++;
    
    const action = this.selectReflexAction(event, 'considered');
    
    if (action) {
      console.log(`🤔 Considered action: ${action.name}`);
      await action.handler(event);
    }
    
    // May consult memory for similar past events
    try {
      const response = await axios.post(`${this.config.services.memory}/recall`, {
        eventType: event.type,
        context: event.data,
        limit: 5
      });
      
      if (response.data.similar.length > 0) {
        console.log(`💭 Found ${response.data.similar.length} similar past events`);
      }
    } catch (error) {
      console.warn('⚠️ Memory recall failed:', error.message);
    }
  }

  /**
   * Escalate to Brain for complex decision (> 5s)
   */
  async escalateToBrain(event) {
    this.stats.escalatedDecisions++;
    
    console.log(`🧠 Escalating to Brain: ${event.type}`);
    
    try {
      const response = await axios.post(`${this.config.services.brain}/decide`, {
        context: 'nerve_escalation',
        event: event,
        requestedBy: 'nerve',
        urgency: event.severity
      });
      
      console.log(`🧠 Brain decision received:`, response.data.decision);
      
      // Execute Brain's decision through Muscle
      if (response.data.action) {
        await this.redis.publish('muscle:execute', JSON.stringify({
          taskId: uuidv4(),
          action: response.data.action,
          source: 'brain',
          event: event
        }));
      }
      
    } catch (error) {
      console.error('❌ Brain escalation failed:', error.message);
      // Fallback to safe default action
      await this.executeSafeDefault(event);
    }
  }

  /**
   * Select appropriate reflex action
   */
  selectReflexAction(event, tier) {
    const actions = this.reflexActions[tier];
    if (!actions) return null;
    
    // Simple action selection based on event type
    const actionMapping = {
      'circuit_breaker_trigger': 'circuit_breaker',
      'cache_stale': 'cache_invalidate',
      'resource_threshold': 'resource_scale',
      'service_unhealthy': 'service_restart',
      'deployment_failed': 'auto_rollback',
      'config_outdated': 'config_reload',
      'security_threat': 'emergency_shutdown'
    };
    
    const actionName = actionMapping[event.type];
    if (actionName && actions[actionName]) {
      return {
        name: actionName,
        handler: actions[actionName]
      };
    }
    
    return null;
  }

  /**
   * Recognize patterns in events
   */
  recognizePattern(event) {
    const patternKey = `${event.type}:${event.severity}`;
    
    if (!this.patterns.has(patternKey)) {
      this.patterns.set(patternKey, {
        count: 0,
        firstSeen: new Date(),
        lastSeen: new Date(),
        events: []
      });
    }
    
    const pattern = this.patterns.get(patternKey);
    pattern.count++;
    pattern.lastSeen = new Date();
    pattern.events.push({
      eventId: event.eventId,
      timestamp: event.timestamp
    });
    
    // Keep only last 100 events per pattern
    if (pattern.events.length > 100) {
      pattern.events = pattern.events.slice(-100);
    }
    
    // Detect if pattern is recurring
    if (pattern.count > 3) {
      const timeSpan = pattern.lastSeen - pattern.firstSeen;
      const frequency = pattern.count / (timeSpan / 1000 / 60); // events per minute
      
      if (frequency > 1) {
        console.log(`🔍 Pattern detected: ${patternKey} (${frequency.toFixed(2)}/min)`);
        this.stats.patternMatches++;
        
        // Notify Brain about pattern
        this.emit('pattern_detected', {
          pattern: patternKey,
          frequency,
          count: pattern.count
        });
      }
    }
  }

  /**
   * Start pattern learning system
   */
  startPatternLearning() {
    setInterval(() => {
      // Analyze patterns every 5 minutes
      this.analyzePatterns();
    }, 5 * 60 * 1000);
  }

  /**
   * Analyze collected patterns
   */
  async analyzePatterns() {
    console.log('🔍 Analyzing event patterns...');
    
    const significantPatterns = [];
    
    for (const [key, pattern] of this.patterns.entries()) {
      const timeSpan = (new Date() - pattern.firstSeen) / 1000 / 60; // minutes
      const frequency = pattern.count / timeSpan;
      
      if (frequency > 0.5 && pattern.count > 5) {
        significantPatterns.push({
          pattern: key,
          frequency,
          count: pattern.count,
          firstSeen: pattern.firstSeen,
          lastSeen: pattern.lastSeen
        });
      }
    }
    
    if (significantPatterns.length > 0) {
      console.log(`📊 Found ${significantPatterns.length} significant patterns`);
      
      // Send to Brain for learning
      try {
        await axios.post(`${this.config.services.brain}/learn`, {
          source: 'nerve',
          type: 'pattern_analysis',
          patterns: significantPatterns
        });
      } catch (error) {
        console.warn('⚠️ Failed to send patterns to Brain:', error.message);
      }
    }
  }

  /**
   * Record event in memory system
   */
  async recordEventInMemory(event, reactionType, responseTime) {
    try {
      await axios.post(`${this.config.services.memory}/record`, {
        type: 'event_reaction',
        event: event,
        reaction: {
          type: reactionType,
          responseTime,
          timestamp: new Date().toISOString()
        }
      });
    } catch (error) {
      console.warn('⚠️ Failed to record in memory:', error.message);
    }
  }

  /**
   * Update statistics
   */
  updateStats(reactionType, responseTime) {
    const alpha = 0.1; // Exponential moving average factor
    this.stats.averageResponseTime = 
      this.stats.averageResponseTime * (1 - alpha) + responseTime * alpha;
  }

  /**
   * Safe default action for failed escalations
   */
  async executeSafeDefault(event) {
    console.log('🛡️ Executing safe default action');
    
    // Log the event
    await this.redis.publish('events:unhandled', JSON.stringify(event));
    
    // Alert monitoring
    await this.sendAlert({
      ...event,
      data: {
        ...event.data,
        note: 'Unhandled event - safe default executed'
      }
    });
  }

  // ==================== Reflex Actions ====================

  async sendAlert(event) {
    console.log(`🚨 Alert: ${event.type} - ${event.severity}`);
    await this.redis.publish('alerts:nerve', JSON.stringify(event));
  }

  async triggerCircuitBreaker(event) {
    console.log(`⚡ Circuit breaker activated for ${event.data.service}`);
    await this.redis.set(
      `circuit:${event.data.service}`,
      'open',
      'EX',
      300 // 5 minutes
    );
  }

  async invalidateCache(event) {
    console.log(`🗑️ Cache invalidated: ${event.data.cacheKey}`);
    await this.redis.del(event.data.cacheKey);
  }

  async scaleResource(event) {
    console.log(`📈 Scaling resource: ${event.data.resource}`);
    // Would trigger actual scaling through Muscle
    await this.redis.publish('muscle:execute', JSON.stringify({
      taskId: uuidv4(),
      action: 'scale',
      target: event.data.resource,
      direction: event.data.direction || 'up'
    }));
  }

  async restartService(event) {
    console.log(`🔄 Restarting service: ${event.data.service}`);
    await this.redis.publish('muscle:execute', JSON.stringify({
      taskId: uuidv4(),
      action: 'restart',
      target: event.data.service
    }));
  }

  async triggerRollback(event) {
    console.log(`⏮️ Triggering rollback for ${event.data.deployment}`);
    await this.redis.publish('muscle:execute', JSON.stringify({
      taskId: uuidv4(),
      action: 'rollback',
      deployment: event.data.deployment
    }));
  }

  async rerouteTraffic(event) {
    console.log(`🔀 Rerouting traffic from ${event.data.from} to ${event.data.to}`);
    // Implementation would depend on infrastructure
  }

  async reloadConfiguration(event) {
    console.log(`⚙️ Reloading configuration for ${event.data.component}`);
    await this.redis.publish('muscle:execute', JSON.stringify({
      taskId: uuidv4(),
      action: 'reload_config',
      component: event.data.component
    }));
  }

  async performHealthCheck(event) {
    console.log(`🏥 Performing health check on ${event.data.service}`);
    try {
      const response = await axios.get(`${this.config.services.heartbeat}/health/${event.data.service}`);
      console.log(`✅ Health check result: ${response.data.status}`);
    } catch (error) {
      console.error(`❌ Health check failed:`, error.message);
    }
  }

  async analyzeRecentLogs(event) {
    console.log(`📋 Analyzing recent logs for ${event.data.component}`);
    // Would integrate with logging system
  }

  async createIncident(event) {
    console.log(`🚨 Creating incident for ${event.type}`);
    // Would create incident in incident management system
  }

  async consultBrain(event) {
    console.log(`🧠 Consulting Brain about ${event.type}`);
    await this.escalateToBrain(event);
  }

  async notifyHumans(event) {
    console.log(`👥 Notifying humans about ${event.type}`);
    await this.redis.publish('notifications:human', JSON.stringify(event));
  }

  async emergencyShutdown(event) {
    console.log(`🛑 EMERGENCY SHUTDOWN: ${event.type}`);
    await this.redis.publish('muscle:execute', JSON.stringify({
      taskId: uuidv4(),
      action: 'emergency_shutdown',
      target: event.data.target,
      reason: event.type
    }));
  }

  // ==================== HTTP Routes ====================

  setupRoutes() {
    // Health check
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'healthy',
        service: 'nerve',
        tier: 'L1',
        timestamp: new Date().toISOString(),
        stats: this.stats,
        patterns: this.patterns.size
      });
    });

    // Submit event
    this.app.post('/event', async (req, res) => {
      try {
        await this.processEvent(req.body, 'http');
        res.json({
          success: true,
          eventId: req.body.eventId || 'generated'
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error.message
        });
      }
    });

    // Get statistics
    this.app.get('/stats', (req, res) => {
      res.json({
        stats: this.stats,
        patterns: Array.from(this.patterns.entries()).map(([key, value]) => ({
          pattern: key,
          count: value.count,
          frequency: value.count / ((new Date() - value.firstSeen) / 1000 / 60)
        }))
      });
    });

    // Get patterns
    this.app.get('/patterns', (req, res) => {
      const patterns = Array.from(this.patterns.entries()).map(([key, value]) => ({
        pattern: key,
        ...value,
        events: value.events.slice(-10) // Last 10 events
      }));
      
      res.json({ patterns });
    });

    // Get reflexes
    this.app.get('/reflexes', (req, res) => {
      const reflexes = {
        instant: Object.keys(this.reflexActions.instant),
        fast: Object.keys(this.reflexActions.fast),
        considered: Object.keys(this.reflexActions.considered),
        escalated: Object.keys(this.reflexActions.escalated)
      };
      
      res.json({ reflexes });
    });
  }

  setupEventHandlers() {
    this.on('pattern_detected', async (data) => {
      console.log(`🔍 Pattern event: ${data.pattern}`);
      
      // Notify Brain about pattern
      try {
        await axios.post(`${this.config.services.brain}/pattern`, data);
      } catch (error) {
        console.warn('⚠️ Failed to notify Brain about pattern:', error.message);
      }
    });

    this.on('error', (data) => {
      console.error('❌ Nerve error:', data.error);
    });
  }

  /**
   * Start the Nerve Engine
   */
  async start() {
    await this.initialize();
    
    this.server = this.app.listen(this.config.port, () => {
      console.log(`⚡ Nerve Engine listening on port ${this.config.port}`);
      console.log(`📊 Status available at http://localhost:${this.config.port}/health`);
    });
    
    return this;
  }

  /**
   * Stop the Nerve Engine
   */
  async stop() {
    console.log('🛑 Stopping Nerve Engine...');
    
    if (this.server) {
      this.server.close();
    }
    
    await this.redis.quit();
    
    console.log('✅ Nerve Engine stopped');
  }
}

// ==================== Main Entry Point ====================

if (require.main === module) {
  const nerve = new NerveEngine();
  
  nerve.start().catch(error => {
    console.error('❌ Failed to start Nerve Engine:', error);
    process.exit(1);
  });
  
  // Graceful shutdown
  process.on('SIGTERM', async () => {
    await nerve.stop();
    process.exit(0);
  });
  
  process.on('SIGINT', async () => {
    await nerve.stop();
    process.exit(0);
  });
}

module.exports = NerveEngine;
