/**
 * 💪 Muscle Engine - Task Execution System
 * 
 * Core Muscle component of the 01-core life system.
 * Responsible for executing tasks, actions, and operations commanded by Heart.
 * 
 * Features:
 * - Task execution with retry logic
 * - Concurrent task processing
 * - State management and checkpointing
 * - Rollback capabilities
 * - Execution history tracking
 * 
 * @module core/muscle
 * @tier L1
 */

const express = require('express');
const { EventEmitter } = require('events');
const { exec } = require('child_process');
const { promisify } = require('util');
const PQueue = require('p-queue').default;
const pRetry = require('p-retry');
const Redis = require('ioredis');
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');

const execAsync = promisify(exec);

class MuscleEngine extends EventEmitter {
  constructor(config = {}) {
    super();
    
    this.config = {
      port: config.port || process.env.MUSCLE_PORT || 3022,
      statusPort: config.statusPort || process.env.MUSCLE_STATUS_PORT || 3023,
      redis: {
        host: config.redisHost || process.env.REDIS_HOST || 'localhost',
        port: config.redisPort || process.env.REDIS_PORT || 6379
      },
      execution: {
        maxConcurrent: config.maxConcurrent || 10,
        timeout: config.timeout || 300000, // 5 minutes
        retryAttempts: config.retryAttempts || 3,
        retryDelay: config.retryDelay || 1000
      },
      memoryServiceUrl: config.memoryServiceUrl || process.env.MEMORY_SERVICE_URL || 'http://localhost:3026'
    };

    this.app = express();
    this.app.use(express.json());
    
    this.redis = new Redis(this.config.redis);
    this.executionQueue = new PQueue({ concurrency: this.config.execution.maxConcurrent });
    
    this.tasks = new Map(); // taskId -> task state
    this.executionHistory = [];
    
    this.setupRoutes();
    this.setupEventHandlers();
  }

  /**
   * Initialize the Muscle Engine
   */
  async initialize() {
    console.log('💪 Initializing Muscle Engine...');
    
    // Subscribe to Redis events
    await this.redis.subscribe('muscle:execute', 'muscle:cancel', 'muscle:rollback');
    
    this.redis.on('message', async (channel, message) => {
      try {
        const data = JSON.parse(message);
        
        switch (channel) {
          case 'muscle:execute':
            await this.executeTask(data);
            break;
          case 'muscle:cancel':
            await this.cancelTask(data.taskId);
            break;
          case 'muscle:rollback':
            await this.rollbackTask(data.taskId);
            break;
        }
      } catch (error) {
        console.error(`❌ Error processing ${channel}:`, error);
      }
    });
    
    console.log('✅ Muscle Engine initialized');
    return this;
  }

  /**
   * Setup HTTP routes
   */
  setupRoutes() {
    // Health check
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'healthy',
        component: 'muscle',
        tier: 'L1',
        timestamp: new Date().toISOString(),
        stats: {
          activeTasks: this.tasks.size,
          queueSize: this.executionQueue.size,
          queuePending: this.executionQueue.pending
        }
      });
    });

    // Execute task
    this.app.post('/execute', async (req, res) => {
      try {
        const task = req.body;
        const taskId = await this.executeTask(task);
        
        res.json({
          success: true,
          taskId,
          message: 'Task submitted for execution'
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error.message
        });
      }
    });

    // Get task status
    this.app.get('/task/:taskId', (req, res) => {
      const task = this.tasks.get(req.params.taskId);
      
      if (!task) {
        return res.status(404).json({
          success: false,
          error: 'Task not found'
        });
      }
      
      res.json({
        success: true,
        task
      });
    });

    // List all tasks
    this.app.get('/tasks', (req, res) => {
      const tasks = Array.from(this.tasks.values());
      res.json({
        success: true,
        count: tasks.length,
        tasks
      });
    });

    // Cancel task
    this.app.post('/task/:taskId/cancel', async (req, res) => {
      try {
        await this.cancelTask(req.params.taskId);
        res.json({
          success: true,
          message: 'Task cancelled'
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error.message
        });
      }
    });

    // Rollback task
    this.app.post('/task/:taskId/rollback', async (req, res) => {
      try {
        await this.rollbackTask(req.params.taskId);
        res.json({
          success: true,
          message: 'Task rolled back'
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error.message
        });
      }
    });

    // Execution history
    this.app.get('/history', (req, res) => {
      const limit = parseInt(req.query.limit) || 100;
      const history = this.executionHistory.slice(-limit);
      
      res.json({
        success: true,
        count: history.length,
        history
      });
    });
  }

  /**
   * Setup event handlers
   */
  setupEventHandlers() {
    this.on('task:started', (task) => {
      console.log(`🏃 Task started: ${task.id} - ${task.type}`);
    });

    this.on('task:completed', (task) => {
      console.log(`✅ Task completed: ${task.id}`);
      this.recordExecution(task);
    });

    this.on('task:failed', (task, error) => {
      console.error(`❌ Task failed: ${task.id} - ${error.message}`);
      this.recordExecution(task, error);
    });

    this.on('task:cancelled', (task) => {
      console.log(`🚫 Task cancelled: ${task.id}`);
      this.recordExecution(task, new Error('Task cancelled'));
    });
  }

  /**
   * Execute a task
   */
  async executeTask(taskSpec) {
    const taskId = taskSpec.id || uuidv4();
    
    const task = {
      id: taskId,
      type: taskSpec.type,
      action: taskSpec.action,
      params: taskSpec.params || {},
      status: 'pending',
      createdAt: new Date().toISOString(),
      startedAt: null,
      completedAt: null,
      result: null,
      error: null,
      retries: 0,
      checkpoints: []
    };
    
    this.tasks.set(taskId, task);
    
    // Add to execution queue
    this.executionQueue.add(async () => {
      try {
        task.status = 'running';
        task.startedAt = new Date().toISOString();
        this.emit('task:started', task);
        
        // Execute with retry logic
        const result = await pRetry(
          () => this._executeTaskAction(task),
          {
            retries: this.config.execution.retryAttempts,
            onFailedAttempt: (error) => {
              task.retries++;
              console.log(`⚠️  Task ${taskId} attempt ${error.attemptNumber} failed. Retrying...`);
            }
          }
        );
        
        task.status = 'completed';
        task.completedAt = new Date().toISOString();
        task.result = result;
        this.emit('task:completed', task);
        
      } catch (error) {
        task.status = 'failed';
        task.completedAt = new Date().toISOString();
        task.error = error.message;
        this.emit('task:failed', task, error);
        
        throw error;
      }
    });
    
    return taskId;
  }

  /**
   * Execute the actual task action
   */
  async _executeTaskAction(task) {
    switch (task.type) {
      case 'command':
        return await this._executeCommand(task);
      case 'script':
        return await this._executeScript(task);
      case 'api':
        return await this._executeApiCall(task);
      case 'deploy':
        return await this._executeDeploy(task);
      case 'rollback':
        return await this._executeRollback(task);
      default:
        throw new Error(`Unknown task type: ${task.type}`);
    }
  }

  /**
   * Execute a command
   */
  async _executeCommand(task) {
    const { command, args = [], env = {} } = task.params;
    const fullCommand = `${command} ${args.join(' ')}`;
    
    console.log(`📝 Executing command: ${fullCommand}`);
    
    const { stdout, stderr } = await execAsync(fullCommand, {
      env: { ...process.env, ...env },
      timeout: this.config.execution.timeout
    });
    
    return {
      stdout,
      stderr,
      command: fullCommand
    };
  }

  /**
   * Execute a script
   */
  async _executeScript(task) {
    const { script, args = [], interpreter = 'bash' } = task.params;
    
    console.log(`📜 Executing script with ${interpreter}`);
    
    const { stdout, stderr } = await execAsync(`${interpreter} -c "${script}" ${args.join(' ')}`, {
      timeout: this.config.execution.timeout
    });
    
    return {
      stdout,
      stderr,
      interpreter
    };
  }

  /**
   * Execute an API call
   */
  async _executeApiCall(task) {
    const { method, url, headers = {}, body } = task.params;
    
    console.log(`🌐 Executing API call: ${method} ${url}`);
    
    const response = await axios({
      method,
      url,
      headers,
      data: body,
      timeout: this.config.execution.timeout
    });
    
    return {
      status: response.status,
      statusText: response.statusText,
      data: response.data,
      headers: response.headers
    };
  }

  /**
   * Execute a deployment
   */
  async _executeDeploy(task) {
    const { service, version, environment } = task.params;
    
    console.log(`🚀 Deploying ${service}@${version} to ${environment}`);
    
    // Checkpoint before deployment
    this._createCheckpoint(task, 'pre-deploy');
    
    // Simulate deployment
    // In real implementation, this would call Kubernetes API, etc.
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    this._createCheckpoint(task, 'post-deploy');
    
    return {
      service,
      version,
      environment,
      deployedAt: new Date().toISOString()
    };
  }

  /**
   * Execute a rollback
   */
  async _executeRollback(task) {
    const { service, version, environment } = task.params;
    
    console.log(`⏮️  Rolling back ${service} to ${version} in ${environment}`);
    
    // Simulate rollback
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    return {
      service,
      version,
      environment,
      rolledBackAt: new Date().toISOString()
    };
  }

  /**
   * Create a checkpoint for a task
   */
  _createCheckpoint(task, name) {
    const checkpoint = {
      name,
      timestamp: new Date().toISOString(),
      state: { ...task }
    };
    
    task.checkpoints.push(checkpoint);
    console.log(`📍 Checkpoint created: ${name}`);
  }

  /**
   * Cancel a task
   */
  async cancelTask(taskId) {
    const task = this.tasks.get(taskId);
    
    if (!task) {
      throw new Error(`Task ${taskId} not found`);
    }
    
    if (task.status === 'completed' || task.status === 'failed') {
      throw new Error(`Cannot cancel ${task.status} task`);
    }
    
    task.status = 'cancelled';
    task.completedAt = new Date().toISOString();
    this.emit('task:cancelled', task);
  }

  /**
   * Rollback a task
   */
  async rollbackTask(taskId) {
    const task = this.tasks.get(taskId);
    
    if (!task) {
      throw new Error(`Task ${taskId} not found`);
    }
    
    if (task.checkpoints.length === 0) {
      throw new Error(`No checkpoints available for rollback`);
    }
    
    // Get the last checkpoint
    const checkpoint = task.checkpoints[task.checkpoints.length - 1];
    
    console.log(`⏮️  Rolling back to checkpoint: ${checkpoint.name}`);
    
    // Create a new rollback task
    const rollbackTask = {
      type: 'rollback',
      action: 'restore_checkpoint',
      params: {
        originalTaskId: taskId,
        checkpoint: checkpoint.name,
        state: checkpoint.state
      }
    };
    
    return await this.executeTask(rollbackTask);
  }

  /**
   * Record execution in history and Memory
   */
  async recordExecution(task, error = null) {
    const record = {
      taskId: task.id,
      type: task.type,
      action: task.action,
      status: task.status,
      startedAt: task.startedAt,
      completedAt: task.completedAt,
      duration: task.completedAt ? 
        new Date(task.completedAt) - new Date(task.startedAt) : null,
      retries: task.retries,
      error: error ? error.message : null,
      result: task.result
    };
    
    this.executionHistory.push(record);
    
    // Keep only last 1000 records in memory
    if (this.executionHistory.length > 1000) {
      this.executionHistory.shift();
    }
    
    // Send to Memory service
    try {
      await axios.post(`${this.config.memoryServiceUrl}/record`, {
        type: 'execution',
        module: 'muscle',
        data: record
      });
    } catch (error) {
      console.warn('⚠️  Failed to record in Memory service:', error.message);
    }
    
    // Publish to Redis
    await this.redis.publish('muscle:execution:complete', JSON.stringify(record));
  }

  /**
   * Start the Muscle Engine
   */
  async start() {
    await this.initialize();
    
    return new Promise((resolve) => {
      this.app.listen(this.config.port, () => {
        console.log(`💪 Muscle Engine running on port ${this.config.port}`);
        console.log(`📊 Task Status API on port ${this.config.statusPort}`);
        resolve(this);
      });
    });
  }

  /**
   * Stop the Muscle Engine
   */
  async stop() {
    console.log('🛑 Stopping Muscle Engine...');
    
    // Wait for queue to complete
    await this.executionQueue.onIdle();
    
    // Close Redis connection
    await this.redis.quit();
    
    console.log('✅ Muscle Engine stopped');
  }
}

// Run if executed directly
if (require.main === module) {
  const engine = new MuscleEngine();
  
  engine.start().catch((error) => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });
  
  // Graceful shutdown
  process.on('SIGTERM', async () => {
    await engine.stop();
    process.exit(0);
  });
  
  process.on('SIGINT', async () => {
    await engine.stop();
    process.exit(0);
  });
}

module.exports = MuscleEngine;
